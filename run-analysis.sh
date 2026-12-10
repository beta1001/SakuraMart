#!/usr/bin/env bash
set -euo pipefail

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

if [ -z "${SONAR_TOKEN:-}" ]; then
  echo "ERROR: SONAR_TOKEN is not set. Generate a token in SonarQube (http://localhost:9000) and set SONAR_TOKEN in .env or your environment."
  exit 1
fi

echo "[1/3] Starting SakuraMart and SonarQube services..."
docker compose up --build -d

echo "[2/3] Waiting for SonarQube server to report UP..."
until curl -fsS http://localhost:9000/api/system/status | grep -q '"status":"UP"'; do
  sleep 5
done

echo "[3/3] Running SonarScanner CLI..."
docker compose run --rm sonarscanner
