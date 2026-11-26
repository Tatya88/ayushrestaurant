@echo off
title EBIZ RestaurantOS Launcher
cls
echo ====================================================================
echo                EBIZ RESTAURANTOS - LAUNCHER
echo ====================================================================
echo.

cd /d "%~dp0"

echo [1/3] Starting Docker Infrastructure (Postgres ^& Redis)...
docker compose -f infra/compose.yaml --env-file infra/.env up -d

echo.
echo [2/3] Launching Backend API in background...
start "EBIZ RestaurantOS - Backend API (Port 3000)" cmd /k "cd /d %~dp0services\api && npm run start:dev"

echo.
echo [3/3] Launching Frontend App in background...
start "EBIZ RestaurantOS - Frontend Web (Port 5173)" cmd /k "cd /d %~dp0apps\admin-web && npm run dev -- --host"

timeout /t 3 >nul

echo.
echo ====================================================================
echo    ALL SERVICES STARTED!
echo ====================================================================
echo    Frontend : http://localhost:5173
echo    API      : http://localhost:3000
echo.
echo Opening browser to http://localhost:5173 ...
start http://localhost:5173
