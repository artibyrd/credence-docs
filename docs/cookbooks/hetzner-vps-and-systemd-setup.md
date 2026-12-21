---
title: 'Cookbook: $4/Month Hetzner VPS & Systemd Setup'
description: Deploying a 24/7 self-hosted sovereign node on a budget Hetzner cloud server using systemd and SQLite WAL.
since_version: v1.14.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 8
last_edited: 2026-12-20
---

# Cookbook: $4/Month Hetzner VPS & Systemd Setup

This cookbook demonstrates how to provision and deploy a fully autonomous, 24/7 Credence sovereign node on a **$4/month Hetzner CX22 Cloud VPS** (2 vCPU, 4GB RAM) using native systemd service daemons.

---

## 1. Provisioning Your Hetzner Server

1. Log into **Hetzner Cloud Console** and click **Add Server**.
2. Select **Ubuntu 24.04 LTS** and instance type **CX22** ($4.00 / month).
3. Add your SSH public key and click **Create & Buy Now**.

---

## 2. Server Installation Commands

SSH into your new server and install Credence:

```bash
# 1. Update system packages and install Python 3.12 + pipx
$ sudo apt update && sudo apt upgrade -y
$ sudo apt install -y python3-pip python3-venv git pipx

# 2. Install Credence CLI globally via pipx (or uv tool install)
pipx install git+https://github.com/artibyrd/credence.git

# 3. Mint node identity and bootstrap SQLite WAL state
NODE_ALIAS="hetzner-sovereign-01" credence germinate
```

---

## 3. Creating the systemd Background Service

```bash
# Generate and install systemd unit file (sifter runs inside serve unless CREDENCE_SIFTER_ENABLED=false)
sudo tee /etc/systemd/system/credence.service > /dev/null <<EOF
[Unit]
Description=Credence Epistemic Sovereign Node
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/home/ubuntu
ExecStart=/home/ubuntu/.local/bin/credence serve --port 8000 --name hetzner-sovereign-01
Restart=always
RestartSec=5
LimitNOFILE=65535
ProtectSystem=full
ProtectHome=read-only
EnvironmentFile=/home/ubuntu/.env

[Install]
WantedBy=multi-user.target
EOF

# Enable and start the service
sudo systemctl daemon-reload
sudo systemctl enable --now credence.service
```

| Service Parameter | Configuration Value | Security & Reliability Benefit |
| :--- | :--- | :--- |
| `Restart=always` | Automatic recovery | Node restarts automatically on OOM or reboot |
| `ProtectSystem=full` | Read-only OS filesystem | Sandboxes daemon against binary modifications |
| `LimitNOFILE=65535` | 65,535 file descriptors | Supports concurrent WebSocket and HTTP connections |

Check node health after startup with `curl -fsS http://localhost:8000/health` or `credence stats`.

---

## 4. Related Guides

* [Raspberry Pi Homelab Guide](../operations/raspberry-pi-homelab.md)
* [Docker Compose Quickstart](../operations/docker-compose-quickstart.md)
