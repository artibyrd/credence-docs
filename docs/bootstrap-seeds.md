---
title: Bootstrap Seed Governance & Node Quality
description: 5-factor node quality equation (Q_i), signed seed directory distribution,
  and 4-tier discovery fallback.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
last_edited: 2026-12-20
---

# Bootstrap Seed Governance & Node Quality

Credence employs a decentralized, cryptographically verifiable **Bootstrap Seed Protocol** to allow new and recovering nodes to discover healthy peers without relying on centralized coordination servers.

---

## 1. 5-Factor Epistemic Node Quality Metric ($Q_i$)

Candidate seed nodes are ranked by a composite quality metric ($Q_i \in [0.0, 1.0]$):

$$Q_i = 0.25 U_i + 0.30 C_i + 0.25 G_i + 0.10 T_i + 0.10 K_i$$

---

## 2. 4-Tier Discovery Fallback Sequence

1. **Tier 1: Signed Genesis Seed Manifest (`seeds.credence.nexus/peers.json`)**: Fetches signed JSON via HTTPS/R2, verifying signature against hardcoded root public key.
2. **Tier 2: Dynamic DNS SRV Records (`_mesh._tcp.credence.nexus`)**: Queries DNS SRV records for live relay endpoints.
3. **Tier 3: Local SQLite Peer Cache (`data/peers.db`)**: Reconnects to historically reputable peers ($Q_i \ge 0.70$) seen in the last 7 days.
4. **Tier 4: Localhost Default (`ws://127.0.0.1:8765`)**: Fallback for isolated developer nodes and local chaos testbeds.

---
## Canonical Bootstrap Seeds & Mesh Genesis Directory

When bootstrapping a fresh Credence node, connecting to canonical seed nodes provides immediate peer discovery:

| Seed Identifier | Public WebSocket Endpoint | Geographic Region | Trust Anchor Fingerprint |
| :--- | :--- | :--- | :--- |
| `seed-alpha` | `wss://seed-alpha.credence.nexus/ws` | US Central (`us-central1`) | `ed25519:9580dc91601992b3...` |
| `seed-bravo` | `wss://seed-bravo.credence.nexus/ws` | Europe West (`europe-west1`)| `ed25519:7a8b9c0d1e2f3a4b...` |
| `seed-charlie` | `wss://seed-charlie.credence.nexus/ws` | Asia East (`asia-east1`) | `ed25519:3b4c5d6e7f8a9b0c...` |

```bash
# Start mesh node connected to canonical bootstrap peers
$ credence mesh start --peer wss://seed-alpha.credence.nexus/ws wss://seed-bravo.credence.nexus/ws

# Or discover live peers via DNS-SRV
$ credence mesh discover --tier dns-srv
```

---

## 3. Seed Directory Verification

Bootstrap seeds supply initial signed WebSocket endpoints for newly germinated nodes. Validate local seed logic and inspect live node telemetry with:

```bash
# Inspect local node and peer telemetry
$ credence stats --mesh

# Run unit tests for bootstrap seed governance
$ poetry run pytest tests/unit/feeds/test_seed.py -v
```
