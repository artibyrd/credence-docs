---
title: 'Tutorial 13: Discord Alerting & Basement Homelab Monitoring'
description: Configure real-time Discord webhook notifications, systemd service daemons, and low-power basement monitoring.
since_version: v1.12.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 13
last_edited: 2026-12-20
---

# Tutorial 13: Discord Alerting & Basement Homelab Monitoring

In this tutorial, you will configure webhook environment variables for Discord or Slack alerts, run a persistent `systemd` node daemon on a Linux homelab host, and schedule daily briefing checks.

---

## 1. Why Basement Monitoring Matters

A self-hosted Credence node on a Raspberry Pi or mini-PC runs 24/7 as a personal watchdog. Pointing it at webhook alerts lets you catch severe disinformation findings or astroturfing anomalies without checking dashboards manually.

---

## 2. Alert Severity Tiers

| Severity | Trigger Condition | Typical Action |
| :--- | :--- | :--- |
| **CRITICAL** | Suspicion score > 70.0 (`DECEPTIVE`) | Immediate webhook alert for review |
| **WARNING** | Topic entropy H < 0.30 or repeated ethics flags | Flag domain for Sentinel inspection |
| **INFO** | Daily 24-hour briefing window | Summarize clean vs. flagged items |

---

## 3. Configure Webhook Environment Variables

1. In Discord, open **Server Settings** → **Integrations** → **Webhooks**, create a webhook, and copy its URL.
2. Add the live webhook URL variable from `credence/config.py` to your `.env` file (Slack is supported via `SLACK_ALERT_WEBHOOK_URL`):

```ini
# Discord alert webhook URL (optional Slack equivalent below)
DISCORD_ALERT_WEBHOOK_URL=https://discord.com/api/webhooks/<id>/<token>
# SLACK_ALERT_WEBHOOK_URL=https://hooks.slack.com/services/...
```

Confirm your node configuration loads cleanly and check token budget headroom:

```bash
credence quota status
credence stats
```

---

## 4. Run a Persistent `systemd` Service

Create a unit file at `/etc/systemd/system/credence-node.service` (adjust paths and user for your host):

```ini
[Unit]
Description=Credence Epistemic Node & FastMCP Server
After=network.target

[Service]
Type=simple
User=credence
WorkingDirectory=/opt/credence
EnvironmentFile=/opt/credence/.env
ExecStart=/opt/credence/.venv/bin/credence serve --transport sse --port 8000
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Enable, start, and follow logs with standard `systemd` commands:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now credence-node.service
journalctl -u credence-node.service -f
```

To inspect your daily summary on demand or from cron, run `credence digest --hours 24` (and `credence sifter` for manual ingestion passes).

---

## 5. Next Steps

- [Tutorial 14: Operator Security & Admin Workstation](14-operator-security-and-admin-workstation.md)
- [Raspberry Pi & Homelab Setup Guide](../operations/raspberry-pi-homelab.md)
- [Hetzner VPS & systemd Cookbook](../cookbooks/hetzner-vps-and-systemd-setup.md)
