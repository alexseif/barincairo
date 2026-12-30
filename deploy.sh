#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

echo "[1/5] Building frontend production bundle..."
if command -v npm >/dev/null 2>&1; then
  npm ci --legacy-peer-deps --no-audit --no-fund
  npm run build
else
  docker run --rm -v "$PWD:/app" -w /app node:22-alpine sh -c "npm ci --legacy-peer-deps --no-audit --no-fund && npm run build"
fi

echo "[2/5] Starting MySQL, Symfony API, and Nginx frontend..."
docker compose up -d --build --remove-orphans

echo "[3/5] Waiting for Symfony API health check..."
for i in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:8000/api/v1/health >/dev/null 2>&1; then
    echo "Symfony API is healthy."
    break
  fi
  if [ "$i" -eq 30 ]; then
    echo "ERROR: Symfony API failed health check after 30 attempts."
    docker compose logs --tail=50 api
    exit 1
  fi
  sleep 2
done

echo "[4/5] Verifying live bars endpoint and frontend..."
BAR_COUNT=$(curl -fsS http://127.0.0.1:3001/api/v1/venues | grep -o '"slug"' | wc -l)
echo "Live bars returned: ${BAR_COUNT}"
if [ "${BAR_COUNT}" -lt 1 ]; then
  echo "ERROR: No bars returned from /api/v1/venues."
  exit 1
fi
curl -fsS -I http://127.0.0.1:3001/ >/dev/null
curl -fsS -I http://127.0.0.1:3001/robots.txt >/dev/null
curl -fsS -I http://127.0.0.1:3001/sitemap.xml >/dev/null
curl -fsS -I http://127.0.0.1:3001/llms.txt >/dev/null

echo "[5/5] Pruning dangling Docker images..."
docker image prune -f >/dev/null 2>&1 || true

echo "Deployment complete."
