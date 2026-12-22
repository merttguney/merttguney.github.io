#!/usr/bin/env bash
# Private copy of the database (content, revisions, admins, assistant log) in ~/Backups/portfolio.
# Read-only on Neon. The file holds visitors' questions, so never put it in this public repo.
# Needs pg_dump 17 or newer (brew install libpq). Run it about once a month:
#
#   bash scripts/backup-db.sh
#
# Restore into an empty database:  pg_restore --no-owner --no-privileges -d <connection string> <file>
# Neon Auth users and the Data API settings are not included; they are described in db/migrations/0001.
set -euo pipefail
umask 077

DUMP=""
for d in /opt/homebrew/opt/libpq/bin /opt/homebrew/opt/postgresql@1[789]/bin /opt/homebrew/bin /usr/local/bin; do
  [ -x "$d/pg_dump" ] || continue
  major=$("$d/pg_dump" --version | sed -E 's/[^0-9]*([0-9]+).*/\1/')
  if [ "$major" -ge 17 ]; then DUMP="$d/pg_dump"; break; fi
done
[ -n "$DUMP" ] || { echo "pg_dump 17+ not found: brew install libpq"; exit 1; }

DIR="$HOME/Backups/portfolio"
mkdir -p "$DIR"
OUT="$DIR/$(date +%F-%H%M).dump"

# The connection details go through the environment, one by one, so the password never shows up on
# screen, in an error message or in `ps`.
URL=$(npx -y neonctl@9.22.5 connection-string br-weathered-wave-bhaxpk2a \
  --project-id young-hall-52283017 --database-name neondb --role-name neondb_owner)
[[ "$URL" =~ ^postgres(ql)?://([^:@/]+):([^@/]+)@([^/:?]+)(:[0-9]+)?/([^?]+) ]] || { echo "Unexpected connection string format."; exit 1; }
export PGUSER="${BASH_REMATCH[2]}" PGPASSWORD="${BASH_REMATCH[3]}" PGHOST="${BASH_REMATCH[4]}" PGDATABASE="${BASH_REMATCH[6]}" PGSSLMODE=require
unset URL
if ! "$DUMP" --format=custom --schema=public --schema=app --file="$OUT.part"; then
  rm -f "$OUT.part"
  exit 1
fi
mv "$OUT.part" "$OUT"
echo "Saved $OUT ($(du -h "$OUT" | cut -f1 | tr -d ' '))"
