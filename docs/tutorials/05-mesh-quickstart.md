---
title: 'Tutorial 05: Bootstrapping a 3-Node Local P2P Mesh in 5 Minutes'
description: Boot three independent local nodes on separate ports, peer them via WebSockets, and watch attestation gossip in action.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 5
last_edited: 2026-12-20
---

# Tutorial 05: Bootstrapping a Local P2P Mesh in 5 Minutes

In this tutorial, you will initialize a local Credence node, run a real multi-node **attestation gossip** (peer-to-peer sharing of signed audit receipts) simulation, and inspect how peer nodes avoid duplicate LLM token spend.

---

## 1. Initialize a Single Local Node

Start by running node germination to mint your Ed25519 identity keypair and initialize the local SQLite database (with write-ahead logging, or WAL, for safe concurrent reads and writes):

```bash
# Initialize identity, DB, and evaluate 1 burst item offline-safe
credence germinate --burst 1 --no-mesh --profile free
```

Valid flags on `credence germinate` are `--burst`, `--no-mesh`, and `--profile` (free, balanced, or ultra). Inspect your local node's identity and mesh stats with:

```bash
credence identity show
credence stats --mesh
```

---

## 2. Run Multi-Node Attestation Gossip Locally

When one node audits an article, it signs the receipt with its Ed25519 key and gossips it to connected peers. Peers verify the signature locally and adopt the result with zero LLM tokens consumed.

Run the automated 3-node and 7-node gossip propagation test suite in `credence/`:

```bash
poetry run pytest tests/integration/test_mesh_cluster_gossip.py -v
```

| Role in Test | Behavior | Compute Spend |
| :--- | :--- | :--- |
| **Origin node** | Audits target article (for example with Gemini 4 Hydrogen) | 1 full audit |
| **Peer nodes** | Verify Ed25519 signature over WebSocket gossip | 0 LLM tokens |

To spin up a persistent multi-container mesh cluster with Docker Compose, use:

```bash
just mesh-up 13
just mesh-status
just mesh-logs
```

When finished, clean up containers and volumes with `just mesh-down`.

> [!NOTE]
> `credence mesh start --port 8765 --peer ws://127.0.0.1:8766 --node-id node-2` defines the CLI interface for WebSocket peering, though the current CLI dispatcher prints a startup banner rather than spawning a standalone gossip daemon. Use `just mesh-up` or `test_mesh_cluster_gossip.py` for live multi-node gossip today.

---

## 3. Check an Article Once and Reuse the Receipt

Audit an article on your node and then retrieve the cached signed receipt by URL or SHA-256 hash without paying for another LLM pass:

```bash
credence audit "https://example.com/news-story" --profile balanced
credence report "https://example.com/news-story" --format json
```

---

## 4. Next Steps

- [Tutorial 06: 13-Node Chaos Lab & Byzantine Cartel Defense](06-thirteen-node-chaos-lab.md)
- [Local Mesh Evaluator Blueprint](../blueprints/local-mesh-evaluator.md)
- [Mathematics of Robust Consensus & Galileo Rule Proof](../mathematics/robust-consensus-proofs.md)
