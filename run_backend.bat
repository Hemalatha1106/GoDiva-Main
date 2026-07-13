@echo off
echo ===================================================
echo Starting GoDiva Backend (FastAPI)
echo ===================================================
cd /d "%~dp0backend"

if not exist "venv\Scripts\activate.bat" (
    echo [ERROR] Virtual environment not found at backend\venv.
    echo Creating virtual environment and installing requirements...
    python -m venv venv
    call venv\Scripts\activate.bat
    pip install -r requirements.txt
) else (
    call venv\Scripts\activate.bat
)

python main.py
pause
