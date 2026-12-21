---
title: 'Technical Blueprint: V2 Modular Architecture & 500 LOC Subpackage Decoupling'
description: Deconstructing monoliths, subsystem boundaries, compute_* calculation purity, and architectural governance.
since_version: v2.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 13
last_edited: 2026-12-20
---

# Technical Blueprint: V2 Modular Architecture & 500 LOC Subpackage Decoupling

This technical blueprint documents the structural decomposition, module boundaries, and governance invariants implemented in the **Credence v2.x Modular Architecture**.

---

## 1. The Monolith Problem in v1.x

In Credence v1.x, the codebase grew organically into large files: `credence.py` contained CLI parsing, SQLite operations, and WebSocket handlers in over 1,200 lines of code. This monolithic structure created several architectural problems:
1. **Circular Import Deadlocks**: Asynchronous mesh controllers could not import scoring helpers without triggering circular import errors.
2. **Degraded AI Cognitive Performance**: LLMs assisting with codebase maintenance struggled to track multi-subsystem side effects in 1,000+ line files.
3. **Flaky Test Suites**: Testing a single mathematical formula required mocking the entire SQLite database and WebSocket networking stack.

---

## 2. The 500 LOC Subpackage Decoupling Architecture

In v2.0, we decomposed the codebase into focused subpackages, enforcing **The 500 LOC Ceiling Law ([`inv-architecture-governance`](/docs/invariants#inv-500-loc-ceiling-law))**:

credence/
| Subpackage Directory | Core Responsibilities | Line Budget Target |
| :--- | :--- | :---: |
| `cli/` | Command routing, argument parsing, subcommands | `< 400 LOC` |
| `pipeline/` | Scrubber, regex heuristics, LLM adapters, evaluator | `< 300 LOC` |
| `mesh/` | P2P gossip, consensus medians, quality scoring | `< 350 LOC` |
| `governor/` | Token budget management & circuit breakers | `< 350 LOC` |
| `identity/` | RFC 8032 Ed25519 keys, RFC 8785 canonical envelopes | `< 300 LOC` |
| `models/` | SQLModel and Pydantic entity schemas | `< 350 LOC` |

---

## 3. Core Architectural Contracts

1. **Subsystem Isolation**: Modules communicate exclusively through typed interfaces and Pydantic models.
2. **Pure `compute_*` Calculations**: All mathematical and algorithmic transformations are implemented as pure, side-effect-free functions prefixed with `compute_*`.
3. **Shift-Left Governance Gates**: `tests/governance/test_architecture_governance.py` enforces a 1,000-LOC anti-god-file hard rail (`MAX_ANTI_GOD_FILE_LOC = 1000`), while ~500 LOC serves as the soft internal decomposition trigger during review.

---

## 4. Automated Governance Verification

```bash
# Run architectural governance test gate
$ pytest tests/governance/test_architecture_governance.py -v
```

---

## 5. Related Blueprints & Protocols

* 📘 [The Invariant Bible](../invariants.md) — Architecture Governance & Modularity
* 📜 [The 500 LOC Ceiling Law Essay](../../blog/the-500-loc-ceiling-law.md)
* 🚀 [Release Changelog](../changelog.md)

---

### Decoupling Guidelines for MCP & Storage Subsystems

When refactoring modules under the soft ~500-LOC review trigger (and 1,000-LOC hard CI rail):
- Isolate database connection pooling and query definitions in dedicated repository modules.
- Keep MCP tool definitions separated from underlying pure calculation engines.
- Ensure business logic remains testable in-memory with zero external service dependencies.

Tight single-responsibility boundaries let engineers and autonomous agents modify, debug, and test subsystems independently without risking cascade failures across unrelated planes.
