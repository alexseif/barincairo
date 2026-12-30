#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

echo "[1/4] Building and starting MySQL, Symfony API, and Nginx frontend..."
docker compose up -d --build --remove-orphans

echo "[2/4] Waiting for Symfony API health check..."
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

echo "[3/4] Verifying live bars endpoint, frontend, photos, and SEO feeds..."
PORT="${FRONTEND_PORT:-3001}"
if [ -f .env ]; then
  ENV_PORT=$(grep -E '^FRONTEND_PORT=' .env | tail -n 1 | cut -d= -f2 | tr -d '[:space:]' || true)
  if [ -n "${ENV_PORT}" ]; then
    PORT="${ENV_PORT}"
  fi
fi

BAR_COUNT=$(curl -fsS "http://127.0.0.1:${PORT}/api/v1/venues" | grep -o '"slug"' | wc -l)
echo "Live bars returned: ${BAR_COUNT}"
if [ "${BAR_COUNT}" -lt 1 ]; then
  echo "ERROR: No bars returned from /api/v1/venues."
  exit 1
fi
curl -fsS -I "http://127.0.0.1:${PORT}/" >/dev/null
curl -fsS -I "http://127.0.0.1:${PORT}/robots.txt" >/dev/null
curl -fsS -I "http://127.0.0.1:${PORT}/sitemap.xml" >/dev/null
curl -fsS -I "http://127.0.0.1:${PORT}/llms.txt" >/dev/null
curl -fsS -I "http://127.0.0.1:${PORT}/images/bars/el-horreya-cafe-pub.webp" >/dev/null

echo "[4/4] Pruning dangling Docker images..."
docker image prune -f >/dev/null 2>&1 || true

echo "Deployment complete."
