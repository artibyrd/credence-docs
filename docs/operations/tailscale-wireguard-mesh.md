---
title: 'Operational Guide: Tailscale & WireGuard Mesh Peering'
description: Encrypted point-to-point mesh networking, overlay subnet peering, and NAT traversal for Credence nodes.
since_version: v1.14.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 21
last_edited: 2026-12-20
---

# Operational Guide: Tailscale & WireGuard Mesh Peering

This guide details how to configure **Tailscale** and **WireGuard** overlay networks to peer self-hosted Credence nodes across corporate firewalls, residential NATs, and multi-cloud regions with zero public IP exposure.

---

## 1. NAT Traversal & Encrypted Mesh Overlay

In peer-to-peer gossip networks, nodes hosted on residential broadband or behind university firewalls cannot accept inbound WebSocket connections without complex port-forwarding.

Using Tailscale or native WireGuard solves this:
- Nodes join a private, encrypted mesh overlay (e.g., `100.64.0.0/10`).
- Direct peer-to-peer encrypted WireGuard tunnels are established using DERP NAT traversal.
- P2P gossip streams flow securely over private IP addresses (`ws://100.x.y.z:8765/gossip`).

![Figure 1.1: Tailscale WireGuard encrypted point-to-point mesh network topology](assets/illustrations/tailscale-wireguard-mesh.svg)

| Node Network Role | Network Environment | IP Subnet Binding | Encryption & Traversal |
| :--- | :--- | :--- | :--- |
| **Homelab Worker** | Behind symmetric residential NAT | `100.64.0.12/10` (Tailscale) | ChaCha20-Poly1305 / DERP NAT Traversal |
| **Cloud Run Origin** | Serverless GCP Container | `100.64.0.88/10` (Tailscale) | Keyless WIF / Private Mesh Peering |

---

## 2. Step-by-Step Peering Runbook

### Step 1: Install Tailscale on Node Host
```bash
# Install Tailscale on Ubuntu/Debian host
$ curl -fsSL https://tailscale.com/install.sh | sh
$ sudo tailscale up --authkey=tskey-auth-your-key
```

### Step 2: Launch Mesh Listener on Tailscale Subnet
```bash
# Bind Credence mesh listener to your private Tailscale IP and pass seed peers
credence mesh start \
    --host "$(tailscale ip -4)" \
    --port 8765 \
    --node-name "tailscale-worker-01" \
    --peer "ws://100.82.14.92:8765/gossip"
```

### Step 3: Inspect Mesh Telemetry & Configure Persistent Seeds
Set `PEER_SEEDS` in `.env` (comma-separated WebSocket URLs) and inspect mesh status:

```bash
export PEER_SEEDS="ws://100.82.14.92:8765/gossip"
credence mesh status
credence stats --mesh
```

---

## 3. Peering Layers & Security Summary

| Layer | Technology | Standard | Notes |
| :--- | :--- | :--- | :--- |
| **Overlay Mesh** | Tailscale / WireGuard | ChaCha20-Poly1305 | Direct P2P NAT traversal (<5ms LAN) |
| **Discovery** | MagicDNS / Tailscale IP | `100.x.y.z` subnet | No public port forwarding |
| **Gossip Security** | TLS + Ed25519 | RFC 8032 / RFC 8785 | Signed epistemic payloads |

---

## 4. Verification & Related Guides

```bash
# Run hermetic mesh unit tests
poetry run pytest tests/unit/mesh/test_mesh.py -v
```

* 🕸️ [Tutorial 05: 3-Node Mesh Quickstart](../tutorials/05-mesh-quickstart.md)
* 🍓 [Raspberry Pi Homelab Guide](raspberry-pi-homelab.md)
