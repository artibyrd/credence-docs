---
title: 'The Galileo Rule: Why Grounded Truth Must Always Defeat Consensus Swarms'
description: How a single specialist with verbatim DOM citations overrides a 100-node Sybil cartel in Bayesian consensus.
since_version: v1.12.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 22
last_edited: 2026-12-21
---

# The Galileo Rule: Why Grounded Truth Must Always Defeat Consensus Swarms

In 1632, Galileo Galilei published his *Dialogue Concerning the Two Chief World Systems*, demonstrating that the Earth revolved around the Sun.

At the time, the overwhelming consensus of religious authorities, academic faculties, and civil institutions insisted upon a geocentric universe. If truth were determined purely by a democratic vote or average consensus across all active observers, Galileo would have been overwhelmingly outvoted. Yet Galileo was right, and the entire consensus was wrong—because Galileo possessed empirical, verifiable observations.

In decentralized trust systems, this historical reality creates a profound mathematical challenge: **How do you prevent a swarm of low-quality or colluding nodes from voting down authentic truth?**

Credence answers this question with **The Galileo Rule ([`inv-verbatim-grounding`](/docs/invariants#inv-verbatim-grounding))**.

---

## The Vulnerability of Pure Democratic Consensus

In naive Byzantine Fault Tolerant networks, nodes compute the median or mean score across all peer votes:

$$\bar{S}_{\text{naive}} = \frac{1}{N} \sum_{i=1}^{N} S_i$$

If an adversary deploys a Sybil swarm of 10 colluding nodes that broadcast `0.0 (PRISTINE)` for a fraudulent corporate earnings report, while 2 honest specialist nodes report `85.0 (FRAUD)`, the naive consensus median calculates:

$$\text{Median}(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 85, 85) = 0.0\text{ (CLEAN)}$$

The truth is completely suppressed by brute numerical force.

---

## The Mathematical Formulation of The Galileo Rule

To prevent consensus suppression, Credence enforces an asymmetric evidentiary override:

$$\text{Final Verdict} = \max\left(\bar{S}_{\text{consensus}}, S_k \times G_k\right)$$

Where:
- **Consensus median** is the [Domain-Authority Weighted Median](/docs/mathematics/formula-reference#formula-weighted-median) across all peers.
- **Specialist score** is the suspicion score evaluated by a verified domain specialist ([Empirical Bayes Domain Expertise](/docs/mathematics/formula-reference#formula-empirical-bayes-expertise) ≥ 0.70 in live `credence/mesh/consensus.py`).
- **Specialist grounding** (0.0 to 1.0) is the node's [Verbatim Grounding Ratio](/docs/mathematics/formula-reference#formula-grounding-ratio).

| Swarm Consensus Voter | Voter Expertise & Grounding | Submitted Score | Galileo Rule Resolution |
| :--- | :--- | :--- | :--- |
| **10 Generalist Nodes** | Generalist profile, 0 citations (grounding 0.00) | 0.0 (Complacent Pass) | Majority vote ungrounded |
| **1 Specialist Node** | Domain specialist, verbatim DOM quotes (1.00) | 88.0 (Definitive Violation) | **Galileo Rule Overrides Majority** |
| **Final Consensus Score** | Grounded evidence prevails over ungrounded consensus | **88.0 (PRISTINE Grounding)** | Prevents democratic hallucination |

---

## Why Verbatim Grounding ([1.00 Ratio](/docs/mathematics/formula-reference#formula-grounding-ratio)) Is Essential

The [Galileo Rule](/docs/mathematics/formula-reference#formula-galileo-override) cannot be abused by rogue actors because the override is gated strictly by **character-for-character DOM grounding**:
- If a rogue node submits an ungrounded high suspicion score (grounding ratio 0.0), the override evaluates to 88.0 × 0.0 = 0.0, neutralizing the attack.
- Only when the node extracts exact, unalterable DOM evidence verifying an egregious violation does its lone vote carry the authority to overturn the swarm.

Truth is not a popularity contest. By codifying The Galileo Rule into our mathematical consensus, Credence ensures that evidence always triumphs over noise.

---
## Live Consensus Enforcement (Outlier Immunity & Dampening)

In production (`credence/mesh/consensus.py`), the Galileo Rule is implemented as verified-authority outlier immunity over the domain-authority weighted median rather than a raw `max()` override:

- A node qualifies as a verified authority when it clears history gates (25+ evaluations, 5+ domains, 14+ days active) and meets `domain_exp >= 0.70`.
- When that authority submits grounded violations (`grounded_ratio >= 0.80`), the outlier filter shields its score from majority trimming unless divergence-acceleration dampening drops below 0.50 (guarding against a sudden pivot or compromised key).

| Consensus Scenario | Swarm Node Composition | Raw Majority Score | Galileo Rule Outcome |
| :--- | :--- | :--- | :--- |
| **Coordinated Smear** | 10 Cartel Nodes (95.0, G 0.0), 1 Expert (12.0, G 1.00) | 95.0 (Fake Violation) | Expert retained; ungrounded smear fails override |
| **Complex Science Claim**| 8 Generalist Nodes (50.0, G 0.3), 1 Specialist (88.0, G 1.00) | 50.0 (Ambiguous Pass) | Verified grounded specialist shields evidence |
