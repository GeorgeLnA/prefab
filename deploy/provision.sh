#!/usr/bin/env bash
# Prepares a fresh Hetzner server (Ubuntu 24.04) for Prefab. Run once, as root, from your Mac:
#
#   ssh -i ~/.ssh/prefab_hetzner root@SERVER_IP 'bash -s' < deploy/provision.sh
#
# It is safe to run again. What it does:
#   - installs security updates, and turns on automatic security updates
#   - creates the "deploy" user, which logs in with the same SSH key as root
#   - SSH: keys only, no passwords; root may log in with a key only
#   - firewall: only SSH (22) and web (80, 443) are open
#   - fail2ban: blocks addresses that keep failing to log in over SSH
#   - installs Docker, with log rotation
#   - adds 2 GB of swap on servers with little memory
#   - creates /opt/prefab, owned by the deploy user
set -euo pipefail

DEPLOY_USER="${DEPLOY_USER:-deploy}"
export DEBIAN_FRONTEND=noninteractive

if [ "$(id -u)" -ne 0 ]; then
  echo "Run this as root." >&2
  exit 1
fi
if [ ! -s /root/.ssh/authorized_keys ]; then
  echo "root has no SSH key. Add your key to the server in the Hetzner console first." >&2
  exit 1
fi

echo "== Updates"
apt-get update -q
apt-get -y -q -o Dpkg::Options::="--force-confold" upgrade
apt-get install -y -q ca-certificates curl gnupg ufw fail2ban unattended-upgrades rsync

echo "== Automatic security updates"
cat > /etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::AutocleanInterval "7";
EOF
systemctl enable --now unattended-upgrades

echo "== Deploy user"
if ! id "$DEPLOY_USER" >/dev/null 2>&1; then
  adduser --disabled-password --gecos "" "$DEPLOY_USER"
fi
install -d -m 700 -o "$DEPLOY_USER" -g "$DEPLOY_USER" "/home/$DEPLOY_USER/.ssh"
install -m 600 -o "$DEPLOY_USER" -g "$DEPLOY_USER" /root/.ssh/authorized_keys "/home/$DEPLOY_USER/.ssh/authorized_keys"

echo "== SSH: keys only"
cat > /etc/ssh/sshd_config.d/99-prefab.conf <<'EOF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin prohibit-password
PubkeyAuthentication yes
EOF
sshd -t
systemctl reload ssh || systemctl reload sshd

echo "== Firewall"
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 443/udp
ufw --force enable

echo "== fail2ban"
cat > /etc/fail2ban/jail.d/sshd.local <<'EOF'
[sshd]
enabled = true
maxretry = 5
findtime = 10m
bantime = 1h
EOF
systemctl enable --now fail2ban
systemctl restart fail2ban

echo "== Swap"
if [ "$(swapon --show | wc -l)" -eq 0 ] && [ "$(awk '/MemTotal/ {print $2}' /proc/meminfo)" -lt 8000000 ]; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo "== Docker"
if ! command -v docker >/dev/null 2>&1; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
    > /etc/apt/sources.list.d/docker.list
  apt-get update -q
  apt-get install -y -q docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
cat > /etc/docker/daemon.json <<'EOF'
{ "log-driver": "json-file", "log-opts": { "max-size": "10m", "max-file": "3" } }
EOF
systemctl enable docker
systemctl restart docker
# Docker group membership lets the deploy user run the app without sudo.
usermod -aG docker "$DEPLOY_USER"

echo "== App folder"
install -d -o "$DEPLOY_USER" -g "$DEPLOY_USER" /opt/prefab /opt/prefab/deploy /opt/prefab/deploy/backups

echo
echo "Done. Next, from your Mac: ./deploy/deploy.sh"
echo "Log in as the deploy user from now on: ssh -i ~/.ssh/prefab_hetzner $DEPLOY_USER@$(hostname -I | awk '{print $1}')"
