$ErrorActionPreference = 'Stop'

if (Test-Path ".env") {
  Get-Content ".env" | ForEach-Object {
    if ($_ -match '^\s*([^#][^=]+)=(.*)$') {
      [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim(), "Process")
    }
  }
}

if (-not $env:SONAR_TOKEN) {
  Write-Error "SONAR_TOKEN is not set. Generate a token in SonarQube (http://localhost:9000) and set SONAR_TOKEN in .env or your environment."
  exit 1
}

Write-Host "[1/3] Starting SakuraMart and SonarQube services..."
docker compose up --build -d
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "[2/3] Waiting for SonarQube server to report UP..."
$ready = $false
for ($i = 0; $i -lt 60; $i++) {
  try {
    $status = Invoke-RestMethod -Uri "http://localhost:9000/api/system/status" -TimeoutSec 5
    if ($status.status -eq "UP") {
      $ready = $true
      break
    }
  } catch {
    # SonarQube still booting
  }
  Start-Sleep -Seconds 5
}

if (-not $ready) {
  Write-Error "Timed out waiting for SonarQube to become ready."
  exit 1
}

Write-Host "[3/3] Running SonarScanner CLI..."
docker compose run --rm sonarscanner
exit $LASTEXITCODE
