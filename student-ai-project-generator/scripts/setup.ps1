# Student AI Project Generator - Setup Script

Write-Host "Setting up Student AI Project Generator..." -ForegroundColor Cyan

# Check for Python
if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Error "Python is not installed. Please install Python 3.9+"
    exit 1
}

# Check for Node
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Error "Node.js is not installed. Please install Node.js 18+"
    exit 1
}

# Backend Setup
Write-Host "`n[Backend] Setting up..." -ForegroundColor Green
$backendPath = Join-Path $PSScriptRoot "..\backend"
Push-Location $backendPath

if (-not (Test-Path ".venv")) {
    Write-Host "Creating virtual environment..."
    python -m venv .venv
}

# Activate venv
.\.venv\Scripts\Activate.ps1

Write-Host "Installing dependencies..."
pip install -r requirements.txt

# Copy .env
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Created .env from example." -ForegroundColor Yellow
}

Pop-Location

# Frontend Setup
Write-Host "`n[Frontend] Setting up..." -ForegroundColor Green
$frontendPath = Join-Path $PSScriptRoot "..\frontend"
Push-Location $frontendPath

Write-Host "Installing dependencies..."
npm install

Pop-Location

Write-Host "`nSetup Complete! 🚀" -ForegroundColor Cyan
Write-Host "To start the project:"
Write-Host "1. Backend: cd backend; .\.venv\Scripts\Activate; uvicorn app.main:app --reload"
Write-Host "2. Frontend: cd frontend; npm run dev"
