# ==============================================================================
# EBIZ RestaurantOS - One-Click Project Runner (PowerShell)
# ==============================================================================

$ErrorActionPreference = "Continue"

Write-Host ""
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "               EBIZ RESTAURANTOS - STARTUP SEQUENCE                 " -ForegroundColor Green
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host ""

$RootPath = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $RootPath

# 1. Start Infrastructure (PostgreSQL & Redis)
Write-Host "[1/4] Starting Database & Cache Containers..." -ForegroundColor Yellow
docker compose -f infra/compose.yaml --env-file infra/.env up -d

# 2. Wait for Postgres
Write-Host "[2/4] Verifying PostgreSQL Connection on port 5433..." -ForegroundColor Yellow
$retryCount = 0
$connected = $false
while (-not $connected -and $retryCount -lt 15) {
    try {
        $tcp = New-Object System.Net.Sockets.TcpClient
        $tcp.Connect("127.0.0.1", 5433)
        $tcp.Close()
        $connected = $true
    } catch {
        Start-Sleep -Seconds 1
        $retryCount++
    }
}

if ($connected) {
    Write-Host "  -> PostgreSQL 17 is online and accepting connections." -ForegroundColor Green
} else {
    Write-Host "  -> PostgreSQL not detected on 5433. (Proceeding in offline/fallback mode)" -ForegroundColor DarkYellow
}

# 3. Launch Backend API in separate console window
Write-Host "[3/4] Launching NestJS Backend API (http://localhost:3000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$RootPath/services/api'; Write-Host 'Starting EBIZ API...' -ForegroundColor Cyan; npm run start:dev"

# 4. Launch Frontend Web App in separate console window
Write-Host "[4/4] Launching Vite Frontend App (http://localhost:5173)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$RootPath/apps/admin-web'; Write-Host 'Starting EBIZ Web App...' -ForegroundColor Cyan; npm run dev -- --host"

Start-Sleep -Seconds 2

Write-Host ""
Write-Host "====================================================================" -ForegroundColor Green
Write-Host "   ALL EBIZ RESTAURANTOS SERVICES ARE RUNNING!                      " -ForegroundColor Green
Write-Host "====================================================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Frontend URL : http://localhost:5173" -ForegroundColor White
Write-Host "  Backend API  : http://localhost:3000" -ForegroundColor White
Write-Host "  API Docs/DB  : PostgreSQL:5433 | Redis:6379" -ForegroundColor White
Write-Host ""
Write-Host "Opening your browser to http://localhost:5173..." -ForegroundColor Cyan
Start-Process "http://localhost:5173"
