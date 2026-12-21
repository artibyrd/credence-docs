---
title: DNS SRV & Dynamic Discovery Architecture
description: Configuring RFC 2782 DNS SRV records (_mesh._tcp.credence.nexus) with
  weighted priorities and failover sequences.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
last_edited: 2026-12-20
---

# DNS SRV & Dynamic Discovery Architecture

Credence nodes locate active gossip relays without centralized trackers by combining **RFC 2782 DNS SRV records** (`_mesh._tcp.<domain>`) with the 4-tier `BootstrapDiscovery` client (`credence/mesh/discovery.py`).

DNS SRV enables sovereign federation operators to publish regional WebSocket seed relays with explicit failover priorities, load-balancing weights, and port assignments directly in authoritative DNS zones.

---

## 1. Multi-Tier Bootstrap Discovery Chain

During `MeshGossipRelay.start()`, nodes resolve initial peer endpoints across a resilient fallback hierarchy:

| Discovery Layer | Resolution Mechanism | Trust & Admission Gate |
| :--- | :--- | :--- |
| **Tier 1: Local SQLite Cache** | Top `PeerMetric` rows from prior runs | Requires historical quality $Q_i \ge 0.70$ |
| **Tier 2: Local UDP Beacon** | Subnet broadcast on port 8766 (`credence-mesh/1.0`) | Zero-WAN LAN discovery (`ENABLE_LOCAL_DISCOVERY`) |
| **Tier 3: Signed Seed Manifest** | `https://seeds.credence.nexus/peers.json` (SSRF-pinned) | Ed25519 root signature (`TRUSTED_ROOT_PUBKEY`) + expiry check |
| **DNS SRV & Static Seeds** | `_mesh._tcp.<domain>` (RFC 2782) & `PEER_SEEDS` | Signed `PEER_HELLO` Ed25519 envelope verification on connect |

---

## 2. RFC 2782 DNS SRV Record Specification

Federation zones advertise WebSocket gossip relays under `_mesh._tcp.<apex-domain>` on port 8765 (`MESH_PORT`):

```text
_service._proto.name.  TTL  Class  SRV  Priority  Weight  Port  Target.
```

### Production DNS Zone Example (`credence.nexus`)

```zone
; Primary North America Seed Relays (Priority 10)
_mesh._tcp.credence.nexus.  300  IN  SRV  10  60  8765  seed-us-east.credence.nexus.
_mesh._tcp.credence.nexus.  300  IN  SRV  10  40  8765  seed-us-west.credence.nexus.

; Secondary Europe & Asia Seed Relays (Priority 20)
_mesh._tcp.credence.nexus.  300  IN  SRV  20  50  8765  seed-eu-central.credence.nexus.
_mesh._tcp.credence.nexus.  300  IN  SRV  20  50  8765  seed-ap-east.credence.nexus.

; Fallback Community Relays (Priority 50)
_mesh._tcp.credence.nexus.  300  IN  SRV  50  100 8765  community-relay1.credence.org.
```

---

## 3. Weighted Selection & Cryptographic Handshake

When resolving SRV records for a sovereign federation domain:
1. **Priority Ordering**: Candidate targets are partitioned by ascending `Priority` integer ($10 \to 20 \to 50$); lower-priority tiers are contacted only when higher-priority relays are unreachable.
2. **Proportional Weight Sampling**: Within an active priority tier $P$, each candidate relay $i$ is sampled without replacement proportionally to its `Weight`:

$$P(\text{seed}_i) = \frac{\text{Weight}_i}{\sum_{j \in P} \text{Weight}_j}$$

3. **Unauthenticated DNS Defense**: Because DNS responses (even without DNSSEC) cannot be trusted to vouch for epistemic authority, every resolved `ws://<target>:8765` socket must complete a signed `MeshMessageEnvelope` (`PEER_HELLO`) exchange verified against Ed25519 public keys before any attestation is accepted.

---

## 4. Inspecting Discovery & Seed Relays via CLI

```bash
# Query live SRV records directly via dig
dig _mesh._tcp.credence.nexus SRV

# Run Credence mesh discovery diagnostics and inspect bootstrap seeds
credence mesh discover --tier dns-srv
credence seeds list
```
