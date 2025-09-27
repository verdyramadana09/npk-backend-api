module.exports = (req, res, next) => {
  const { deviceId, location, plant, temperature, humidity, ph, conductivity, nitrogen, phosphorus, kalium } = req.body;
  if (!deviceId || !location || !plant) {
    return res.status(400).json({ error: 'deviceId, location, dan plant wajib diisi.' });
  }
  if ([temperature, humidity, ph, conductivity, nitrogen, phosphorus, kalium].some(v => v === undefined)) {
    return res.status(400).json({ error: 'Semua data sensor wajib diisi.' });
  }
  next();
}; 