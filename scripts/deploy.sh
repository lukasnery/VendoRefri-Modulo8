#!/usr/bin/env bash
set -euo pipefail
: "${1:?Uso: scripts/deploy.sh v4.0.0}"
[[ "$1" =~ ^v[0-9]+\.[0-9]+\.[0-9]+([.-][a-zA-Z0-9.]+)?$ ]] || { echo 'Tag inválida'; exit 1; }
test -f .env || { echo 'Configure .env antes'; exit 1; }
# Requires operator backup and HTTPS before production exposure.
git diff --quiet && git diff --cached --quiet || { echo 'Há alterações locais'; exit 1; }
git fetch --tags
git checkout --detach "$1"
docker compose config -q
docker compose up -d --build --wait
endpoint=$(docker compose port nginx 80 | head -n1)
port=${endpoint##*:}
curl --fail --silent "http://localhost:${port}/ready"
