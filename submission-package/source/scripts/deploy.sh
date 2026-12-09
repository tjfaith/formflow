#!/usr/bin/env bash
set -Eeuo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"
umask 077

TAG="${1:-}"
if [[ ! "$TAG" =~ ^git-[0-9a-f]{40}$ ]]; then
  echo "Usage: bash scripts/deploy.sh git-<full-40-character-sha>" >&2
  exit 2
fi
if [[ ! -f .env ]]; then
  echo "Missing $APP_DIR/.env. Follow README.md VM setup first." >&2
  exit 2
fi

exec 9>deployment.lock
if ! flock -n 9; then
  echo "Another deployment or rollback is already running." >&2
  exit 1
fi

previous=""
if [[ -f release.env ]]; then
  previous="$(sed -n 's/^IMAGE_TAG=//p' release.env | head -n 1)"
fi

compose() {
  docker compose --env-file .env --env-file release.env -f docker-compose.yml "$@"
}

restore_previous() {
  if [[ "$previous" =~ ^git-[0-9a-f]{40}$ ]]; then
    echo "Restoring last known-good release $previous"
    printf 'IMAGE_TAG=%s\n' "$previous" > release.env
    compose up -d --no-build --wait --wait-timeout 180
    curl -fsS --max-time 10 http://127.0.0.1/api/db-check >/dev/null
    curl -fsS --max-time 10 http://127.0.0.1/ >/dev/null
    printf '%s failed=%s restored=%s\n' "$(date -u +%FT%TZ)" "$TAG" "$previous" >> deployment-history.log
  else
    echo "No previous release exists. Inspect: docker compose --env-file .env --env-file release.env ps" >&2
    printf '%s failed=%s no-previous-release\n' "$(date -u +%FT%TZ)" "$TAG" >> deployment-history.log
  fi
}

echo "Pulling immutable release $TAG"
printf 'IMAGE_TAG=%s\n' "$TAG" > release.env.pending
docker compose --env-file .env --env-file release.env.pending -f docker-compose.yml pull frontend backend

mv -f release.env.pending release.env
if ! compose up -d --no-build --wait --wait-timeout 180; then
  echo "Deployment failed during startup or health checks." >&2
  restore_previous
  exit 1
fi
if ! curl -fsS --max-time 10 http://127.0.0.1/api/db-check >/dev/null ||
   ! curl -fsS --max-time 10 http://127.0.0.1/ >/dev/null; then
  echo "Deployment failed HTTP smoke checks." >&2
  restore_previous
  exit 1
fi

printf '%s deployed=%s previous=%s\n' "$(date -u +%FT%TZ)" "$TAG" "${previous:-none}" >> deployment-history.log
echo "Deployment healthy: $TAG"
bash scripts/status.sh
