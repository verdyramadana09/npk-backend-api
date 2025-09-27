# NPK Backend API Server

Backend API untuk aplikasi NPK Mobile App yang terhubung dengan InfluxDB untuk monitoring sensor tanah 7-in-1.

## 🚀 Features

- ✅ **Real-time Sensor Data** - Terima data dari ESP32 sensor tanah
- ✅ **InfluxDB Integration** - Penyimpanan time-series data yang optimal
- ✅ **NPK Analysis** - Analisis nitrogen, fosfor, kalium otomatis
- ✅ **Data Validation** - Validasi data sensor sebelum penyimpanan
- ✅ **Filter NPK Zero** - Otomatis filter data NPK = 0 untuk hasil akurat
- ✅ **Live Data** - Endpoint untuk data real-time (2 menit terakhir)
- ✅ **Historical Data** - Riwayat data dengan parameter fleksibel
- ✅ **Data Management** - Recap dan delete data berdasarkan lokasi/tanaman

## 📋 API Endpoints

| Method | Endpoint               | Deskripsi                       |
| ------ | ---------------------- | ------------------------------- |
| POST   | `/api/sensor`          | Simpan data sensor dari ESP32   |
| GET    | `/api/sensor`          | Ambil riwayat data sensor       |
| GET    | `/api/sensor/live`     | Data live (2 menit terakhir)    |
| GET    | `/api/sensor/analisis` | Data analisis rata-rata         |
| GET    | `/api/sensor/rekap`    | Recap data per lokasi & tanaman |
| DELETE | `/api/sensor`          | Hapus data berdasarkan filter   |

## 🛠️ Installation

### Prerequisites

- Node.js >= 14.x
- NPM atau Yarn
- InfluxDB 2.x

### Setup

1. **Clone repository:**

```bash
git clone <repository-url>
cd backend
```

2. **Install dependencies:**

```bash
npm install
```

3. **Setup environment:**

```bash
# Copy .env.example to .env
cp .env.example .env

# Edit file .env dengan konfigurasi Anda
```

4. **Konfigurasi InfluxDB:**
   Edit file `config.js`:

```javascript
module.exports = {
  influxUrl: "http://your-influxdb-url:8086",
  influxToken: "your-influx-token",
  influxOrg: "your-org",
  influxBucket: "your-bucket",
  port: 3001,
};
```

5. **Jalankan server:**

```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 📡 Usage

### POST /api/sensor

Endpoint untuk ESP32 mengirim data sensor:

```json
{
  "deviceId": "ESP32_001",
  "location": "Kebun_Utama",
  "plant": "padi",
  "titik": "A1",
  "temperature": 28.5,
  "humidity": 65.2,
  "ph": 6.8,
  "conductivity": 1250,
  "nitrogen": 45,
  "phosphorus": 12,
  "kalium": 38
}
```

### GET /api/sensor

Ambil riwayat data dengan parameter:

```bash
# Semua data
GET /api/sensor

# Filter berdasarkan lokasi
GET /api/sensor?location=Kebun_Utama

# Filter berdasarkan device
GET /api/sensor?deviceId=ESP32_001

# Dengan rentang waktu
GET /api/sensor?start=-24h&end=now()&limit=100
```

### GET /api/sensor/live

Data real-time (2 menit terakhir):

```bash
GET /api/sensor/live
```

Response:

```json
[
  {
    "deviceId": "ESP32_001",
    "location": "Kebun_Utama",
    "plant": "padi",
    "titik": "A1",
    "timestamp": "2024-01-20T10:30:00Z",
    "temperature": 28.5,
    "humidity": 65.2,
    "ph": 6.8,
    "conductivity": 1250,
    "nitrogen": 45,
    "phosphorus": 12,
    "kalium": 38
  }
]
```

### GET /api/sensor/analisis

Rata-rata data untuk analisis:

```bash
GET /api/sensor/analisis?location=Kebun_Utama&plant=padi&start=-1d
```

## 🔧 Architecture

```
backend/
├── app.js                 # Main application
├── config.js             # Configuration
├── routes/
│   └── sensor.js         # Sensor endpoints
├── services/
│   └── influxService.js  # InfluxDB operations
├── middleware/
│   └── validateSensorData.js  # Data validation
└── package.json
```

## 🔍 Key Features

### 1. NPK Zero Filter

Otomatis memfilter data dengan NPK = 0 untuk memastikan hanya data valid yang ditampilkan:

```javascript
// Hanya tampilkan data dengan minimal salah satu NPK > 0
const hasValidNPK = nitrogen > 0 || phosphorus > 0 || kalium > 0;
```

### 2. Data Validation

Middleware untuk validasi data sensor sebelum disimpan:

```javascript
// Validasi required fields
if (!deviceId || !location || !plant) {
  return res.status(400).json({ error: "Field wajib tidak lengkap" });
}
```

### 3. Time-series Optimization

Menggunakan InfluxDB untuk penyimpanan data time-series yang optimal dengan tags dan fields yang tepat.

## 🌐 Production Deployment

### Dengan PM2:

```bash
# Install PM2
npm install -g pm2

