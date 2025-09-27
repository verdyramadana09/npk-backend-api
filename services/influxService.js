const { InfluxDB, Point } = require('@influxdata/influxdb-client');
const config = require('../config');

// Debug: Log konfigurasi InfluxDB (tanpa token)
console.log('InfluxDB Config:', {
  url: config.influxUrl,
  org: config.influxOrg,
  bucket: config.influxBucket
});

const influxDB = new InfluxDB({ url: config.influxUrl, token: config.influxToken });
const writeApi = influxDB.getWriteApi(config.influxOrg, config.influxBucket, 'ns');
const queryApi = influxDB.getQueryApi(config.influxOrg);

// Tulis data sensor ke InfluxDB
exports.writeSensorData = async (req, res) => {
  const { deviceId, location, plant, titik, temperature, humidity, ph, conductivity, nitrogen, phosphorus, kalium } = req.body;
  
  console.log('Received sensor data:', req.body);
  
  const dataPoint = new Point('pembacaan_npk')
    .tag('deviceId', deviceId)
    .tag('location', location)
    .tag('plant', plant)
    .tag('titik', titik || '')
    .floatField('temperature', temperature)
    .floatField('humidity', humidity)
    .floatField('ph', ph)
    .floatField('conductivity', conductivity)
    .intField('nitrogen', nitrogen)
    .intField('phosphorus', phosphorus)
    .intField('kalium', kalium)
    .timestamp(new Date());

  try {
    console.log('Writing to InfluxDB:', dataPoint.toLineProtocol());
    writeApi.writePoint(dataPoint);
    await writeApi.flush(); // Paksa flush agar data langsung masuk
    console.log('Data written and flushed successfully');
    res.status(200).send('OK: Data diterima');
  } catch (error) {
    console.error('Error writing to InfluxDB:', error);
    res.status(500).send('ERROR: Gagal menulis ke InfluxDB');
  }
};

