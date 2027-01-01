---
title: 'Epistemic Protocol Specification: Boredom Engine & Root Expansion (EPEP-16)'
description: Opportunistic token consumption, idle headroom exploration, citation crawl graph expansion, and candidate seed discovery.
since_version: v1.13.0
verified_version: v2.35.0
last_verified: 2026-12-31
sidebar:
  order: 9
last_edited: 2026-12-31
---

# Epistemic Protocol Specification: Boredom Engine & Root Expansion (EPEP-16)

The **Boredom Engine & Epistemic Root Expansion Protocol (EPEP-16)** defines how autonomous Credence nodes utilize idle token headroom and off-peak compute cycles to proactively discover, audit, and index novel high-integrity information sources.

---

## 1. Overview & Architectural Motivation

In standard fact-checking architectures, nodes remain passive: they only evaluate URLs submitted directly by human users or syndicated RSS feeds. When network traffic is low, dedicated LLM API quotas and hardware compute sit completely idle.

EPEP-16 introduces the **Boredom Engine**:
- When the Token Safety Governor reports >40% available [Token Headroom](/docs/mathematics/formula-reference#formula-token-headroom) and no active interactive workloads, the node enters BOREDOM_EXPLORATION mode.
- The node traverses outgoing citation graphs from verified high-integrity articles, discovering independent newsrooms, local public interest watchdogs, and academic preprint servers.
- High-performing domains are automatically nominated as **Root Candidate Seeds** for inclusion in the decentralized mesh directory (`peers.json`).

---

## 2. Headroom Tripwires & Boredom State Transition

The Boredom Engine transitions between three operating states based on real-time headroom telemetry:

| State | Headroom Floor | Action |
| :--- | :---: | :--- |
| **`SLEEPING`** | < 30% | Exploration disabled. All tokens preserved for interactive queries and high-priority feed alerts. |
| **`OPPORTUNISTIC`** | 30%–60% | Evaluates Tier 1 citation links (direct hyperlinks found in high-grounding articles). Max 3 audits/hour. |
| **`ACTIVE_GERMINATION`** | > 60% | Deep citation graph traversal, DNS SRV peer exploration, and automated local standard benchmarking. |

---

## 3. Data Structures & Database Schema

The Boredom Engine stores candidate leads in the local SQLite WAL state:

```sql
CREATE TABLE IF NOT EXISTS root_candidates (
    id VARCHAR(64) PRIMARY KEY,
    fqdn VARCHAR(255) NOT NULL UNIQUE,
    discovered_via_url TEXT NOT NULL,
    referring_domain_dci FLOAT NOT NULL,
    sample_audits_count INTEGER DEFAULT 0,
    average_suspicion FLOAT DEFAULT 0.0,
    average_grounding FLOAT DEFAULT 0.0,
    topic_entropy FLOAT DEFAULT 0.0,
    status VARCHAR(32) DEFAULT 'DISCOVERED',
    discovered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_evaluated_at TIMESTAMP WITH TIME ZONE
);
```

### 3.1 `RootCandidate` Model & Scored Promotion

A candidate domain is promoted to ROOT_SEED_CANDIDATE when:
1. >= 20 distinct articles audited via boredom crawls.
2. [Verbatim Grounding Ratio](/docs/mathematics/formula-reference#formula-grounding-ratio) >= 0.95 across all extracted DOM citations.
3. Average [Calibrated Suspicion Score](/docs/mathematics/formula-reference#formula-calibrated-suspicion) <= 10.0 with zero deceptive patterns.
4. [Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy) >= 0.70 (verifying genuine editorial diversity).

---

## 4. REST API & FastMCP 2.0 Endpoints

```
GET  /api/boredom/status          # Returns active headroom, state, and crawl queue
POST /api/boredom/cycle           # Triggers single exploratory crawl cycle (admin-gated)
POST /cron/boredom                # Scheduled Cloud Scheduler boredom heartbeat (POST-only; Google OIDC JWT or admin-gated)
GET  /api/roots/candidates        # Lists active root seed candidate domains
GET  /api/roots/tree              # Returns trust anchor root hierarchy
POST /api/roots/expand            # Triggers root expansion from high-grounding audits
```

### FastMCP 2.0 Resource & Privileged Tool

```python
# Read boredom state via FastMCP resource (public or stdio)
status = await client.read_resource("credence://boredom/status")

# Trigger a boredom cycle (stdio transport only)
result = await client.call_tool("credence_trigger_boredom_cycle", {"boredom_ratio": 0.60})
```

---

## 5. Related Protocols & Essays

* 🌱 [The Boredom Engine & Expanding Roots Essay](../../blog/the-boredom-engine-and-expanding-roots.md)
* 💎 [Bootstrap Seed Governance & Node Quality](../bootstrap-seeds.md)
* 🛡️ [Token Safety Governor Specification](token-governor.md)

---
## The Boredom Engine: Autonomous Curiosity & Root Expansion

When a Credence node has excess token headroom and zero active user queries, the **Boredom Engine** autonomously crawls syndicated feeds to discover breaking news:

| Curiosity State | Trigger Condition | Autonomous Action | Headroom Safeguard |
| :--- | :--- | :--- | :--- |
| **Active Idle** | No user queries for >15 min | Checks 26 categorized RSS/Atom feeds | Suspends if headroom <30% |
| **Novel Article Discovery**| Unseen URL in syndicated feed | Computes SimHash and mints snapshot | 1,024 thinking token budget |
| **Root Expansion** | Discovers novel outbound source link | Registers source domain for tracking | Updates Domain Credence Index |

```bash
# Trigger an immediate manual boredom or sifter cycle
$ credence boredom
$ credence sifter
```
