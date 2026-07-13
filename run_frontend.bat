@echo off
echo ===================================================
echo Starting GoDiva Frontend (Expo React Native)
echo ===================================================
cd /d "%~dp0frontend"

if not exist "node_modules" (
    echo node_modules folder not found. Installing dependencies...
    npm install
)

npm start
pause
