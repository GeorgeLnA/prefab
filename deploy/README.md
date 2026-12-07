# Prefab Homes' back end on a Hetzner server

The website stays on Netlify, which builds it from GitHub and serves it. Everything behind it runs on one server at `api.prefabhomes.uk.com`: the forms, the admin panel's data, the phone line's call reports and the database. No Supabase, no EmailJS.

```
Visitor ── https://prefabhomes.uk.com ── Netlify (the website, built from GitHub)
                │
                └─ forms, admin panel ── https://api.prefabhomes.uk.com ── Caddy (HTTPS, renewed by itself)
                                                                            └─ /api/* → API (Node)
ElevenLabs ── /api/voice/post-call ──────────────────────────────────────────┘     └─ Postgres (backed up nightly)
                                                                    Gmail (port 587) ← notification emails
```

netlify.toml tells the Netlify build where the API is (`VITE_API_URL`), and the API only accepts browser requests from `CORS_ORIGIN`.

| Where | What |
|---|---|
| `docker-compose.yml` | The four parts: database, API, Caddy, backups |
| `Caddyfile` | The API's address, HTTPS, and passing `/api/*` to the API |
| `.env.example` | Every setting, with where each one comes from |
| `provision.sh` | Prepares a brand-new server, once |
| `deploy.sh` | Puts the latest API on the server (the website deploys itself to Netlify) |
| `backup/` | The nightly backup job |
| `scripts/` | Makes `deploy/.env`, and merges in the phone line's values on deploy |
| `../server/` | The API, its database migrations and its checks |

## First time

### 1. Create the server

In the Hetzner Cloud console, **Add Server**:

- **Location:** Germany (Falkenstein or Nuremberg) or Finland (Helsinki). There is no UK location; Germany is about 20 to 30 ms from the UK, which no visitor notices.
- **Image:** Ubuntu 24.04.
- **Type:** shared vCPU with at least 2 vCPU and 4 GB of memory is plenty for Prefab. Pick 8 GB if other projects will share the server.
- **SSH key:** add the public key made on your Mac for this server. Show it with `cat ~/.ssh/prefab_hetzner.pub` and paste the one line.
- **Backups:** worth ticking. Hetzner keeps whole-server snapshots for a small extra charge, on top of the nightly database backups below.
- Leave networking as it is (public IPv4 and IPv6).

Note the server's IPv4 address.

### 2. Point the API's address at it

The domain's DNS is in Netlify (Domains > prefabhomes.uk.com). Add one record and leave the rest alone:

- `A` record, name `api` → the server's IPv4 address

Do this before the first deploy: Caddy needs `api.prefabhomes.uk.com` pointing at the server to get the HTTPS certificate. Check with `dig +short api.prefabhomes.uk.com`.

### 3. Prepare the server

From the project folder on your Mac:

```bash
ssh -i ~/.ssh/prefab_hetzner root@SERVER_IP 'bash -s' < deploy/provision.sh
```

It installs updates and turns on automatic security updates, creates the `deploy` user, allows SSH with keys only, opens only ports 22, 80 and 443, installs fail2ban and Docker, and creates `/opt/prefab`. Safe to run again.

### 4. Settings

```bash
node deploy/scripts/init-env.mjs
```

This creates `deploy/.env` with a generated database password and session secret. Open it and fill in:

