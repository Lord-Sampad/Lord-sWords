@echo off
cd /d "%~dp0"
powershell -WindowStyle Hidden -Command "Start-Process cmd -ArgumentList '/c npm run tauri:dev' -WindowStyle Hidden"
