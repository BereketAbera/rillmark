#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
test -f .env || { echo 'Provision .env before deploying.' >&2; exit 1; }
test "$#" -eq 2 || { echo 'Usage: release.sh APP_IMAGE@sha256:... WEB_IMAGE@sha256:...' >&2; exit 1; }
[[ "$1" =~ ^ghcr\.io/bereketabera/rillmark-workbench@sha256:[a-f0-9]{64}$ ]] || exit 2
[[ "$2" =~ ^ghcr\.io/bereketabera/rillmark-workbench-web@sha256:[a-f0-9]{64}$ ]] || exit 2
exec 9>.release.lock
flock -n 9 || { echo 'Another deployment is running.' >&2; exit 1; }
umask 077
printf 'WORKBENCH_IMAGE=%s\nWORKBENCH_WEB_IMAGE=%s\n' "$1" "$2" > release.next.env
compose_next() { docker compose --env-file .env --env-file release.next.env -f compose.yml "$@"; }
compose_next pull app web db
compose_next up -d --wait db
# Existing releases get a coherent data backup before any migration or replacement.
if test -f release.env; then ./backup.sh; cp release.env release.previous.env; fi
compose_next --profile maintenance run --rm migrate
compose_next --profile maintenance run --rm index
if compose_next up -d --wait app web && compose_next exec -T app node -e 'fetch(process.env.APP_ORIGIN + "/eve/v1/health", {signal: AbortSignal.timeout(30000)}).then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))'; then
  mv release.next.env release.env
  echo 'Deployment healthy. Verify a signed-in live model turn before accepting the release.'
else
  echo 'Startup failed. Restoring the previous application images.' >&2
  if test -f release.previous.env; then docker compose --env-file .env --env-file release.previous.env -f compose.yml up -d --wait app web; fi
  exit 1
fi
