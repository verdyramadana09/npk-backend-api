@echo off
echo ========================================
echo NPK Backend API - Git Status Check
echo ========================================
echo.

echo 🔍 Git Status:
git status
echo.

echo 📋 Git Log (5 commits terakhir):
git log --oneline -5
echo.

echo 🌐 Remote repositories:
git remote -v
echo.

echo 📊 File count in repository:
dir /s /b *.* | find /c /v ""
echo.

echo ✅ Ready for GitHub upload!
echo.
echo 📖 Baca file DEPLOY_TO_GITHUB.md untuk instruksi lengkap
echo.
pause