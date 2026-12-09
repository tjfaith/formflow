#!/usr/bin/env bash
set -Eeuo pipefail

TAG="${1:-}"
if [[ ! "$TAG" =~ ^git-[0-9a-f]{40}$ ]]; then
  echo "Usage: bash scripts/rollback.sh git-<known-good-full-40-character-sha>" >&2
  exit 2
fi

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"
echo "Rolling back to $TAG"
bash scripts/deploy.sh "$TAG"
