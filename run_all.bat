@echo off
echo ===================================================
echo Starting both GoDiva Backend and Frontend...
echo ===================================================

start "GoDiva Backend" cmd /c "%~dp0run_backend.bat"
start "GoDiva Frontend" cmd /c "%~dp0run_frontend.bat"
