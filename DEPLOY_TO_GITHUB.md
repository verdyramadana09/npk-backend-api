# 🚀 Deploy NPK Backend API ke GitHub

## Langkah 1: Buat Repository di GitHub

### Via GitHub Website:

1. **Buka GitHub**: https://github.com
2. **Login** ke akun GitHub Anda
3. **Klik tombol "New"** atau "+" di pojok kanan atas
4. **Pilih "New repository"**

### Setup Repository:

```
Repository name: npk-backend-api
Description: Backend API Server untuk NPK Mobile App - InfluxDB Integration
Visibility: ✅ Public (atau Private sesuai kebutuhan)
Initialize: ❌ JANGAN centang "Add a README file" (kita sudah punya)
           ❌ JANGAN pilih .gitignore (sudah ada)
           ❌ JANGAN pilih license (opsional)
```

5. **Klik "Create repository"**

## Langkah 2: Connect Local Repository ke GitHub

Setelah repository dibuat, GitHub akan menampilkan instruksi. Copy **repository URL**, contoh:

```
https://github.com/username/npk-backend-api.git
```

### Add Remote Origin:

```bash
git remote add origin https://github.com/username/npk-backend-api.git
```

### Verify Remote:

```bash
git remote -v
```

## Langkah 3: Push ke GitHub

### Push kode ke GitHub:

```bash
git branch -M main
git push -u origin main
```

### Jika diminta login:

- **Username**: GitHub username Anda
- **Password**: GitHub Personal Access Token (bukan password biasa)

## Langkah 4: Setup GitHub Personal Access Token (Jika diperlukan)

Jika belum punya token:

1. **GitHub Settings**: https://github.com/settings/tokens
2. **Klik "Generate new token"** → "Generate new token (classic)"
3. **Setup token**:
   ```
   Note: NPK Backend API
   Expiration: 90 days (atau sesuai kebutuhan)
   Scopes: ✅ repo (full control of private repositories)
   ```
4. **Generate token** dan **simpan** token tersebut (tidak akan ditampilkan lagi)
5. **Gunakan token** sebagai password saat push

## Langkah 5: Verifikasi Upload

### Check di GitHub:

1. **Buka repository** di browser
2. **Pastikan file-file ada**:
   - ✅ README.md (dokumentasi lengkap)
   - ✅ package.json
   - ✅ app.js
   - ✅ routes/
   - ✅ services/
   - ✅ middleware/
   - ✅ .gitignore

### Check locally:

```bash
git status
git log --oneline
```

## 🔧 Commands Ringkas

Jika sudah setup remote:

```bash
# Check status
git status

# Add perubahan baru
git add .

# Commit perubahan
git commit -m "Update: descripsi perubahan"

# Push ke GitHub
git push origin main
```

## 🔄 Update Future Changes

Untuk perubahan selanjutnya:

```bash
# 1. Edit kode
# 2. Add & commit
git add .
git commit -m "Fix: perbaikan bug sensor data"

# 3. Push ke GitHub
git push origin main
```

## 🌿 Branch Management (Opsional)

Untuk development yang lebih terstruktur:

```bash
# Buat branch development
git checkout -b development
git push -u origin development

# Buat branch feature
git checkout -b feature/new-endpoint
git push -u origin feature/new-endpoint

# Merge ke main via Pull Request di GitHub
```

## 📋 Repository Structure

Setelah upload, struktur GitHub repository:

```
npk-backend-api/
├── README.md                 # 📖 Dokumentasi lengkap API
├── package.json             # 📦 Dependencies & scripts
├── app.js                   # 🚀 Main application
├── config.js               # ⚙️ Configuration
├── .gitignore              # 🚫 Ignored files
├── .env.example            # 🔧 Environment template
├── routes/
│   └── sensor.js           # 🛣️ API endpoints
├── services/
│   └── influxService.js    # 📊 InfluxDB operations
└── middleware/
    └── validateSensorData.js # ✅ Data validation
```

## 🔗 Repository URLs

Setelah setup, repository akan tersedia di:

- **GitHub Page**: `https://github.com/username/npk-backend-api`
- **Clone URL**: `https://github.com/username/npk-backend-api.git`
- **API Documentation**: Lihat README.md di GitHub

## 🎯 Next Steps

1. **Setup GitHub Actions** untuk CI/CD (opsional)
2. **Add collaborators** jika project tim
3. **Setup branch protection rules** untuk main branch
4. **Create issues** untuk bug tracking
5. **Setup GitHub Pages** untuk dokumentasi (opsional)

## 🆘 Troubleshooting

### Error: remote origin already exists

```bash
git remote remove origin
git remote add origin https://github.com/username/npk-backend-api.git
```

### Error: failed to push (non-fast-forward)

```bash
git pull origin main --rebase
git push origin main
```

### Error: authentication failed

- Pastikan menggunakan **Personal Access Token** bukan password
- Check token permissions (scope: repo)

## ✅ Checklist Deployment

- [ ] Repository dibuat di GitHub
- [ ] Remote origin ditambahkan
- [ ] Kode berhasil di-push
- [ ] README.md tampil dengan baik
- [ ] File sensitif tidak ter-upload (.env tidak ada)
- [ ] Repository URL dibagikan ke tim

---

**Selamat! 🎉 NPK Backend API sudah berhasil di-upload ke GitHub!**
