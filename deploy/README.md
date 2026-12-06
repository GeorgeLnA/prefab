# Prefab Homes on a Hetzner server

The website, its forms, the admin panel, the phone line's call reports and the database all run on one server. No Supabase, no EmailJS.

```
Visitor ── https://prefabhomes.uk.com ── Caddy (HTTPS, certificates renewed by itself)
                                          ├─ /api/*  → API (Node): forms, admin panel, call reports
                                          │             └─ Postgres database (backed up nightly)
                                          └─ the rest → the built website (dist/)

ElevenLabs ── /api/voice/post-call ─┘     Gmail (port 587) ← notification emails
```

| Where | What |
|---|---|
| `docker-compose.yml` | The four parts: database, API, Caddy, backups |
| `Caddyfile` | Which domain, HTTPS, and what goes to the API |
| `.env.example` | Every setting, with where each one comes from |
| `provision.sh` | Prepares a brand-new server, once |
| `deploy.sh` | Builds the site and puts the latest version on the server |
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

### 2. Point the domain at it

At the company that manages the domain's DNS, set:

- `A` record for `prefabhomes.uk.com` → the server's IPv4 address
- `A` record for `www` → the same address
- (optional) `AAAA` records for both → the server's IPv6 address

Do this before the first deploy: Caddy needs the domain pointing at the server to get the HTTPS certificate. Check with `dig +short prefabhomes.uk.com`.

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
- `SITE_ADDRESS` and `PUBLIC_URL`: already set for prefabhomes.uk.com; change them if the site lives elsewhere
- `ADMIN_PASSWORD`: at least 10 characters. It is now the only admin password
- `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `NOTIFY_EMAIL`: see below

**Gmail app password.** Sign in to the Google account that should send the notifications (for example prefabhomes.uk@gmail.com). Google Account > Security: turn on 2-Step Verification if it is off, then search for **App passwords**, create one called "Prefab server", and paste the 16 letters into `GMAIL_APP_PASSWORD`. Emails go out over Gmail's port 587, which Hetzner leaves open; mail sent straight from the server's own address would be blocked or land in spam.

`deploy/.env` never goes into git and never leaves your Mac except when `deploy.sh` copies it to the server.

### 5. Deploy

```bash
./deploy/deploy.sh
```

It builds the website, uploads the site, the API and these files, starts everything and waits for `https://…/api/health` to answer. The first run takes a few minutes while Docker builds the API and Caddy gets the certificate.

Then open `https://prefabhomes.uk.com/admin` and log in.

### 6. Bring the old form submissions across

The website used to save forms to Supabase. Copy them over once (safe to repeat; nothing is copied twice). The URL and key are the old `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the old hosting settings:

```bash
ssh -i ~/.ssh/prefab_hetzner deploy@SERVER_IP
cd /opt/prefab/deploy
docker compose exec api node scripts/import-supabase.ts --url https://YOUR-PROJECT.supabase.co --key YOUR-ANON-KEY
```

After checking they are all in the admin panel, the Supabase project can be paused or deleted. Remove the old `VITE_SUPABASE_*` and `VITE_EMAILJS_*` settings wherever the site was hosted before; the site no longer reads them.

### 7. Connect the phone line

Add `PUBLIC_URL` (the same address as in `deploy/.env`) to `voice-agent/.env`, run the set-up script so ElevenLabs sends call reports to this server, then deploy once more so the server has the webhook secret:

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
- Add a free uptime monitor (UptimeRobot or Better Stack) on `https://prefabhomes.uk.com/api/health`, so you hear about an outage before a customer does.

## Day to day

**Put changes live:** `./deploy/deploy.sh` from the project folder. The database and backups are untouched; the API applies any new database migration by itself when it starts.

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

## Trying the whole stack on your own computer

With Docker Desktop installed, a `deploy/.env` with `SITE_ADDRESS=http://localhost` and `PUBLIC_URL=http://localhost`, and the site built (`npm run build`):

```bash
cd deploy
docker compose up --build
```

Then open http://localhost. For working on the admin panel without Docker, use the lighter preview in [voice-agent/README.md](../voice-agent/README.md) ("Try it locally").
