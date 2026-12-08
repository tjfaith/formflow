#!/usr/bin/env bash
set -Eeuo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"
if [[ ! -f .env || ! -f release.env ]]; then
  echo "Production .env or release.env is missing." >&2
  exit 1
fi

echo "Declared release: $(sed -n 's/^IMAGE_TAG=//p' release.env | head -n 1)"
docker compose --env-file .env --env-file release.env -f docker-compose.yml ps
for service in frontend backend; do
  container="$(docker compose --env-file .env --env-file release.env -f docker-compose.yml ps -q "$service")"
  if [[ -z "$container" ]]; then
    echo "$service is not running" >&2
    exit 1
  fi
  docker inspect --format "$service image={{.Config.Image}} image_id={{.Image}} state={{.State.Status}} health={{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}" "$container"
done
echo "Public API release:"
curl -fsS --max-time 10 http://127.0.0.1/api/health
echo
