# Start the single-window supervisor (node script) that runs backend & frontend in one terminal
# Usage: powershell -ExecutionPolicy Bypass -File .\scripts\start-local-supervisor.ps1

$node = (Get-Command node -ErrorAction SilentlyContinue)
if (-not $node) {
  Write-Error "Node.js not found in PATH. Install Node.js 18+ and retry."
  exit 1
}

$repo = 'e:\hackathon\ai-ops-agent'
Write-Host "Starting supervisor (this window will show prefixed, timestamped logs)" -ForegroundColor Green
Push-Location $repo
node .\scripts\supervisor.js
Pop-Location