- `DEPLOY_HOST`: the server's IPv4 address
- `SITE_ADDRESS` (the API's address), `PUBLIC_URL` (the website, for links in emails) and `CORS_ORIGIN` (the website allowed to call the API): already set for prefabhomes.uk.com
- `ADMIN_PASSWORD`: at least 10 characters. It is now the only admin password
- `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `NOTIFY_EMAIL`: see below

**Gmail app password.** Sign in to the Google account that should send the notifications (for example prefabhomes.uk@gmail.com). Google Account > Security: turn on 2-Step Verification if it is off, then search for **App passwords**, create one called "Prefab server", and paste the 16 letters into `GMAIL_APP_PASSWORD`. Emails go out over Gmail's port 587, which Hetzner leaves open; mail sent straight from the server's own address would be blocked or land in spam.

`deploy/.env` never goes into git and never leaves your Mac except when `deploy.sh` copies it to the server.

### 5. Deploy

```bash
./deploy/deploy.sh
```

It uploads the API and these files, starts everything and waits for `https://api.prefabhomes.uk.com/api/health` to answer. The first run takes a few minutes while Docker builds the API and Caddy gets the certificate.

The website reaches the API once the branch with the new forms and admin panel is on GitHub's `main` (Netlify builds it). Then open `https://prefabhomes.uk.com/admin` and log in.

### 6. Bring the old form submissions across

The website used to save forms to Supabase. Copy them over once (safe to repeat; nothing is copied twice). The URL and key are the old `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the old hosting settings:

```bash
ssh -i ~/.ssh/prefab_hetzner deploy@SERVER_IP
cd /opt/prefab/deploy
docker compose exec api node scripts/import-supabase.ts --url https://YOUR-PROJECT.supabase.co --key YOUR-ANON-KEY
```

After checking they are all in the admin panel, the Supabase project can be paused or deleted. Remove the old `VITE_SUPABASE_*` and `VITE_EMAILJS_*` settings wherever the site was hosted before; the site no longer reads them.

### 7. Connect the phone line

Add `PUBLIC_URL=https://api.prefabhomes.uk.com` (the API's address) to `voice-agent/.env`, run the set-up script so ElevenLabs sends call reports to this server, then deploy once more so the server has the webhook secret:

```bash
node voice-agent/scripts/setup.mjs
```

```bash
./deploy/deploy.sh
```

The rest of the phone line is in [voice-agent/README.md](../voice-agent/README.md).

### 8. Check it

- Send a test enquiry from the contact form. It should appear under Submissions and arrive in the inbox.
- On the Phone assistant tab, System status should show four "Ready" lines once the phone line is connected and the settings saved.
- Add a free uptime monitor (UptimeRobot or Better Stack) on `https://api.prefabhomes.uk.com/api/health`, so you hear about an outage before a customer does.

## Day to day

**Put changes live:** website changes go live when they reach GitHub's `main` (Netlify). API changes: `./deploy/deploy.sh` from the project folder. The database and backups are untouched; the API applies any new database migration by itself when it starts.

**Look at the server:**

```bash
ssh -i ~/.ssh/prefab_hetzner deploy@SERVER_IP
cd /opt/prefab/deploy
docker compose ps
docker compose logs --tail 100 api
```

**Backups.** Every night at `BACKUP_TIME` (UK time) the database is saved to `/opt/prefab/deploy/backups`, kept for `BACKUP_KEEP_DAYS`. A backup on the same server does not survive losing the server, so set up the off-server copy: create a Hetzner Storage Box or an Object Storage bucket and fill in `BACKUP_REMOTE` and the `RCLONE_CONFIG_OFFSITE_*` lines in `deploy/.env` (examples are in `.env.example`), then deploy. Take one straight away and see it arrive:

```bash
docker compose exec backup backup.sh now
```

**Restore a backup** (replaces the current data):

```bash
cd /opt/prefab/deploy
docker compose exec -T db pg_restore -U prefab -d prefab --clean --if-exists --no-owner < backups/prefab-YYYY-MM-DD-HHMM.dump
docker compose restart api
```

**Updates.** Ubuntu security updates install themselves. Once a month, refresh the database, Caddy and Node images:

```bash
cd /opt/prefab/deploy
docker compose pull
docker compose up -d --build
```

**Change a setting** (password, Gmail, backups): edit `deploy/.env` on your Mac and run `./deploy/deploy.sh`. Changing `ADMIN_PASSWORD` or `SESSION_SECRET` logs everyone out. Do not change `POSTGRES_PASSWORD` after the first deploy.

## How it is protected

- The database is not reachable from the internet; only the API talks to it, inside Docker.
- Only ports 22, 80 and 443 are open. SSH accepts keys only, and fail2ban blocks addresses that keep failing.
- The admin password is checked on the server, with a lockout after ten wrong tries in 15 minutes. Sessions last 12 hours.
- Website forms are checked and size-limited on the server, carry a hidden field that catches spam bots, and each address may send five in ten minutes.
- Call reports are only accepted with ElevenLabs' signature.
- HTTPS everywhere, with certificates renewed automatically.

## Trying the stack on your own computer

With Docker Desktop installed and a `deploy/.env` with `SITE_ADDRESS=http://localhost`, `PUBLIC_URL=http://localhost:5173` and `CORS_ORIGIN=http://localhost:5173`:

```bash
cd deploy
docker compose up --build
```

Then run the site against it with `VITE_API_URL=http://localhost npm run dev`. For working on the admin panel without Docker, use the lighter preview in [voice-agent/README.md](../voice-agent/README.md) ("Try it locally").