// Ambil histori data sensor
exports.getSensorHistory = async (req, res) => {
  const { deviceId, location, start, end, limit } = req.query;
  console.log('Fetching history with params:', { deviceId, location, start, end, limit });

  let filter = '|> filter(fn: (r) => r._measurement == "pembacaan_npk")\n';
  if (deviceId) filter += `|> filter(fn: (r) => r.deviceId == "${deviceId}")\n`;
  if (location) filter += `|> filter(fn: (r) => r.location == "${location}")\n`;
  
  // 🔍 Filter NPK = 0: Hanya tampilkan data dengan minimal salah satu NPK > 0
  filter += '|> filter(fn: (r) => r._field == "nitrogen" or r._field == "phosphorus" or r._field == "kalium")\n';
  filter += '|> filter(fn: (r) => r._value > 0)\n';
  
  const rangeStart = start ? start : '-1h';
  const rangeEnd = end ? `, stop: ${end}` : '';
  const nLimit = limit ? parseInt(limit) : 20;
  const fluxQuery = `from(bucket: "${config.influxBucket}")
    |> range(start: ${rangeStart}${rangeEnd})
    ${filter}
    |> sort(columns: ["_time"], desc: true)
    |> limit(n: ${nLimit})
    |> keep(columns: ["_time", "_field", "_value", "deviceId", "location", "plant", "titik"])
  `;

  console.log('Executing Flux query:', fluxQuery);

  try {
    const rows = await queryApi.collectRows(fluxQuery);
    console.log(`Found ${rows.length} records before NPK filtering`);
    
    // Group by time, device, location
    const grouped = {};
    for (const row of rows) {
      const key = `${row.deviceId}|${row.location}|${row._time}`;
      if (!grouped[key]) {
        grouped[key] = {
          deviceId: row.deviceId,
          location: row.location,
          plant: row.plant, // tambahkan plant agar selalu ada
          titik: row.titik,
          timestamp: row._time
        };
      }
      grouped[key][row._field] = row._value;
    }
    
    // 🔍 Filter data yang memiliki minimal salah satu NPK > 0
    const filteredData = Object.values(grouped).filter(data => {
      const nitrogen = Number(data.nitrogen) || 0;
      const phosphorus = Number(data.phosphorus) || 0;
      const kalium = Number(data.kalium) || 0;
      
      // Hanya tampilkan jika minimal salah satu NPK > 0
      return nitrogen > 0 || phosphorus > 0 || kalium > 0;
    });
    
    console.log(`Filtered to ${filteredData.length} records with valid NPK values`);
    
    // Kembalikan urutan terbaru ke terlama
    res.json(filteredData.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
  } catch (error) {
    console.error('Error querying InfluxDB:', error);
    res.status(500).json({ error: error.message });
  }
};

// Ambil data live (2 menit terakhir)
exports.getLiveSensorData = async (req, res) => {
  const fluxQuery = `from(bucket: "${config.influxBucket}")
    |> range(start: -2m)
    |> filter(fn: (r) => r._measurement == "pembacaan_npk")
    |> keep(columns: ["_time", "_field", "_value", "deviceId", "location", "plant", "titik"])
  `;
  try {
    const rows = await queryApi.collectRows(fluxQuery);
    const grouped = {};
    for (const row of rows) {
      const key = `${row.deviceId}|${row.location}|${row._time}`;
      if (!grouped[key]) {
        grouped[key] = {
          deviceId: row.deviceId,
          location: row.location,
          plant: row.plant, // tambahkan plant agar selalu ada
          titik: row.titik,
          timestamp: row._time
        };
      }
      grouped[key][row._field] = row._value;
    }
    
    // 🔍 Filter data live yang memiliki minimal salah satu NPK > 0
    const filteredData = Object.values(grouped).filter(data => {
      const nitrogen = Number(data.nitrogen) || 0;
      const phosphorus = Number(data.phosphorus) || 0;
      const kalium = Number(data.kalium) || 0;
      
      // Hanya tampilkan jika minimal salah satu NPK > 0
      return nitrogen > 0 || phosphorus > 0 || kalium > 0;
    });
    
    console.log(`Live data filtered: ${filteredData.length} records with valid NPK values`);
    res.json(filteredData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}; 

exports.getSensorAverage = async (req, res) => {
  const { location, plant, start, end } = req.query;
  const rangeStart = start ? start : '-1h';
  const rangeEnd = end ? `, stop: ${end}` : '';
  let filter = '|> filter(fn: (r) => r._measurement == "pembacaan_npk")\n';
  if (location) filter += `|> filter(fn: (r) => r.location == "${location}")\n`;
  if (plant) filter += `|> filter(fn: (r) => r.plant == "${plant}")\n`;

  const fluxQuery = `
    from(bucket: "${config.influxBucket}")
      |> range(start: ${rangeStart}${rangeEnd})
      ${filter}
      |> group(columns: ["_field"])
      |> mean()
  `;

  try {
    const rows = await queryApi.collectRows(fluxQuery);
    const result = {};
    for (const row of rows) {
      result[row._field] = row._value;
    }
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}; 

exports.getSensorRecap = async (req, res) => {
  // Rekap jumlah data per lokasi dan tanaman
  const fluxQuery = `
    import "influxdata/influxdb/schema"
    from(bucket: "${config.influxBucket}")
      |> range(start: -10y)
      |> filter(fn: (r) => r._measurement == "pembacaan_npk")
      |> group(columns: ["location", "plant"])
      |> count()
      |> keep(columns: ["location", "plant", "_value"])
  `;
  try {
    const rows = await queryApi.collectRows(fluxQuery);
    // Group by location
    const recap = {};
    for (const row of rows) {
      if (!row.location) continue;
      if (!recap[row.location]) recap[row.location] = { location: row.location, plants: {}, total: 0 };
      if (row.plant) {
        recap[row.location].plants[row.plant] = (recap[row.location].plants[row.plant] || 0) + row._value;
      }
      recap[row.location].total += row._value;
    }
    res.json(Object.values(recap));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteSensorData = async (req, res) => {
  const { location, plant } = req.query;
  if (!location && !plant) {
    return res.status(400).json({ error: 'location atau plant harus diisi.' });
  }
  let predicate = '';
  if (location) predicate += `r.location == \"${location}\"`;
  if (plant) predicate += (predicate ? ' and ' : '') + `r.plant == \"${plant}\"`;
  const fluxQuery = `
    import "influxdata/influxdb/schema"
    schema.measurements(bucket: "${config.influxBucket}")
    |> filter(fn: (r) => r._value == "pembacaan_npk")
    |> map(fn: (r) => ({
      _measurement: r._value
    }))
    |> to(bucket: "${config.influxBucket}", org: "${config.influxOrg}",
      predicate: (r) => ${predicate ? predicate : 'true'},
      timeColumn: "_time",
      fieldFn: (col) => col
    )
  `;
  try {
    // InfluxDB 2.x tidak support delete via Flux, gunakan API delete
    await influxDB.getDeleteApi().delete({
      org: config.influxOrg,
      bucket: config.influxBucket,
      predicate: predicate || undefined,
      start: '1970-01-01T00:00:00Z',
      stop: new Date().toISOString(),
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}; 