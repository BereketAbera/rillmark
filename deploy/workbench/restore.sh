#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
test "$#" -eq 1 || { echo 'Usage: restore.sh BACKUP_DIRECTORY' >&2; exit 1; }
test "${CONFIRM_RESTORE:-}" = 'replace-workbench-data' || { echo 'Set CONFIRM_RESTORE=replace-workbench-data after reviewing the backup and taking a current backup.' >&2; exit 1; }
backup_dir="$1"
test -s "$backup_dir/database.dump" && test -s "$backup_dir/sessions.tar.gz" && test -s "$backup_dir/release.env"
compose() { docker compose --env-file .env --env-file release.env -f compose.yml "$@"; }
compose stop app web
compose exec -T db pg_restore -U workbench -d workbench --clean --if-exists --exit-on-error < "$backup_dir/database.dump"
# Only the dedicated workflow volume is cleared, with services stopped.
compose run --rm --no-deps -T --entrypoint sh app -c 'find /app/apps/workbench/.eve/.workflow-data -mindepth 1 -maxdepth 1 -exec rm -rf -- {} +'
compose run --rm --no-deps -T --entrypoint tar app -C /app/apps/workbench/.eve/.workflow-data -xzf - < "$backup_dir/sessions.tar.gz"
cp "$backup_dir/release.env" release.env
compose up -d --wait app web
