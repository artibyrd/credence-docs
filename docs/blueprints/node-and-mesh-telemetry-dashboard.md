---
title: 'Technical Blueprint: Operator Telemetry & Mesh Dashboard'
description: Real-time operator metrics, WebSocket ring buffer aggregation, D3/SVG vector telemetry, and zero-mock production boundary.
since_version: v1.12.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 11
last_edited: 2026-12-21
---

# Technical Blueprint: Operator Telemetry & Mesh Dashboard

This technical blueprint specifies the architecture of the **Operator Telemetry & Mesh Dashboard** (`credence.nexus` and `admin.credence.run`), enforcing strict real-time data streaming, in-memory ring buffers, and the **Zero-Mock Production Boundary Invariant ([`inv-production-telemetry-boundary`](/docs/invariants#inv-production-telemetry-boundary))**.

---

## 1. Zero-Mock Production Boundary Invariant

A critical invariant in Credence is the strict physical boundary between **Production Telemetry** and **Simulated Environments**:
- **Operator Dashboard (`credence.nexus` / `admin.credence.run`)**: Must report 100% genuine node reality. If the node is running in isolation (N = 1), it must display STANDALONE (0 Peers Connected) with active local SQLite metrics. Zero synthetic or hardcoded peer graphs are permitted in production surfaces.
- **Interactive Playground (`docs.credence.run/#playground`)**: Sandboxed educational simulators belong exclusively inside documentation playground routes, clearly marked with simulation badges.

| Observability Plane | Target Environment | Telemetry Source | Simulation Allowed |
| :--- | :--- | :--- | :--- |
| **Production Dashboards** | `credence.nexus` / `admin.credence.run` | 100% Genuine Node State (N >= 1) | **NO** (Zero mock data) |
| **Documentation Lab** | `docs.credence.run/#docs/playground` | Educational Chaos & Simulators | **YES** (Interactive playground) |

---

## 2. Real-Time Telemetry Pipeline & Streaming Architecture

The telemetry pipeline aggregates metrics across four discrete operational dimensions using a lock-free in-memory ring buffer:

Node Subsystems (Auditor, P2P Mesh, Token Governor, FastMCP)
In-Memory 1,000-Event Circular Ring Buffer
- Atomic timestamped metric events
- Zero disk I/O overhead on hot query paths
FastMCP SSE & REST API Gateway (`/api/v1/telemetry`)
- Compresses event histograms into coarse buckets
- Applies differential privacy transformations
Zero-Build Web Dashboard (`credence.nexus`)
- Native SVG vector gauge rendering
- Real-time peer latency & Byzantine chord diagrams

---

## 3. Core Telemetry Dimensions & Formulas

1. **[BitTorrent Work-Sharing Compute Savings](/docs/mathematics/formula-reference#formula-bittorrent-savings)**:
   $$\eta_{\text{mesh}} = \frac{N_{\text{attestation\_hits}}}{N_{\text{total\_audits}}} \times 100\%$$
   Measures the percentage of incoming queries resolved via cached Ed25519 peer receipts rather than raw LLM inference.
2. **[Token Headroom](/docs/mathematics/formula-reference#formula-token-headroom) Velocity**:
   Calculates the rolling rate of token expenditure relative to the 70% safety ceiling, predicting whether the node will trip into QUOTA_PRESERVED mode within the current hour.
3. **Consensus Concordance Median**:
   Tracks network-wide agreement across peer score outputs, identifying emerging network partitions or rogue Sybil cartels ([Byzantine Quorum 3f + 1](/docs/mathematics/formula-reference#formula-byzantine-quorum)).

---

## 4. REST API & FastMCP Endpoints

```
GET  /health                       # Live node health and runtime metadata
GET  /api/health                   # API alias for health snapshot
GET  /api/node/stats               # Local node vitals and queue stats
GET  /api/mesh/stats               # Mesh peer and attestation telemetry
GET  /api/mesh/network-health      # Quorum and Byzantine health summary
```

### JSON Response Schema (Standalone Node Baseline)

```json
{
  "node_id": "ed25519:6c57f7b3a1b2...",
  "node_mode": "STANDALONE",
  "connected_peers_count": 0,
  "uptime_seconds": 86400,
  "rolling_hourly_tokens": 0,
  "headroom_percentage": 100.0,
  "work_sharing_ratio": 0.0,
  "p95_latency_ms": 0.0,
  "status": "HEALTHY"
}
```

---

## 5. Shift-Left Telemetry Boundary Governance Gates

To prevent synthetic or mocked data from re-entering production workstations and dashboards, the system enforces 4 automated static AST and runtime gates via `tests/governance/test_production_telemetry_boundary.py`:

| Gate | Verification Target | Invariant Enforced | Failure Condition |
| :--- | :--- | :--- | :--- |
| **Gate 1: Zero Synthetic Generators** | `web/credence.report/index.html` | No dynamic hallucination functions | Presence of `synthesizeDomainAudit()` or non-deterministic Math.random loops |
| **Gate 2: Authentic WebCrypto Verification** | `web/credence.report/viewer.html` | In-browser WebCrypto execution | Presence of `setTimeout` dummy spinners masking crypto verification |
| **Gate 3: Authentic Error Propagation** | `web/admin.credence.run/index.html` | Accurate network failure feedback | Catch blocks reporting fake "saved locally" success toasts |
| **Gate 4: Standalone Telemetry Reality** | `credence/mesh/stats.py` | Accurate zero-floor metrics | Artificial floors on peer counts or hardcoded default worksharing ratios |

---

## 6. Operator CLI & Diagnostic Inspection

```bash
# Query local node telemetry
$ credence stats

# Include whole-mesh topology telemetry
$ credence stats --mesh
```

---

## 7. Related Protocols & Blueprints

* 🌐 [Interface Telemetry Loopback Protocol (ITLP-v1)](../protocols/telemetry-loopback.md)
* 📘 [The Invariant Bible](../invariants.md) — Production Telemetry vs. Simulation Boundary
* 📊 [Cross-Model Epistemic Pareto Benchmark](../protocols/cross-model-pareto-benchmark.md)

---
## 8. Dashboard Metric Health Reference

The Credence operator telemetry dashboard (`credence.nexus`) provides real-time observability into local node health, P2P gossip propagation, and token consumption:

| Dashboard Metric | Subsystem Origin | Optimal Range | Alert Threshold |
| :--- | :--- | :--- | :--- |
| **Query Latency (P50/P95)**| Starlette FastMCP Engine | `0.5ms – 5.0ms` | `> 250ms` (Throttled) |
| **Token Headroom Safety** | Token Governor Subsystem | `85.0% – 100.0%` | `< 30.0%` (Preserved Mode) |
| **Peer Gossip Concordance**| Watts-Strogatz Mesh Relay | Concordance >= 0.850 | Concordance < 0.600 (Probation) |
| **SQLite WAL Lock Time** | Async Storage Engine | `< 0.05ms` | `> 5.0ms` (Checkpoint needed) |

```bash
# Inspect mesh topology telemetry from local CLI
$ credence stats --mesh
```

---

## 9. Contributor Telemetry Deck & Leaderboards (`credence.nexus`)

In addition to node vitals, `credence.nexus` provides real-time observability into the distributed volunteer worker fleet:

1. **Live Mempool Odometer**: Active queue depth, estimated wait time, completed audits throughput, and cumulative community tokens donated.
2. **Volunteer Worker Leaderboard**: Sortable rankings by tokens donated, bounties cleared, and [Volunteer Worker Quality Score](/docs/mathematics/formula-reference#formula-worker-quality). Filterable by model family.
3. **Interactive Contributor Dossiers (`#worker/{pubkey}`)**: Modal inspection of an individual worker's cryptographic identity, model family, turnaround latency, verbatim grounding history, unlocked badges, and 1-click embed codes.
