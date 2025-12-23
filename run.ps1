Write-Host "Running Hide and Seek The Challenge..." -ForegroundColor Green
Write-Host ""

if (-not (Test-Path "bin")) {
    Write-Host "Error: bin folder not found. Please compile first using .\compile.bat" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit
}

java -cp "bin;lib\*" Main

Read-Host "Press Enter to exit"

