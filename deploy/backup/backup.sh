#!/bin/sh
# Backs up the database every night at BACKUP_TIME (UK time), or once with `backup.sh now`.
#
# Settings (deploy/.env):
#   BACKUP_TIME             HH:MM, default 03:15
#   BACKUP_KEEP_DAYS        days of backups kept on the server, default 14
#   BACKUP_REMOTE           rclone destination for an off-server copy, e.g. offsite:prefab-backups
#                           (leave empty to keep backups on the server only)
#   BACKUP_REMOTE_KEEP_DAYS days kept off the server, default 60
#   RCLONE_CONFIG_OFFSITE_* how rclone reaches "offsite" (see deploy/README.md)
set -eu

BACKUP_TIME="${BACKUP_TIME:-03:15}"
KEEP_DAYS="${BACKUP_KEEP_DAYS:-14}"
REMOTE_KEEP_DAYS="${BACKUP_REMOTE_KEEP_DAYS:-60}"
DIR=/backups

run_backup() {
  stamp="$(date +%Y-%m-%d-%H%M)"
  file="$DIR/prefab-$stamp.dump"
  echo "[backup] dumping the database to $file"
  pg_dump --format=custom --no-owner --file="$file.partial"
  mv "$file.partial" "$file"
  echo "[backup] done: $(du -h "$file" | cut -f1)"

  find "$DIR" -name 'prefab-*.dump' -type f -mtime +"$KEEP_DAYS" -print -delete || true
  find "$DIR" -name '*.partial' -type f -mmin +120 -delete || true

  if [ -n "${BACKUP_REMOTE:-}" ]; then
    echo "[backup] copying to $BACKUP_REMOTE"
    if rclone copy "$DIR" "$BACKUP_REMOTE" --include 'prefab-*.dump'; then
      rclone delete "$BACKUP_REMOTE" --include 'prefab-*.dump' --min-age "${REMOTE_KEEP_DAYS}d" || true
      echo "[backup] off-server copy done"
    else
      echo "[backup] OFF-SERVER COPY FAILED: check BACKUP_REMOTE and the RCLONE_CONFIG_OFFSITE settings" >&2
    fi
  else
    echo "[backup] no BACKUP_REMOTE set: backups stay on this server only"
  fi
}

mkdir -p "$DIR"

if [ "${1:-}" = "now" ]; then
  run_backup
  exit 0
fi

echo "[backup] scheduled daily at $BACKUP_TIME ($(date +%Z)), keeping $KEEP_DAYS days on the server"
last_run=""
while true; do
  today="$(date +%Y-%m-%d)"
  if [ "$(date +%H:%M)" = "$BACKUP_TIME" ] && [ "$last_run" != "$today" ]; then
    last_run="$today"
    run_backup || echo "[backup] BACKUP FAILED" >&2
  fi
  sleep 30
done
