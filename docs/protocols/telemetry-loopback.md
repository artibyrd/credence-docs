---
title: Interface Telemetry Loopback Protocol (ITLP-v1)
description: Privacy-preserving local usability metrics, performance telemetry, and anonymous feedback loops.
since_version: v1.12.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 11
last_edited: 2026-12-21
---

# Interface Telemetry Loopback Protocol (ITLP-v1)

The **Interface Telemetry Loopback Protocol (ITLP-v1)** provides real-time, privacy-preserving operational and interface telemetry across all 4 universal surfaces (CLI, FastMCP, TUI, and Web UI).

---

## 1. Privacy-Preserving Architecture

Unlike conventional surveillance analytics, ITLP-v1 is strictly **zero-knowledge, self-hosted, and privacy-preserving**:
- **Zero Third-Party Trackers**: No Google Analytics, no Mixpanel, zero external telemetry beacons.
- **Local Ring Buffer Aggregation**: Metrics are aggregated in an in-memory 1,000-event circular buffer on the local node.
- **Strict Differential Privacy**: Query URLs and user identifiers are stripped; only coarse latency buckets, token burn rates, and error classifications are recorded.

---

## 2. Telemetry Event & Aggregation Schema

```json
{
  "event_type": "AUDIT_COMPLETED",
  "timestamp_utc": "2026-08-24T02:00:00Z",
  "surface": "cli",
  "duration_ms": 1420,
  "tokens_consumed": {
    "prompt_tokens": 850,
    "completion_tokens": 120,
    "thinking_tokens": 1024
  },
  "score_band": "CLEAN",
  "grounding_ratio": 1.0,
  "cache_hit": false
}
```

### 2.1 Tracked Telemetry Dimensions

1. **Latency Distributions**: P50, P90, and P99 audit completion latency across profiles (FREE, BALANCED, ULTRA).
2. **Headroom Utilization**: Real-time spending trajectory relative to configured hourly/daily ceilings.
3. **P2P Work-Sharing Efficiency**: Ratio of mesh cache hits vs. raw LLM inference invocations (theoretical 92.3% upper bound in a 13-node cluster per [BitTorrent Work-Sharing Compute Savings](/docs/mathematics/formula-reference#formula-bittorrent-savings)).
4. **Interface Symmetry Concordance**: Measuring feature usage parity across CLI, FastMCP 2.0, Textual TUI, and Web.

---

## 3. Operator Commands & Telemetry Inspection

```bash
# View live real-time telemetry metrics in terminal
$ credence stats

# Include whole-mesh topology counts
$ credence stats --mesh

# Or query machine-readable JSON via REST API
$ curl -s http://localhost:8000/api/node/stats
```

---

## 4. Related Protocols & Blueprints

* 📊 [Node & Mesh Telemetry Dashboard Architecture](../blueprints/node-and-mesh-telemetry-dashboard.md)
* 📰 [Interface Telemetry Loopback Field Essay](../../blog/interface-telemetry-loopback.md)
* 📘 [The Invariant Bible](../invariants.md) — Production Telemetry vs. Simulation Boundary

---
## Telemetry Loopback & Autonomous Quality Self-Correction

Credence closes the loop between production telemetry and epistemic evaluation through automated telemetry loopback:

| Loopback Phase | Metric Inspected | Trigger Threshold | Autonomous Self-Correction |
| :--- | :--- | :--- | :--- |
| **1. Grounding Drift** | Mesh average [grounding ratio](/docs/mathematics/formula-reference#formula-grounding-ratio) | < 0.950 | Increases prompt thinking token budget |
| **2. Astroturf Flare** | [SimHash](/docs/mathematics/formula-reference#formula-simhash-hamming) pairwise collision rate | > 20% cross-domain | Tightens [entropy filter](/docs/mathematics/formula-reference#formula-penalized-entropy) (< 0.35) |
| **3. Token Exhaustion**| Hourly quota burn rate | > 80,000 tokens/hr | Throttles background feed sifter interval |

```bash
# Check telemetry loopback status and run parity test gate
$ credence stats
$ poetry run pytest tests/unit/server/test_nexus_telemetry_parity.py -v
```

### Autonomous Closed-Loop Self-Healing Dynamics

When telemetry loopback detects abnormal query latency spikes or sudden drops in peer concordance, the engine adjusts concurrency throttles, raises thinking tiers where configured, and flags compromised peers for isolation. Loopback telemetry also records rolling moving averages of token consumption, grounding variance, and transport health for the operator admin dashboard.