# Start aplikasi
pm2 start app.js --name "npk-backend"

# Monitor
pm2 monit

# Auto-startup
pm2 startup
pm2 save
```

### Environment Variables:

```bash
NODE_ENV=production
PORT=3001
INFLUX_URL=http://your-influx-url:8086
INFLUX_TOKEN=your-token
INFLUX_ORG=your-org
INFLUX_BUCKET=your-bucket
```

## 📊 Monitoring

### Health Check:

```bash
curl http://localhost:3001/health
```

### Logs:

```bash
# PM2 logs
pm2 logs npk-backend

# Direct logs
npm start
```

## 🔗 Integration

### Mobile App Integration:

API ini dirancang untuk terintegrasi dengan NPK Mobile App React Native yang menggunakan:

- Automatic server discovery
- Fallback URL system
- Real-time data synchronization

### ESP32 Integration:

```cpp
// Arduino ESP32 code example
void sendSensorData() {
  HTTPClient http;
  http.begin("http://server-ip:3001/api/sensor");
  http.addHeader("Content-Type", "application/json");

  String payload = "{";
  payload += "\"deviceId\":\"" + String(deviceId) + "\",";
  payload += "\"location\":\"" + String(location) + "\",";
  payload += "\"plant\":\"" + String(plant) + "\",";
  payload += "\"temperature\":" + String(temperature) + ",";
  payload += "\"humidity\":" + String(humidity) + ",";
  payload += "\"ph\":" + String(ph) + ",";
  payload += "\"conductivity\":" + String(conductivity) + ",";
  payload += "\"nitrogen\":" + String(nitrogen) + ",";
  payload += "\"phosphorus\":" + String(phosphorus) + ",";
  payload += "\"kalium\":" + String(kalium);
  payload += "}";

  int httpResponseCode = http.POST(payload);
  http.end();
}
```

## 🛡️ Security

- Data validation middleware
- CORS configuration
- Environment variables untuk credentials
- Input sanitization

## 📈 Performance

- InfluxDB untuk time-series data
- Efficient querying dengan Flux
- Data filtering di backend level
- Configurable limits

## 🐛 Troubleshooting

### Common Issues:

1. **InfluxDB Connection Error**

   ```bash
   # Check InfluxDB status
   curl http://influxdb-url:8086/ping

   # Verify token permissions
   ```

2. **Port Already in Use**

   ```bash
   # Change port in config.js
   port: 3002
   ```

3. **NPK Data All Zero**
   ```bash
   # Check sensor wiring
   # Verify ESP32 code
   # Check InfluxDB measurement name
   ```

## 📝 License

MIT License - Lihat file LICENSE untuk detail lengkap.

## 🤝 Contributing

1. Fork repository
2. Buat feature branch (`git checkout -b feature/new-feature`)
3. Commit changes (`git commit -am 'Add new feature'`)
4. Push ke branch (`git push origin feature/new-feature`)
5. Buat Pull Request

## 📞 Support

Untuk bantuan atau pertanyaan:

- Buat issue di GitHub
- Email: support@npk-app.com
- Documentation: [Wiki](link-to-wiki)

---

**NPK Backend API v2.0** - Monitoring tanah cerdas untuk pertanian modern 🌱
