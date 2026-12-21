---
title: 'Walkthrough 05: Migrating from Credence v1.x to v2.x'
description: Step-by-step migration guide for upgrading codebase, database schemas, and CLI commands from v1.x to v2.x.
since_version: v2.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 5
last_edited: 2026-12-20
---

# Walkthrough 05: Migrating from Credence v1.x to v2.x

This walkthrough guides operators and developers through upgrading Credence deployments, Python imports, and local databases from **v1.x** to the modular **v2.x architecture**.

---

## 1. Key Architectural Changes in v2.x

1. **Modular Subpackages ([`inv-500-loc-ceiling-law`](../invariants.md#inv-500-loc-ceiling-law))**: Subsystems split into focused packages (`credence.pipeline`, `credence.mesh`, `credence.feeds`, `credence.identity`, `credence.storage`) with a 1,000-LOC anti-god-file rail and ~500-LOC soft trigger.
2. **Deterministic `compute_*` Naming**: Pure calculation helpers use the `compute_*` prefix across scoring, entropy, consensus, and quality modules.
3. **FastMCP Dual Transport**: Local `stdio` alongside Streamable HTTP `/mcp` and legacy `/sse` via `credence serve`.
4. **Scale-to-Zero Cloud Run**: Stateless containers paired with cloud-backed SQLite snapshots or PostgreSQL.

---

## 2. Updating Python Imports

Replace legacy v1.x import paths in custom scripts:

### Topic Entropy
```python
# Legacy v1.x
from credence.scoring import calculate_entropy

# Current v2.x
from credence.pipeline.entropy import compute_topic_entropy
```

### Node Quality
```python
# Legacy v1.x
from credence.mesh.quality import get_uptime_score

# Current v2.x
from credence.mesh.quality import compute_node_quality
```

### Bayesian Consensus
```python
# Legacy v1.x
from credence.consensus import evaluate_consensus

# Current v2.x
from credence.mesh.consensus import BayesianConsensusAggregator
```

| Legacy v1.x Pattern | Current v2.x Replacement | Why It Changed |
| :--- | :--- | :--- |
| `credence.evaluate(url)` | `credence.pipeline.evaluator.evaluate_snapshot()` | Separates capture from scoring |
| FastMCP 1.0 `stdio` only | `credence serve --transport sse` (`/mcp` + `/sse`) | Adds remote least-privilege access |
| `credence migrate` CLI | `credence db migrate` | Unified `db` subcommand group |

---

## 3. Database Backup & Schema Migration

Always back up your existing database before running migrations:

```bash
# 1. Create a compressed, checksummed snapshot
credence db backup --output data/credence-v1-backup.db.gz

# 2. Apply v1 -> v2 schema migrations and verify SQLite WAL setup
credence db migrate

# 3. Confirm storage backend and backup inventory
credence db status
```

Run the offline database model integration tests to verify migrations in `credence/`:

```bash
poetry run pytest tests/integration/test_models.py -v
```

---

## 4. Related Guides

- [V2 Architecture & Modularity Blueprint](../blueprints/v2-architecture-and-500-loc-modularity.md)
- [Release Changelog](../changelog.md)
