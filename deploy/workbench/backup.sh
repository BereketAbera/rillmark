#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
compose() { docker compose --env-file .env --env-file release.env -f compose.yml "$@"; }
destination="${WORKBENCH_BACKUP_DIR:-./backups}/$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$destination"
# A short maintenance window keeps workflow state and draft revisions coherent.
compose stop app
trap 'compose start app >/dev/null' EXIT
compose exec -T db pg_dump -U workbench -d workbench -Fc > "$destination/database.dump"
compose run --rm --no-deps -T --entrypoint tar app -C /app/apps/workbench/.eve/.workflow-data -czf - . > "$destination/sessions.tar.gz"
cp release.env "$destination/release.env"
echo "Backup created: $destination"
