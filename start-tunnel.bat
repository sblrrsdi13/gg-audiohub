@echo off
title GG AudioHub - Ngrok Permanent Tunnel
echo ========================================================
echo   Starting Ngrok Permanent Tunnel for GG AudioHub
echo   Domain: https://device-spud-zodiac.ngrok-free.dev
echo ========================================================
echo.
tools\ngrok.exe http 127.0.0.1:4000 --url=device-spud-zodiac.ngrok-free.dev
pause
