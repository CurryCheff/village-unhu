#!/bin/sh
# Monthly backup of the Village Unhu Supabase project (the free plan has no automatic backups).
# Saves the database (roles, structure, data including artists' logins) and every Storage file.
#
# Run from the repo root:   sh scripts/backup.sh
# Needs: Docker running, and the Supabase CLI logged in (`supabase login`) and linked to the project.
# No passwords or keys are read from the repo: the CLI uses its own saved login.
#
# Writes ONLY to the encrypted VillageUnhuBackups disk image, which must be open (double-click it).
# Backups contain login emails, so never copy them anywhere else. See village-unhu-HANDOVER.md.
#
# To restore: rebuild the structure from supabase/migrations (NOT schema.sql: on a fresh Supabase
# project it would give logged-out visitors every artist column again), then load data.sql.
# schema.sql and roles.sql are kept as a record. Full steps in village-unhu-HANDOVER.md.
set -eu
umask 077  # every file and folder this creates is readable by you only

DEST=/Volumes/VillageUnhuBackups
if ! mount | grep -q " on $DEST "; then
  echo "Open the encrypted VillageUnhuBackups disk image first (double-click it in Finder), then run this again."
  exit 1
fi

OUT="$DEST/$(date -u +%Y-%m-%d_%H%MZ)"
mkdir "$OUT"
echo "Backing up to $OUT"

supabase db dump --remote --role-only -f "$OUT/roles.sql" </dev/null
supabase db dump --remote -f "$OUT/schema.sql" </dev/null
supabase db dump --remote --data-only --use-copy -f "$OUT/data.sql" </dev/null

# Storage files (artist photos), one folder per bucket.
mkdir "$OUT/storage"
# Plain text: one bucket name per line on stdout (the "Target:" line goes to the screen).
buckets=$(supabase storage ls ss:/// --remote --experimental --agent no --output-format text </dev/null | sed 's:/$::')
for bucket in $buckets; do
  supabase storage cp -r "ss:///$bucket" "$OUT/storage/$bucket" --remote --experimental --jobs 4 </dev/null
done
[ -n "$buckets" ] || echo "No Storage buckets yet: nothing to copy."

echo "Done. Files:"
ls -la "$OUT" "$OUT/storage"
