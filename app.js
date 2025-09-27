const express = require('express');
const cors = require('cors');
const config = require('./config');

const app = express();
app.use(cors());

// Tambah timeout dan error handling
app.use(express.json({
  limit: '1mb',
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));

// Routing
const sensorRouter = require('./routes/sensor');
app.use('/api/sensor', sensorRouter);

// Health check endpoint untuk manual IP testing
app.get('/api/health', (req, res) => {
  const healthInfo = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    server: 'NPK API Server',
    version: '2.0.0',
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    endpoints: {
      sensor: '/api/sensor',
      live: '/api/sensor/live',
      analysis: '/api/sensor/analisis'
    },
    influxdb: {
      url: config.influxUrl,
      org: config.influxOrg,
      bucket: config.influxBucket,
      connected: !!(config.influxUrl && config.influxToken)
    },
    network: {
      port: config.port,
      access_url: `http://localhost:${config.port}`
    }
  };
  
  console.log(`🏥 Health check request from ${req.ip || req.connection.remoteAddress} - Manual IP testing endpoint`);
  res.status(200).json(healthInfo);
});

app.get('/', (req, res) => {
  res.send('API Monitoring Tanaman v2 siap!');
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  
  if (err.type === 'request.aborted') {
    return res.status(400).send('Request aborted');
  }
  
  if (err.type === 'entity.too.large') {
    return res.status(413).send('Request entity too large');
  }
  
  res.status(500).send('Internal Server Error');
});

// Gunakan port dari config untuk menghindari konflik
const PORT = config.port;

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
  console.log('InfluxDB Config:', {
    url: config.influxUrl,
    org: config.influxOrg,
    bucket: config.influxBucket
  });
}); 