---
title: Node Germination Lifecycle & Identity Minting
description: Cryptographic identity minting, state migration, peer discovery, and background worker lifecycle.
since_version: v1.13.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 10
last_edited: 2026-12-20
---

# Node Germination Lifecycle & Identity Minting

![Figure 1.1: 5-second zero-touch node germination lifecycle and cryptographic identity genesis](assets/illustrations/node-germination-lifecycle.svg)

This specification details the cryptographic state machine, local file permissions, and concurrency locks executed during **Node Germination** (`credence germinate`).

---

## 1. Genesis State & Key Minting Invariants

Every Credence node derives its identity from an unforgeable Ed25519 keypair stored at `NODE_KEY_PATH` (default `data/node_identity.key`):

| Lifecycle Step | Command Trigger | Subsystem Action | Security State |
| :--- | :--- | :--- | :--- |
| **1. Key Generation** | `credence germinate` | Generates RFC 8032 Ed25519 keypair | `chmod 0600 node_identity.key` |
| **2. Database Init** | Pure SQLite WAL | Initializes schema & indices | Hermetic local storage |
| **3. Mesh Registration** | WebSocket handshake | Connects to seed peers | Sprout Node Tier I active |

### Key Storage & File Permission Invariants
- `node_identity.key` must be written with strict POSIX permissions 0600 (read/write by owner only).
- Public key hex string is broadcast in all gossip messages and used as the unique Node ID (`ed25519:<hex>`).
- If `node_identity.key` already exists, `credence germinate` reloads the existing identity without overwriting cryptographic keys.

---

## 2. Concurrency & Sub-Transaction Invariants

To guarantee that concurrent background workers (feed sifters, FastMCP requests, and P2P gossip relays) never corrupt the local SQLite ledger:
1. **Write-Ahead Logging (WAL)**: SQLite is initialized with `PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;`.
2. **Atomic Ingestion Locks**: Write operations acquire an in-process asyncio mutex per content SHA-256 to prevent duplicate audits on the same article.
3. **Isolated CAS Write-Rename**: Content-Addressable Storage (CAS) blobs are written to temporary scratch files and atomically renamed into `data/cas/sha256/...` to guarantee non-corrupted reads.

---

## 3. REST API Gateway & Auto-Ignition Endpoints

When deployed in container environments (Cloud Run, Docker, Kubernetes), the node exposes health probes and ignition triggers:

```
GET  /health                    # Liveness/readiness health endpoint (also /api/health)
POST /api/germinate             # Triggers idempotent ignition with burst audit parameter
GET  /api/node/stats            # Returns node telemetry, uptime, and mesh counts
```

---

## 4. Operator Diagnostics

```bash
# Verify node cryptographic integrity and active permissions
$ credence stats

# Inspect node identity and active peer connections
$ credence identity show
```

---

## 5. Related Documentation

* 🚀 [Quickstart Guide](../quickstart.md)
* ☁️ [Google Cloud Run Deployment](../deployment-cloudrun.md)
* 🐳 [Docker Compose Quickstart](../operations/docker-compose-quickstart.md)

---
## The 5-Second Zero-Touch Germination Lifecycle

Bootstrapping a sovereign Credence node executes in under 5 seconds with zero manual configuration files:

| Germination Phase | Elapsed Time | Subsystem Action | Security State |
| :--- | :---: | :--- | :--- |
| **1. Identity Genesis** | `<0.5s` | Mint RFC 8032 Ed25519 keypair | POSIX `0600` key custody |
| **2. State Store Init** | `<1.0s` | Initialize SQLite WAL database schemas | Hermetic local storage |
| **3. Soil Sowing** | `<1.5s` | Register 26 categorized RSS feeds | Feeds active in DB |
| **4. Peer Inoculation**| `<2.5s` | Connect to bootstrap seed peers via WebSocket | Adopt 5 cached attestations |
| **5. Doctor Verification**| `<3.5s` | Assert FastMCP and Token Governor health | Node operational & germinated |

```bash
# Run one-command automated germination (add --no-mesh for offline isolation)
$ credence germinate --burst 3

# Run lifecycle unit tests
$ poetry run pytest tests/unit/lifecycle/test_germinate_lifecycle.py -v
```
