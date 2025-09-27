const express = require('express');
const router = express.Router();
const influxService = require('../services/influxService');
const validateSensorData = require('../middleware/validateSensorData');

// POST /api/sensor - ESP kirim data
router.post('/', validateSensorData, influxService.writeSensorData);

// GET /api/sensor - Frontend ambil histori
router.get('/', influxService.getSensorHistory);

// GET /api/sensor/live - Frontend ambil data terbaru
router.get('/live', influxService.getLiveSensorData);

// GET /api/sensor/analisis - Frontend ambil data rata-rata
router.get('/analisis', influxService.getSensorAverage);

router.get('/rekap', influxService.getSensorRecap);
router.delete('/', influxService.deleteSensorData);

module.exports = router; 