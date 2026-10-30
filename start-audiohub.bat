@echo off
title GG AudioHub - Start All Services
echo ========================================================
echo   Starting GG AudioHub Backend and Ngrok Tunnel...
echo ========================================================
echo.
echo 1. Launching Backend (NestJS on port 4000)...
start "GG AudioHub Backend" cmd /k "cd /d %~dp0backend && node dist/main.js"

echo 2. Waiting 6 seconds for backend to initialize...
timeout /t 6 /nobreak >nul

echo 3. Launching Ngrok Tunnel (https://device-spud-zodiac.ngrok-free.dev)...
start "GG AudioHub Tunnel" cmd /k "cd /d %~dp0 && tools\ngrok.exe http 127.0.0.1:4000 --url=device-spud-zodiac.ngrok-free.dev"

echo.
echo ========================================================
echo   All services have been started in separate windows!
echo   Do not close those two terminal windows.
echo ========================================================
pause

