#!/usr/bin/env bash
# Builds the website on your Mac and puts the latest version on the server. Run from the project
# folder whenever something changes:
#
#   ./deploy/deploy.sh
#
# Uploads: the built site (dist/), the API (server/), this folder, and the settings file made from
# deploy/.env plus the ElevenLabs values in voice-agent/.env. Then restarts what changed and
# checks the site answers. The database and backups on the server are never touched.
set -euo pipefail

cd "$(dirname "$0")/.."
KEY="${DEPLOY_KEY:-$HOME/.ssh/prefab_hetzner}"
USER_NAME="${DEPLOY_USER:-deploy}"

TMP_ENV="$(mktemp)"
trap 'rm -f "$TMP_ENV"' EXIT
node deploy/scripts/server-env.mjs > "$TMP_ENV"
chmod 600 "$TMP_ENV"
HOST="$(grep '^DEPLOY_HOST=' "$TMP_ENV" | cut -d= -f2-)"
PUBLIC_URL="$(grep '^PUBLIC_URL=' "$TMP_ENV" | cut -d= -f2-)"
TARGET="$USER_NAME@$HOST"
SSH="ssh -i $KEY -o StrictHostKeyChecking=accept-new"

echo "== Building the website"
# Same-origin API in production: no VITE_API_URL.
VITE_API_URL= npm run build

echo "== Uploading to $HOST"
RSYNC=(rsync -az --delete -e "$SSH")
"${RSYNC[@]}" dist/ "$TARGET:/opt/prefab/dist/"
"${RSYNC[@]}" --exclude node_modules --exclude dev --exclude test server/ "$TARGET:/opt/prefab/server/"
"${RSYNC[@]}" --exclude .env --exclude .env.example --exclude backups --exclude scripts deploy/ "$TARGET:/opt/prefab/deploy/"
# The temp file is already 600 and -a keeps that. (macOS ships openrsync, which has no --chmod.)
rsync -az -e "$SSH" "$TMP_ENV" "$TARGET:/opt/prefab/deploy/.env"
$SSH "$TARGET" 'chmod 600 /opt/prefab/deploy/.env'

echo "== Starting"
$SSH "$TARGET" 'cd /opt/prefab/deploy && mkdir -p backups && docker compose up -d --build --remove-orphans && docker image prune -f >/dev/null'

echo "== Checking ${PUBLIC_URL}/api/health"
# Look for the API's own answer: a host that sends its homepage for every address (as the old
# hosting does) would otherwise pass. Usually the domain isn't pointing at this server yet.
for i in $(seq 1 30); do
  if curl -fsS "${PUBLIC_URL}/api/health" 2>/dev/null | grep -q '"ok":true'; then
    echo "The site is up: ${PUBLIC_URL}"
    exit 0
  fi
  sleep 4
done
DOMAIN="$(echo "$PUBLIC_URL" | sed -E 's#^https?://##; s#/.*##')"
echo "The site did not answer yet." >&2
echo "  Does the domain point here? dig +short $DOMAIN should show $HOST." >&2
echo "  On the server: cd /opt/prefab/deploy && docker compose logs --tail 50" >&2
exit 1
