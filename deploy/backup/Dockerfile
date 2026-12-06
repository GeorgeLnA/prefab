# Nightly database backups: pg_dump to /backups (the server's /opt/prefab/deploy/backups), kept for
# BACKUP_KEEP_DAYS, and copied off the server with rclone when BACKUP_REMOTE is set.
FROM postgres:17-alpine
RUN apk add --no-cache rclone tzdata
COPY backup.sh /usr/local/bin/backup.sh
RUN chmod +x /usr/local/bin/backup.sh
ENTRYPOINT ["/usr/local/bin/backup.sh"]
