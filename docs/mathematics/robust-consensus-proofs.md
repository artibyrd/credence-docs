---
title: The Mathematics of Robust Consensus
description: Mathematical proofs of the Domain Authority Weighted Median, Byzantine
  3f+1 tolerance, and the Galileo Rule.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
last_edited: 2026-12-20
---

# The Mathematics of Robust Consensus

Decentralized consensus over qualitative or factual evaluations cannot rely on simple majority voting or arithmetic means. A cartel of shallow or dishonest nodes could easily manipulate averages.

### Consensus Mechanism Comparison

| Mechanism | Sybil Cartel Resistance | Vulnerability to Outliers | Factual Discovery Protection |
| :--- | :--- | :--- | :--- |
| **Arithmetic Mean** | ❌ Fails (1 node shifts score by $100/N$) | Extremely High | ❌ Outliers skew truth |
| **Unweighted Median** | ⚠️ Moderate ($>50\%$ cheap node puppet attack) | Low | ❌ Ignores solitary whistleblowers |
| **Credence Weighted Median + Galileo** | ✅ **Resilient ($3f+1$ Domain Entropy)** | **Zero (Trimmed)** | ✅ **100% Protected (Asymmetric Grounding)** |

---

## 1. The Domain Authority Composite Weight ($W_i$)

Let node $i$ have 5-factor node quality $Q_i \in [0, 1]$ (`credence/mesh/quality.py`) and empirical subject expertise $E_{i, \text{domain}} \in [0.05, 1.0]$ (`credence/subjects/expertise.py`).

The base domain authority weight $B_i$ assigned to node $i$ in a subject namespace is:

$$B_i = 0.20 Q_i + 0.80 E_{i, \text{domain}}$$

Where:
- $Q_i = 0.25 U_i + 0.30 C_i + 0.25 G_i + 0.10 T_i + 0.10 K_i$
- $E_{i, \text{domain}} = \left(0.40 C_{\text{domain}} + 0.35 G_{\text{domain}} + 0.15 V_{\text{domain}} + 0.10 L_{\text{domain}}\right) \cdot \min\left(1, \sqrt{\frac{n_i}{20}}\right) \cdot 0.5^{\min(5, s_i)}$

Here $n_i$ is node $i$'s evaluation count in the subject (Empirical Bayes sample-size maturity ramp over 20 evaluations) and $s_i$ is its cumulative hallucination/collusion slashing count. For a specific attestation with confidence $c_i \in [0, 1]$ and verbatim grounding ratio $g_i \in [0, 1]$, the effective consensus weight is:

$$W_i = \max\left(0.01, B_i \cdot c_i \cdot (0.5 + 0.5 g_i)\right)$$

---

## 2. Domain Authority Weighted Median Algorithm

Given $N$ independent node evaluations with scores $S_1, S_2, \dots, S_N$ and corresponding weights $W_1, W_2, \dots, W_N$:

1. Sort all evaluations such that $S_{(1)} \le S_{(2)} \le \dots \le S_{(N)}$.
2. Calculate total cumulative weight: $W_{\text{total}} = \sum_{i=1}^N W_i$.
3. Compute the initial **Weighted Median** $S_{(k)}$, trim non-Galileo outliers with $|S_i - S_{(k)}| > 25.0$ (for $N \ge 3$), and recompute $S_{\text{consensus}}$ over active peers where:

$$\sum_{j=1}^{k-1} W_{(j)} < \frac{W_{\text{total}}}{2} \quad \text{and} \quad \sum_{j=1}^k W_{(j)} \ge \frac{W_{\text{total}}}{2}$$

### Weighted-Median Breakdown vs. Byzantine Quorum ($N \ge 3f + 1$)
In an arithmetic mean, a single compromised node submitting $S = 100.0$ shifts the score by $\frac{100}{N}$. The weighted median achieves the optimal 50% statistical breakdown point over authority mass: an adversary must control strictly more than **50% of active weighted domain authority** to shift $S_{\text{consensus}}$.

At the network quorum layer, Credence pairs this estimator with the asynchronous Byzantine fault bound $N \ge 3f + 1$ ($f = \lfloor(N - 1)/3\rfloor$, requiring $\ge 66\%$ active band agreement for `is_byzantine_resilient = True`). Up to $f = 4$ colluding nodes in a 13-node cluster can neither forge quorum finality nor shift the trimmed median.

---

## 3. Mathematical Proof of The Galileo Rule (The Invariant Bible)

