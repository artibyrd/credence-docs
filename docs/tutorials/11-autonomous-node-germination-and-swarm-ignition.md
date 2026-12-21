---
title: 'Tutorial 11: Autonomous Node Germination & Swarm Ignition'
description: Bootstrap a self-healing node swarm in under 30 seconds using the automated ignition sequence.
since_version: v1.12.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 11
last_edited: 2026-12-20
---

# Tutorial 11: Autonomous Node Germination & Swarm Ignition

In this tutorial, you will run the automated **node germination** sequence — taking a fresh local workspace from zero state to an initialized Ed25519 identity, SQLite WAL database, and baseline audit burst.

---

## 1. One-Command Onboarding (`just ignite`)

From the `credence` repository root, run the `just ignite` recipe (installs dependencies, runs preflight checks, bootstraps a local admin key, germinates, runs mock E2E tests, and runs `just doctor`):

```bash
just ignite
```

Or invoke germination directly with the CLI (accepts `--burst`, `--no-mesh`, and `--profile` with free, balanced, or ultra):

```bash
# Direct germination with 3 burst items and free profile
credence germinate --burst 3 --profile free

# Offline-safe germination without peer mesh sync
credence germinate --burst 1 --no-mesh --profile free
```

### What Germination Does

1. **Identity generation**: Creates an Ed25519 keypair at `data/node_identity.key` (inspect with `credence identity show`).
2. **State store setup**: Initializes SQLite with write-ahead logging (WAL) at `data/credence.db`.
3. **Optional peer sync**: Seeds from peer lists unless `--no-mesh` is passed.
4. **Initial audit burst**: Evaluates `--burst` starter items to populate local telemetry.

---

## 2. Launching Unified Services

Start the FastAPI REST API and FastMCP server (serving Streamable HTTP on `/mcp` and legacy `/sse`):

```bash
credence serve --transport sse --port 8000
```

To run the full local dual-plane dev stack (backend on port 8000 plus static web UIs on port 8080), use `just dev`.

---

## 3. Verifying Node Health (`credence stats` & `just doctor`)

Print local node and mesh telemetry as JSON:

```bash
credence stats
credence stats --mesh
```

For a multi-plane diagnostic check (agent workspace, Cloud Run, Cloudflare edge, and Terraform), run `just doctor`.

| Subsystem | Verification Command | What It Checks |
| :--- | :--- | :--- |
| **Node identity** | `credence identity show` | Ed25519 public key and keyfile path |
| **Local DB & backups** | `credence db status` | Storage backend and retained snapshots |
| **Mesh telemetry** | `credence stats --mesh` | Active peers and Byzantine quorum |
| **Unit lifecycle gate** | `poetry run pytest tests/unit/lifecycle/test_germinate_lifecycle.py -v` | Blank-DB genesis & restore flows |

---

## 4. Next Steps

- [Tutorial 12: Climbing the Epistemic Tiers](12-climbing-the-epistemic-tiers.md)
- [Google Cloud Run Deployment Guide](../deployment-cloudrun.md)
- [Node Germination Lifecycle Protocol](../protocols/node-germination-lifecycle.md)
