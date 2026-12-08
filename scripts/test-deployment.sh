#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
mkdir -p tmp
TEST_DIR="$(mktemp -d ./tmp/deploy-test.XXXXXX)"
TEST_DIR="$(cd "$TEST_DIR" && pwd)"
cleanup() {
  if [[ "$TEST_DIR" == "$ROOT"/tmp/deploy-test.* && -d "$TEST_DIR" ]]; then
    cd "$ROOT"
    rm -rf -- "tmp/${TEST_DIR##*/}"
  fi
}
trap cleanup EXIT
cd "$TEST_DIR"
mkdir -p scripts bin
cp "$ROOT"/scripts/{deploy,rollback,status}.sh scripts/
cp "$ROOT/docker-compose.yml" .
printf 'DOCKERHUB_USERNAME=example\nPOSTGRES_PASSWORD=abcdef0123456789\nIMAGE_TAG=git-local\n' > .env

cat > bin/docker <<'EOF'
#!/usr/bin/env bash
if [[ "$*" == *"ps -q frontend"* ]]; then echo frontend-test-id; exit 0; fi
if [[ "$*" == *"ps -q backend"* ]]; then echo backend-test-id; exit 0; fi
if [[ "$*" == *" up -d "* && -n "${FAIL_TAG:-}" ]] && grep -q "IMAGE_TAG=$FAIL_TAG" release.env; then exit 1; fi
exit 0
EOF
cat > bin/curl <<'EOF'
#!/usr/bin/env bash
printf '{"success":true}\n'
EOF
cat > bin/flock <<'EOF'
#!/usr/bin/env bash
exit 0
EOF
chmod +x bin/*
export PATH="$TEST_DIR/bin:$PATH"

OLD="git-$(printf '%040d' 0)"
NEW="git-$(printf '%040d' 1)"
BAD="git-$(printf '%040d' 2)"
cd "$TEST_DIR"
printf 'IMAGE_TAG=%s\n' "$OLD" > release.env

bash scripts/deploy.sh "$NEW" >/dev/null
grep -qx "IMAGE_TAG=$NEW" release.env
bash scripts/rollback.sh "$OLD" >/dev/null
grep -qx "IMAGE_TAG=$OLD" release.env
if FAIL_TAG="$BAD" bash scripts/deploy.sh "$BAD" >/dev/null 2>&1; then
  echo "Expected failed deployment to return nonzero." >&2
  exit 1
fi
grep -qx "IMAGE_TAG=$OLD" release.env
grep -q "failed=$BAD restored=$OLD" deployment-history.log
echo "Deployment, manual rollback, and automatic restore logic passed."
