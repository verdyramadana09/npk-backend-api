const express = require('express');
const cors = require('cors');
const { InfluxDB, Point } = require('@influxdata/influxdb-client');

// --- Konfigurasi ---
const app = express();
const port = 3000;

// Ganti dengan kredensial Anda
// Konfigurasi InfluxDB
const influxUrl = 'http://147.139.240.172:8086'; // Ganti dengan URL InfluxDB Anda
const influxToken = 'I4UYTmE_IRC8na_HP_yZF5icbQKmD4VdmnzTr90OBu_x4rXFuQp_oNf0QPebcvpajPQDsddo8L2u5HiCu_LhDA=='; // Ganti dengan Token Anda
const influxOrg = 'Tanaman'; // Ganti dengan Org Anda
const influxBucket = 'Tanama-Data'; // Ganti dengan Bucket Anda

app.use(express.json());
app.use(cors());

const influxDB = new InfluxDB({ url: url = influxUrl, token: influxToken });
const writeApi = influxDB.getWriteApi(influxOrg, influxBucket, 'ns');

console.log('API Siap Menulis ke InfluxDB');

// Fungsi untuk format waktu di Flux
function formatFluxTime(val) {
    if (/^-[0-9]+[smhdw]$/.test(val)) return val;
    return `"${val}"`;
}

// --- Definisikan Endpoint API ---
app.post('/api/sensor', (req, res) => {
    // **PERBAIKAN 1: Nama variabel disamakan dengan key JSON dari ESP32**
    const { deviceId, location, temperature, humidity, ph, conductivity, nitrogen, phosphorus, kalium } = req.body;

    // Cek data yang paling dasar
    if (temperature === undefined) {
        return res.status(400).send('Error: Data dasar (suhu) tidak ditemukan.');
    }

    console.log(`Menerima data dari device: ${deviceId || 'unknown'}`);
    console.log('Payload diterima:', req.body); // Log ini membantu debugging

    // --- Buat Data Point ---
    const dataPoint = new Point('pembacaan_npk')
        .tag('deviceId', deviceId || 'default_device')
        .tag('location', location || 'default_location');

    // Manual tracking for fields
    let hasField = false;
    if (typeof temperature === 'number') { dataPoint.floatField('temperature', temperature); hasField = true; }
    if (typeof humidity === 'number') { dataPoint.floatField('humidity', humidity); hasField = true; }
    if (typeof ph === 'number') { dataPoint.floatField('ph', ph); hasField = true; }
    if (typeof conductivity === 'number') { dataPoint.floatField('conductivity', conductivity); hasField = true; }
    if (typeof nitrogen === 'number') { dataPoint.intField('nitrogen', nitrogen); hasField = true; }
    if (typeof phosphorus === 'number') { dataPoint.intField('phosphorus', phosphorus); hasField = true; }
    if (typeof kalium === 'number') { dataPoint.intField('kalium', kalium); hasField = true; }

    dataPoint.timestamp(new Date());

    // --- Tulis Data Point ke InfluxDB ---
    try {
        // Cek apakah ada field yang berhasil ditambahkan sebelum menulis
        if (!hasField) {
            console.error("Gagal: Tidak ada field yang valid untuk ditulis ke InfluxDB.");
            return res.status(400).send('Error: Tidak ada data sensor yang valid untuk disimpan.');
        }

        writeApi.writePoint(dataPoint);
        const logMessage = `Data point berhasil ditulis: ${dataPoint.toLineProtocol()}`;
        console.log(logMessage);
        
        res.status(200).send('Data diterima dan berhasil disimpan.');

    } catch (error) {
        console.error('Gagal menulis ke InfluxDB:', error);
        res.status(500).send('Gagal memproses data.');
    }
});

// Endpoint GET untuk membaca data sensor
app.get('/api/sensor', async (req, res) => {
    const queryApi = influxDB.getQueryApi(influxOrg);
    const { deviceId, location, start, end } = req.query;

    // Default waktu: 1 jam terakhir jika tidak ada parameter waktu
    const rangeStart = start ? formatFluxTime(start) : '-1h';
    const rangeEnd = end ? `, stop: ${formatFluxTime(end)}` : '';

    // Susun filter tambahan
    let filter = '|> filter(fn: (r) => r._measurement == "pembacaan_npk")\n';
    if (deviceId) filter += `|> filter(fn: (r) => r.deviceId == "${deviceId}")\n`;
    if (location) filter += `|> filter(fn: (r) => r.location == "${location}")\n`;

    // Susun Flux Query
    const fluxQuery = `
        from(bucket: "${influxBucket}")
        |> range(start: ${rangeStart}${rangeEnd})
        ${filter}
    `;

    try {
        const rows = await queryApi.collectRows(fluxQuery);
        // Grouping hasil query
        const grouped = {};
        for (const row of rows) {
            // Key unik: deviceId + location + waktu
            const key = `${row.deviceId}|${row.location}|${row._time}`;
            if (!grouped[key]) {
                grouped[key] = {
                    deviceId: row.deviceId,
                    location: row.location,
                    timestamp: row._time
                };
            }
            grouped[key][row._field] = row._value;
        }
        const result = Object.values(grouped);
        res.json(result);
    } catch (error) {
        console.error('Gagal membaca dari InfluxDB:', error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server API berjalan di http://localhost:${port}`);
});

process.on('SIGINT', () => {
  writeApi.close().then(() => {
    console.log('\nKoneksi InfluxDB ditutup.');
    process.exit(0);
  });
});