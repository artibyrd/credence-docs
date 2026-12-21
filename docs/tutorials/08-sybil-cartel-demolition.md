---
title: 'Tutorial 08: Sybil Cartel Demolition & Cartel Isolation'
description: Launch a multi-node Byzantine cartel attack and watch the Credence consensus engine detect, isolate, and quarantine malicious nodes.
since_version: v1.0.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 8
last_edited: 2026-12-21
---

# Tutorial 08: Sybil Cartel Demolition & Cartel Isolation

In this tutorial, you will simulate an adversarial **Sybil cartel attack** (where one attacker runs multiple colluding fake nodes to distort voting) and see how Credence isolates the cartel using domain-expertise weighting, outlier trimming, and the Galileo Rule.

---

## 1. The Sybil Attack Threat Model ([Byzantine Fault Tolerance](/docs/mathematics/formula-reference#formula-byzantine-quorum))

Suppose an adversary controls 4 colluding nodes (maximum tolerated faults under the [Byzantine Quorum](/docs/mathematics/formula-reference#formula-byzantine-quorum)) inside a 13-node mesh (Nodes 0–12). When a deceptive article appears, the cartel broadcasts matching fake low-suspicion scores (`CLEAN`, 0.0) without verbatim DOM quotes:

- **Honest swarm (Nodes 0–7)**: Evaluates the article and cites verbatim DOM text ([Grounding = 1.00](/docs/mathematics/formula-reference#formula-grounding-ratio)).
- **Domain specialist (Node 8)**: Submits high-expertise grounded violations ([Empirical Expertise](/docs/mathematics/formula-reference#formula-empirical-bayes-expertise) >= 0.70, Grounding = 1.00).
- **Sybil cartel (Nodes 9–12)**: Broadcasts ungrounded fraudulent scores (Grounding = 0.00) attempting to drown out honest peers.
- **Consensus aggregator**: Trims cartel outliers, applies Galileo Rule protection to Node 8, and slashes cartel quality.

---

## 2. Running the Cartel Isolation Test

Execute the Byzantine cartel test suite in the `credence` repository (offline, zero API spend):

```bash
poetry run pytest tests/integration/test_mesh_byzantine_cartel.py -v
```

### What Happens During the Simulation

1. **Cartel injection**: Colluding nodes broadcast ungrounded low scores for a fabricated claim.
2. **Weighted consensus & outlier trimming**: `BayesianConsensusAggregator` computes the [domain-authority-weighted median](/docs/mathematics/formula-reference#formula-weighted-median) (blending 20% general node quality with 80% domain expertise) and trims peers that deviate past the outlier threshold.
3. **Galileo Rule protection**: If a verified authority with grounded citations ([Grounding >= 0.80](/docs/mathematics/formula-reference#formula-grounding-ratio)) flags violations while the swarm median is `CLEAN` (<= 15.0), consensus anchors to the verified evidentiary authorities under [The Galileo Rule](/docs/mathematics/formula-reference#formula-galileo-override) instead of silencing them.
4. **Quality slashing**: Dynamic node ranking demotes and slashes the [5-Factor Node Quality](/docs/mathematics/formula-reference#formula-node-quality) scores of ungrounded or colluding nodes so future votes carry minimal weight.

| Cluster Role | Example Share | Submitted Signal | Consensus Outcome |
| :--- | :---: | :--- | :--- |
| **Honest swarm** | 8 nodes | Grounded audits (Grounding = 1.00) | Forms base weighted median |
| **Domain specialist** | 1 node | High expertise (E_i >= 0.70), grounded quotes | Protected by Galileo Rule |
| **Sybil cartel** | Up to 4 nodes (f) | Colluding ungrounded scores | Outlier-trimmed and demoted |

---

## 3. Inspecting Peer Health & Domain Quarantine

Check peer mesh telemetry and quarantined domains via the CLI:

```bash
credence mesh peers
credence domain quarantine
```

`credence mesh peers` displays whole-mesh connectivity and Byzantine quorum capacity, while `credence domain quarantine` inspects domain-level quarantine status.

---

## 4. Next Steps

- [Tutorial 09: Zero-Trust Feed Sifter Digest](09-zero-trust-feed-sifter-digest.md)
- [Robust Consensus Proofs & Galileo Rule](../mathematics/robust-consensus-proofs.md)
- [The Invariant Bible: Byzantine Cartel Resistance](../invariants.md#inv-byzantine-cartel-resistance)