> **Theorem (Asymmetric Grounded Evidence)**:
> Let node $e$ be a verified domain authority ($n_e \ge 25$ evaluations across $\ge 5$ distinct FQDNs over $\ge 14$ active days, with $E_{e, \text{domain}} \ge 0.70$ or subject $W_e \ge 0.50$, and divergence dampening $D_e > 0.50$) submitting grounded violations ($|V_e| > 0$, $G_e \ge 0.80$, $S_e > 15.0$). Node $e$'s finding cannot be trimmed as an outlier or suppressed into the `CLEAN` band ($\le 15.0$) by a swarm of $M$ ungrounded nodes reporting $S_m \le 15.0$.

### Proof
1. Any evaluation reporting $S_m = 0$ with $|V_{\text{grounded}}| = 0$ asserts absence of detected findings, which is **absence of evidence**, not disproof of a specific DOM substring violation.
2. Node $e$ supplies a non-empty violation set $V_e$ whose quoted excerpts are deterministically verified as substrings of the normalized source snapshot ($G_e = 1.00$ on local emission; $G_e \ge 0.80$ admission gate).
3. During outlier filtering (`BayesianConsensusAggregator._filter_outliers`), verified authorities satisfying $G_e \ge 0.80$ and $D_e > 0.50$ are granted outlier immunity (`is_outlier = False`) even when $|S_e - S_{\text{median}}| > 25.0$.
4. If the swarm-wide weighted median still falls in the `CLEAN` band ($S_{\text{consensus}} \le 15.0$), the Galileo Rule anchor elevates $S_{\text{consensus}}$ to the weighted median of the verified evidentiary subset $\mathcal{A}_{\text{evid}}$:

$$S_{\text{final}} = \text{WeightedMedian}_{e \in \mathcal{A}_{\text{evid}}}(S_e, W_e) > 15.0$$

5. Verified factual discovery is preserved against uninformed majorities (`galileo_override = True`). ∎

### 3.1 Anti-Weaponization: Rolling-Window Concordance & Divergence Acceleration Dampening

An adversary who farms high lifetime concordance over hundreds of benign evaluations—or gradually drifts away from consensus via slow-drip manipulation—must not be able to weaponize the Galileo floor indefinitely. Credence bounds Galileo authority with three dynamic controls:

1. **Rolling-Window Concordance Floor**: Effective concordance is capped at the minimum of lifetime concordance and the trailing 20-evaluation window:

$$C_{\text{effective}} = \min(C_{\text{lifetime}}, C_{\text{recent, 20}})$$

2. **Divergence Acceleration Dampening ($D_e \in [0, 1]$)**: Comparing recent consensus deviations against the node's prior half-window and pre-window baseline detects both sudden bait-and-switch spikes and sustained slow-drip drift (mapping acceleration $\le 5.0 \to 1.0$ linearly down to $\ge 25.0 \to 0.0$). The Galileo concordance floor scales with $D_e$:

$$C_{\text{floor}} = 0.70 \times G_e \times D_e$$

   Furthermore, consensus authority weight scales linearly by $D_e$ for $D_e > 0.50$ and quadratically by $D_e^2$ once $D_e \le 0.50$, withdrawing outlier immunity (`galileo_escalation = True`).
3. **Automated Slashing**: After 3 consecutive zero-dampening windows (`consecutive_zero_dampening >= 3`), `record_domain_evaluation` automatically invokes `slash_domain_expertise` (multiplying expertise by $0.5$), isolating compromised veteran nodes while preserving legitimate one-off whistleblower discoveries.

---

## 4. Academic Foundations & Mathematical Literature

### Seminal Papers in Distributed Consensus & Robust Statistics
* **Byzantine Fault Tolerance**: [Lamport, Shostak, & Pease (1982) - The Byzantine Generals Problem (*ACM TOPLAS*)](https://doi.org/10.1145/357172.357176)
* **Robust Medians & High-Breakdown Estimation**: [Peter J. Rousseeuw (1984) - Least Median of Squares Regression (*JASA*)](https://doi.org/10.1080/01621459.1984.10478078)
* **Sybil Cartel Defense**: [John R. Douceur (2002) - The Sybil Attack (*IPTPS*)](https://doi.org/10.1007/3-540-45748-8_24)
* **Non-Parametric Ranked Estimation**: [Wilcoxon, F. (1945) - Individual Comparisons by Ranking Methods (*Biometrics*)](https://doi.org/10.2307/3001968)

### Related Theory & Empirical Case Studies in Credence
* [Interactive Playground: The Galileo Rule Simulator](../playground.md)
* [Tutorial 08: Sybil Cartel Demolition & Weighted Medians](../tutorials/08-sybil-cartel-demolition.md)
* [Essay: The Galileo Rule & Asymmetric Evidence](../../blog/the-galileo-rule.md)
* [Case Study: Conflict of Pun-terest & Monopoly Forensics](../../blog/conflict-of-pun-terest.md)
* [The Invariant Bible: Grounding Slashing & The Galileo Rule](../invariants.md#inv-galileo-rule)
