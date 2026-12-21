---
title: 'Tutorial 06: Running a 13-Node Watts-Strogatz Chaos Simulation'
description: Simulate a 13-node peer mesh in memory, inject Byzantine Sybil cartels, and verify the Galileo Rule override.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 6
last_edited: 2026-12-20
---

# Tutorial 06: Running a 13-Node Watts-Strogatz Chaos Simulation

In this tutorial, you will run an in-memory **Watts-Strogatz small-world mesh** simulation and test how Credence defends consensus against a **Byzantine Sybil cartel** (colluding fake or malicious nodes trying to outvote honest peers).

---

## 1. The Watts-Strogatz Topology ($N=13, k=4, \beta=0.20$)

A Watts-Strogatz graph blends local clustering with random shortcut links, letting gossip spread across all nodes in $O(\log N)$ hops. With $N=13$ nodes, the Byzantine fault-tolerance threshold is $f = \lfloor(N-1)/3\rfloor = 4$ colluding nodes.

![Figure 1.1: 13-node Watts-Strogatz peer mesh clustering and Byzantine Sybil cartel defense](assets/illustrations/mesh-network.svg)

| Parameter | Value | Architectural Impact |
| :--- | :---: | :--- |
| **Total nodes ($N$)** | 13 | Complete small-world cluster for $3f+1$ testing |
| **Mean degree ($k$)** | 4 | Each node targets 4 persistent peer links |
| **Rewiring probability ($\beta$)** | 0.20 | Balances local clusters with global shortcuts |

---

## 2. Running the Gossip & Memory-Bound Suite

Execute the automated multi-hop gossip simulation from the `credence` repository:

```bash
poetry run pytest tests/integration/test_mesh_cluster_gossip.py -v
```

This runs 3-node propagation, 7-node multi-hop epidemic gossip, and hardware memory-bound guards offline with zero API calls.

---

## 3. Injecting a Byzantine Cartel Attack

In a 13-node mesh (Nodes 0–12), 4 colluding nodes can broadcast fraudulent low-suspicion scores for a deceptive article. Run the Byzantine cartel and Galileo Rule test suite:

```bash
poetry run pytest tests/integration/test_mesh_byzantine_cartel.py -v
```

| Cluster Group | Nodes | Behavior Under Test | Outcome |
| :--- | :--- | :--- | :--- |
| **Honest swarm** | 0–8 | Relays grounded audits ($G=1.00$) | Anchors weighted median |
| **Domain specialist** | 12 | High expertise ($E_i \ge 0.70$), grounded quotes | Triggers Galileo Rule protection |
| **Colluding cartel** | 9–11 (up to $f=4$) | Broadcasts ungrounded fraudulent scores | Outlier-trimmed; quality slashed |

### How the Galileo Rule Protects Minority Evidence

When the weighted consensus median falls in the `CLEAN` band ($\le 15.0$) but at least one verified authority with grounded citations ($G \ge 0.80$) flags violations, Credence does not discard that authority as an outlier. Instead, `BayesianConsensusAggregator` anchors `consensus_score` to the median of the verified evidentiary authorities and sets `galileo_override=true` (unless divergence-acceleration dampening indicates the peer suddenly pivoted).

---

## 4. Next Steps

- [Tutorial 07: Air-Gapped Sneakernet Bundles](07-air-gapped-and-adhoc-mesh.md)
- [Tutorial 08: Sybil Cartel Demolition](08-sybil-cartel-demolition.md)
- [Mathematical Proof of Byzantine Fault Tolerance](../mathematics/robust-consensus-proofs.md)
