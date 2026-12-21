---
title: 'Feature Walkthrough: P2P Mesh Gossip & Bayesian Consensus'
description: End-to-end multi-interface walkthrough for node identity generation,
  Watts-Strogatz peering, and Bayesian consensus aggregation.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 3
last_edited: 2026-12-20
---

# Feature Walkthrough: P2P Mesh Gossip & Bayesian Consensus

Learn how Credence nodes create cryptographic identities, exchange signed receipts across Watts-Strogatz small-world meshes, and compute Byzantine-resistant consensus using domain-authority-weighted medians.

> [!NOTE]
> Selecting a tab below saves your interface preference across walkthroughs in this portal.

---

## 1. Generating Node Identity & Ed25519 Keys

Establish a sovereign cryptographic identity for signing and verifying audit receipts.

:::tabs
=== CLI Keygen
```bash
# Generate or inspect the default node keypair
credence identity generate
credence identity show

# Or generate a standalone keypair at a custom path
credence key generate --key-file data/custom_node.key
```

=== Python SDK
```python
from credence.identity import load_or_create_node_identity

identity = load_or_create_node_identity()
print(f"Node Public Key: {identity.public_key_hex}")
```

=== Air-Gapped Ceremony
```bash
# Generate an offline Ed25519 keypair with restricted file permissions
credence key generate --key-file ./offline-node.key
credence key show --key-file ./offline-node.key
```

=== Textual TUI Workstation
1. Launch `credence tui`.
2. Press `7` to switch to the **Node Identity** tab.
3. Review your node's local Ed25519 public key (hex) and keyfile path.

![Credence Node Identity](../../assets/tui/10-node-identity.svg)
:::

---

## 2. Querying Bayesian Multi-Node Consensus

Aggregate evaluations across peer nodes using a domain-authority-weighted median protected by the Galileo Rule.

:::tabs
=== CLI
```bash
# Retrieve cached local audit receipt by SHA-256 hash or URL
credence report "8f4e2b8c9d1a3e5f7b2c4d6e8a0b1c3d5e7f9a1b3c5d7e9f1a3b5c7d9e1f3a5b" --format json

# Inspect live mesh quorum capacity and merit rankings
credence merit --mesh
credence stats --mesh
```

=== FastMCP 2.0 (Claude / Cursor)
```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "credence_get_consensus",
    "arguments": {
      "content_sha256": "8f4e2b8c9d1a3e5f7b2c4d6e8a0b1c3d5e7f9a1b3c5d7e9f1a3b5c7d9e1f3a5b",
      "subject_id": "journalism.investigative"
    }
  }
}
```

=== Python SDK
```python
from credence.mesh.consensus import BayesianConsensusAggregator

aggregator = BayesianConsensusAggregator()
verdict = aggregator.compute_consensus(
    attestations=signed_reports,
    subject_id="journalism.investigative",
    subject_expertise_map=exp_map,
)
print(f"Consensus Score: {verdict.consensus_score}")
print(f"Participating Peers: {verdict.node_count}")
print(f"Galileo Override: {verdict.galileo_override}")
```

=== Textual TUI Workstation
1. In `credence tui`, press `1` to open the **Inspector**.
2. Select any recent audit to inspect grounded violations and consensus metadata.
3. Press `v` to switch between view lenses.

![Credence TUI Inspector](../../assets/tui/01-inspector-rich.svg)
:::

---

## 3. Live Mesh Monitoring & Gossip Visualizer

Inspect mesh topology and real-time gossip propagation.

:::tabs
=== Textual TUI Workstation
1. Launch `credence tui`.
2. Press `9` (or `m`) to open the **Mesh** tab, or `4` for **Feeds**.
3. Review live peer telemetry and zero-token adoptions.

![Credence TUI Feeds Stream](../../assets/tui/07-feeds-stream.svg)

=== Interactive Web Visualizer
1. Open the [Interactive 13-Node Mesh Simulator](../playground.md#1-13-node-watts-strogatz-mesh-gossip-simulator) in your browser.
2. Click **Broadcast Attestation from Node 1** to observe epidemic gossip diffusion.
3. Click **Simulate Barbell Network Split** to test netsplit recovery.

=== CLI Health
```bash
# Inspect mesh peer connectivity and health
credence mesh peers
credence mesh health
```
:::

---

## 4. Consensus Properties & Mathematical Invariants

| Consensus Property | Formula / Mechanic | Invariant Reference |
| :--- | :--- | :--- |
| **Composite weight ($W_i$)** | $W_i = 0.20 Q_i + 0.80 E_{i,\text{domain}}$ | [Empirical Expertise](../invariants.md#inv-empirical-expertise) |
| **Galileo protection** | $G \ge 0.80$ & verified authority anchors `CLEAN` median | [The Galileo Rule](../invariants.md#inv-galileo-rule) |
| **Sybil resistance** | Diverse domains & $3f+1$ cartel defense | [Byzantine Cartel Resistance](../invariants.md#inv-byzantine-cartel-resistance) |
| **Slashing penalty** | Expertise scaled by $0.5^{\min(5, \text{slashes})}$ | [Verbatim Grounding](../invariants.md#inv-verbatim-grounding) |

> [!IMPORTANT]
> Verified domain authorities submitting grounded citations ($G \ge 0.80$) cannot be silenced as outliers by low-expertise swarms scoring in the `CLEAN` band ($\le 15.0$), unless divergence acceleration indicates a sudden pivot.
