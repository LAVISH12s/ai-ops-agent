# Start both backend and frontend in separate PowerShell windows
# Usage: Open PowerShell and run: powershell -ExecutionPolicy Bypass -File .\scripts\start-local.ps1

$repo = 'e:\hackathon\ai-ops-agent'

Start-Process powershell -ArgumentList "-NoExit -Command cd '$repo\backend'; npm install; npm run dev"
Start-Process powershell -ArgumentList "-NoExit -Command cd '$repo\frontend'; npm install; npm run dev"

Write-Host "Started backend and frontend in separate windows. Visit http://localhost:5173 and http://localhost:4000/health to verify." -ForegroundColor Green
