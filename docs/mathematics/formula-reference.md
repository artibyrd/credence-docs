---
title: Canonical Credence Formula Reference
description: Authoritative catalog of every live Credence scoring, topic entropy, sourcing, node quality, Bayesian consensus, hashing, and token governance formula with Python source citations.
reader_level: domain-expert
since_version: v2.34.3
verified_version: v2.34.3
last_verified: 2026-12-21
last_edited: 2026-12-21
---

# Canonical Credence Formula Reference

This page is the single authoritative dictionary for every mathematical formula enforced in the Credence runtime. Rather than repeating unexplained equations across guides and essays, Credence documentation links directly to the stable anchors below.

Every equation and constant on this page is verified directly against the live Python implementation in `credence/credence/`.

---

## 1. Epistemic Scoring & Calibration

### Raw Suspicion Score {#formula-raw-suspicion}

Measures the uncalibrated linear severity of all verbatim-grounded violations discovered in a single document. Ungrounded findings are excluded from the sum before scoring.

$$S_{\text{raw}} = \sum_{v \in V_{\text{grounded}}} \text{severity}_v \cdot \text{confidence}_v \cdot w_{\text{domain}(v)}$$

| Symbol | Meaning | Live Value / Range |
| :--- | :--- | :--- |
| $V_{\text{grounded}}$ | Grounded violation set (`is_grounded == True`) | Subset of findings |
| $\text{severity}_v$ | Rule severity weight | 1 to 5 |
| $\text{confidence}_v$ | Evaluator confidence for finding | 0.0 to 1.0 |
| $w_{\text{domain}}$ | Domain multiplier | Ethics 1.2, Fallacy 1.0, Deceptive 1.5, Domain 1.2 |

**Source:** `compute_raw_suspicion()` in `credence/pipeline/scoring.py`.

### Calibrated Suspicion Score {#formula-calibrated-suspicion}

Maps linear raw suspicion onto a bounded 0.0–100.0 asymptotic saturation curve so minor issues stay distinguishable while severe manipulation saturates smoothly without overflowing. Legitimate satire is neutralized to 0.0 unless cloaked disinformation is present.

$$S_{\text{cal}} = 100 \cdot \left(1 - e^{-S_{\text{raw}} / k}\right)$$

| Symbol | Meaning | Live Value / Range |
| :--- | :--- | :--- |
| $S_{\text{raw}}$ | Linear raw suspicion score | $\ge 0.0$ |
| $k$ | Exponential saturation constant | 12.0 |
| Verdict bands | Classification thresholds | Clean ≤ 15, Low ≤ 40, Suspicious ≤ 70, Deceptive > 70 |

**Source:** `compute_calibrated_score()` and `classify_verdict()` in `credence/pipeline/scoring.py`.

### Suspicion Density Index {#formula-suspicion-density}

Normalizes violation frequency per 1,000 words so a short headline blurb and a 4,000-word investigation are comparable. A 50-word floor prevents small-sample division spikes.

$$D_{\text{susp}} = \frac{|V|}{\max(50,\; W_{\text{doc}})} \cdot 1000$$

| Symbol | Meaning | Live Value / Range |
| :--- | :--- | :--- |
| $|V|$ | Grounded violation count | Integer $\ge 0$ |
| $W_{\text{doc}}$ | Document word count | Floored at 50 words |

**Source:** `compute_suspicion_density()` in `credence/pipeline/scoring.py`.

### Verbatim Grounding Ratio {#formula-grounding-ratio}

Measures the fraction of cited violations whose quoted substring matches the canonical extracted DOM character-for-character. Local escalation triggers below 0.75, peer cache adoption requires at least 0.85, and forensic publication targets 1.00.

$$G = \frac{C_{\text{grounded}}}{C_{\text{total}}}$$

| Symbol | Meaning | Live Value / Range |
| :--- | :--- | :--- |
| $C_{\text{grounded}}$ | Citations verified verbatim in DOM | Integer $\ge 0$ |
| $C_{\text{total}}$ | Total citations emitted (1.0 when 0) | Integer $\ge 0$ |
| Quality gates | Escalation / adoption / publication | < 0.75 escalate, ≥ 0.85 adopt, 1.00 target |

**Source:** `evaluate_quality_and_should_escalate()` in `credence/pipeline/governor.py` and `compute_peer_grounding_quotient()` in `credence/mesh/topology.py`.

---

## 2. Topic Entropy & Publisher Forensics

### Penalized Topic Entropy {#formula-penalized-entropy}

Detects promotional astroturfing and single-topic feed collapse ("The Pizza Hut Problem") by combining normalized Shannon word entropy with top-3 token concentration and length-invariant vocabulary richness. Feeds with at least 5 articles that fall below 0.30 are flagged for astroturf quarantine.

$$H_{\text{penalized}} = H_{\text{norm}} \cdot (1 - C_{\text{top3}}) \cdot \text{MATTR}_W$$

| Symbol | Meaning | Live Value / Range |
| :--- | :--- | :--- |
| $H_{\text{norm}}$ | Shannon entropy divided by $\log_2(|U|)$ | 0.0 to 1.0 |
| $C_{\text{top3}}$ | Share of all tokens held by top 3 words | 0.0 to 1.0 |
| $\text{MATTR}_W$ | Scaled Moving-Average Type-Token Ratio | 0.0 to 1.0 (window $W = 50$) |
| Quarantine threshold | `ASTROTURF_ENTROPY_THRESHOLD` | Flagged when $H_{\text{penalized}} < 0.30$ |

**Source:** `compute_penalized_topic_entropy()` and `is_astroturf_flagged()` in `credence/pipeline/entropy.py`.

### Scaled Moving-Average Type-Token Ratio (MATTR) {#formula-mattr}

Measures lexical diversity over sliding windows of fixed token length $W$ so longform investigative corpora are never penalized by Heaps' Law decay.

$$\text{MATTR}_W = \min\left(1.0,\; 1.1 \cdot \frac{1}{N - W + 1} \sum_{j=0}^{N - W} \frac{|U_{j:j+W}|}{W}\right)$$

| Symbol | Meaning | Live Value / Range |
| :--- | :--- | :--- |
| $N$ | Total filtered content tokens | Minimum 20 tokens (1.0 below floor) |
| $W$ | Sliding window size (`mattr_window`) | Default 50 tokens |
| $|U_{j:j+W}|$ | Unique tokens inside window $j$ | 1 to $W$ |

**Source:** `_compute_scaled_mattr()` in `credence/pipeline/entropy.py`.

### Domain Credence Index (DCI) {#formula-dci}

Aggregates a publisher's longitudinal reliability onto a 0.0–100.0 credibility scale. Credence uses a full forensic variant incorporating byline transparency alongside a streamlined leaderboard variant.

$$\text{DCI}_{\text{full}} = 100 - \left(0.50 \cdot \bar{S} + 0.30 \cdot \min(50, \bar{D}) + 0.20 \cdot (1 - \bar{R}_{\text{byline}}) \cdot 100\right)$$

$$\text{DCI}_{\text{board}} = 100 - \left(0.60 \cdot \bar{S} + 0.40 \cdot \min(50, \bar{D})\right)$$

| Symbol | Meaning | Live Value / Range |
| :--- | :--- | :--- |
| $\bar{S}$ | Mean calibrated suspicion score | 0.0 to 100.0 |
| $\bar{D}$ | Mean suspicion density (capped at 50.0) | Violations per 1,000 words |
| $\bar{R}_{\text{byline}}$ | Fraction of articles with named human authors | 0.0 to 1.0 |
| Trust bands | Leaderboard tiers | High ≥ 90, Reliable ≥ 80, Monitored ≥ 65, Watchlist ≥ 45 |

**Source:** `compute_domain_dci()` in `credence/pipeline/scoring.py` and `compute_dci_score()` in `credence/subjects/analytics.py`.

### Advertorial Separation Index (ASI) & Sourcing Ratios {#formula-asi}

Quantifies how cleanly a publication separates independent editorial reporting from commercial promotion, anonymous staff handles, blotter pass-throughs, and unrecused governance conflicts.

$$\text{ASI} = \max\left(0,\; 100 - 15 \cdot |V_{\text{commercial}}|\right)$$

| Metric | Definition | Live Value / Range |
| :--- | :--- | :--- |
| `r_byline` | Named human author vs. generic staff/wire handle | 100.0 (named) or 0.0 (anonymous/staff) |
| `r_single` | Single-source blotter reliance (`SPJ-1.1`, `SPJ-1.3`) | 100.0 if flagged, else 0.0 |
| `r_coi` | Unrecused conflict of interest (`SPJ-3.1`, `SPJ-3.2`) | 100.0 if flagged, else 0.0 |
| `asi` | Deductions of 15 pts per commercial/astroturf violation | 0.0 to 100.0 |

**Source:** `compute_sourcing_ratios()` in `credence/pipeline/scoring.py`.

---

## 3. Node Quality, Volunteer Merit & Consensus

### 5-Factor Composite Node Quality {#formula-node-quality}

Scores peer nodes across operational reliability, consensus accuracy, verbatim grounding, taxonomy freshness, and key longevity. Seed-relay eligibility requires $Q_i \ge 0.85$, $U_i \ge 0.80$, $G_i \ge 0.80$, and valid catalog hashes.

$$Q_i = 0.25\,U_i + 0.30\,C_i + 0.25\,G_i + 0.10\,T_i + 0.10\,K_i$$

| Factor | Weight | Live Computation |
| :--- | :--- | :--- |
| $U_i$ (Uptime & latency) | 25% | Heartbeat ratio × (0.7 + 0.3 × latency factor over 1,000 ms) |
| $C_i$ (Concordance) | 30% | $\max(0,\; 1 - \text{avg\_deviation} / 50)$, prior 0.85 |
| $G_i$ (Grounding) | 25% | Grounded citations / total citations, prior 0.90 |
| $T_i$ (Taxonomy) | 10% | 1.0 if catalog hashes valid, else 0.0 |
| $K_i$ (Longevity) | 10% | $\min(1,\; \ln(1 + \text{days}) / \ln(91))$ |

**Source:** `compute_node_quality()` in `credence/mesh/quality.py`.

### Volunteer Worker Quality Score {#formula-worker-quality}

Scores open-mempool volunteer workers in the range 0.10 to 1.00 based on cleared bounties, grounding acceptance rate, key longevity, and automated rejection or divergence penalties.

$$Q_w = \text{clamp}_{[0.10, 1.00]}\left(0.50 + 0.25\,V_w + 0.15\,A_w + 0.10\,L_w - P_{\text{rej}} - P_{\text{div}}\right)$$

| Term | Live Formula | Cap / Bound |
| :--- | :--- | :--- |
| $V_w$ (Volume) | $\min(1.0,\; \text{bounties\_cleared} / 50)$ | Full credit at 50 bounties |
| $A_w$ (Accuracy) | $\text{completed} / (\text{completed} + \text{rejections})$ | 0.0 to 1.0 |
| $L_w$ (Longevity) | $\min(1.0,\; \text{days\_active} / 14)$ | Full credit at 14 days |
| $P_{\text{rej}}$, $P_{\text{div}}$ | $0.15 \times \text{rejections}$ (cap 0.60); $0.20 \times \text{slashes}$ (cap 0.50) | Subtracted from base |

**Source:** `compute_worker_quality_score()` in `credence/server/api/workers.py`.

### Domain-Authority Weighted Median & Effective Weight {#formula-weighted-median}

Aggregates signed peer attestations into a single consensus suspicion score using a weighted median (which resists extreme outlier values far better than a weighted mean). Each peer's subject weight blends 20% general node quality with 80% empirical subject expertise.

$$W_i(\text{subject}) = 0.20\,Q_i + 0.80\,E_i(\text{subject})$$

$$w_{i,\text{eff}} = \max\left(0.01,\; W_i(\text{subject}) \cdot \text{conf}_i \cdot (0.5 + 0.5\,G_i)\right)$$

$$S_{\text{consensus}} = \min\left\{s_k : \sum_{j \le k} w_{j,\text{eff}} \ge \frac{1}{2} \sum_{\text{all } j} w_{j,\text{eff}}\right\}$$

| Symbol | Meaning | Live Value / Range |
| :--- | :--- | :--- |
| $W_i(\text{subject})$ | Subject-blended base authority weight | 0.01 to 1.00 |
| $w_{i,\text{eff}}$ | Effective vote weight in weighted median | Scales by confidence & grounding |
| Outlier trim | Non-authority peers diverging from median | Trimmed when $|s_i - \text{med}| > 25.0$ ($N \ge 3$) |

**Source:** `compute_effective_weight()` in `credence/subjects/expertise.py` and `BayesianConsensusAggregator._compute_median_score()` in `credence/mesh/consensus.py`.

### Empirical Bayes Domain Expertise {#formula-empirical-bayes-expertise}

Computes earned subject authority $E_i(\text{subject})$ strictly from observed performance—never static diplomas—ramped by an Empirical Bayes sample-size factor so newly created Sybil nodes cannot farm high weight from a handful of audits.

$$E_i(\text{subject}) = \text{clamp}_{[0.05, 1.00]}\left(\left(0.40\,C + 0.35\,G + 0.15\,V + 0.10\,L\right) \cdot \min\left(1,\; \sqrt{\frac{n}{20}}\right) \cdot 0.5^{\min(5,\, k_{\text{slash}})}\right)$$

| Term | Weight / Parameter | Meaning |
| :--- | :--- | :--- |
| $C, G, V, L$ | 40% / 35% / 15% / 10% | Concordance, grounding, volume×diversity, longevity |
| Sample-size ramp | `EXPERTISE_MATURITY_EVALS = 20` | $\sqrt{n / 20}$ maturity curve |
| Verified authority | Minimum gate for Galileo privilege | $n \ge 25$ evals, $\ge 5$ domains, $\ge 14$ days, $E_i \ge 0.70$ |

**Source:** `compute_subject_expertise()` in `credence/subjects/expertise.py`.

### Hallucination & Collusion Slashing Decay {#formula-hallucination-slash}

Halves a node's empirical subject expertise on every confirmed hallucinated citation or sustained behavioral pivot (3 consecutive zero-dampening divergence events), capping the exponent at 5 slashes.

$$f_{\text{slash}}(k) = 0.5^{\min(5,\, k)}$$

| Slashes ($k$) | Retained Multiplier | Trigger |
| :--- | :--- | :--- |
| 0 | 1.000 (100%) | Clean verified history |
| 1 | 0.500 (50%) | First hallucination or 3-streak pivot |
| 3 | 0.125 (12.5%) | Repeated ungrounded or collusive submissions |
| 5+ | 0.03125 (3.1%, floored at 0.05) | Maximum exponential decay cap |

**Source:** `compute_subject_expertise()` and `slash_domain_expertise()` in `credence/subjects/expertise.py`.

### Byzantine Fault Tolerance Quorum {#formula-byzantine-quorum}

Defines the maximum number of coordinated malicious or faulty nodes $f$ a federated mesh of $N$ peers can tolerate while preserving honest consensus. Networks with fewer than 4 nodes operate in standalone or emerging peering mode with $f = 0$.

$$N \ge 3f + 1 \iff f_{\max} = \left\lfloor \frac{N - 1}{3} \right\rfloor$$

| Cluster Size ($N$) | Faults Tolerated ($f_{\max}$) | Quorum Mode |
| :--- | :--- | :--- |
| 1 | 0 | Standalone Local Root |
| 2–3 | 0 | Emerging Peered |
| 4–6 | 1 | Federated Byzantine Quorum (67% band agreement) |
| 13 | 4 | Reference Watts-Strogatz Benchmark Cluster |

**Source:** `compute_network_mesh_health()` in `credence/mesh/topology.py`.

### Galileo Rule Anchor & Divergence Acceleration Dampening {#formula-galileo-override}

Prevents a low-expertise swarm scoring Clean ($\le 15.0$) from silencing a verified domain authority who produces verbatim-grounded violations ($G \ge 0.80$). To defeat long-con "sleeper" attacks, Galileo protection linearly collapses to 0.0 if a node's recent score deviations suddenly accelerate relative to its prior history.

$$d_{\text{galileo}}(a) = \begin{cases} 1.0 & a \le 5.0 \\ 1.0 - \dfrac{a - 5.0}{20.0} & 5.0 < a < 25.0 \\ 0.0 & a \ge 25.0 \end{cases}$$

| Condition | Threshold | Effect |
| :--- | :--- | :--- |
| Acceleration $a$ | Recent window avg minus older/baseline avg | Stable specialists keep $d = 1.0$; sudden pivots drop to 0.0 |
| Galileo override | Verified authority + $G \ge 0.80$ + $d > 0.5$ | Overrides Clean ($\le 15.0$) swarm consensus with authority median |
| Pivot escalation | $d \le 0.5$ | Weight squared ($w \cdot d^2$) and outlier immunity revoked |

**Source:** `compute_divergence_acceleration_dampening()` in `credence/subjects/expertise.py` and `BayesianConsensusAggregator.compute_consensus()` in `credence/mesh/consensus.py`.

---

## 4. Mesh Topology, Hashing & Token Economics

### Watts-Strogatz Small-World Gossip Dynamics {#formula-watts-strogatz-clustering}

Models peer connectivity as a small-world graph with ring degree $k$ and shortcut rewiring probability $p$, achieving high local clustering alongside logarithmic network diameter so signed attestations diffuse across the swarm in a handful of hops.

$$L_{\text{path}} \propto \frac{\ln N}{\ln k}, \qquad C(p) \approx \frac{3(k - 2)}{4(k - 1)}(1 - p)^3$$

| Symbol | Meaning | Reference Benchmark Value |
| :--- | :--- | :--- |
| $N$ | Active mesh nodes | 13 nodes in reference gauntlet |
| $k$ | Average peer degree (`target_peer_degree`) | Dynamic via `compute_max_mesh_peers()` |
| $p$ | Shortcut rewiring probability | Small-world regime ($0.05 \le p \le 0.20$) |

**Source:** `docs/mesh-engineering/watts-strogatz-dynamics.md` and `credence/mesh/hardware_guard.py`.

### SimHash-64 Hamming Distance & Similarity {#formula-simhash-hamming}

Detects near-duplicate syndication mirrors and stealth post-publication edits by hashing normalized unigrams and bigrams into a 64-bit fingerprint and counting differing bits via XOR popcount.

$$d_H(h_1, h_2) = \text{popcount}(h_1 \oplus h_2), \qquad \text{Sim}(h_1, h_2) = 1 - \frac{d_H(h_1, h_2)}{64}$$

| Hamming Distance ($d_H$) | Similarity | Interpretation |
| :--- | :--- | :--- |
| 0 | 1.0000 | Identical normalized text |
| 1–3 | 0.9531–0.9844 | Near-duplicate mirror or minor typographical edit |
| > 10 | < 0.8438 | Substantially distinct content |

**Source:** `compute_simhash()`, `simhash_hamming_distance()`, and `simhash_similarity()` in `credence/ingestion/hasher.py`.

### Highest Random Weight (HRW) Rendezvous Affinity {#formula-hrw-affinity}

Partitions RSS/Atom feeds deterministically across peer nodes with zero central coordinator or distributed locks. Every node computes the same top-32-bit SHA-256 weight for each peer and assigns primary auditing duty to the highest-scoring key.

$$W(N_i, f) = \frac{\text{uint32}\left(\text{SHA-256}(N_i \parallel \text{":"} \parallel f)_{[0:8\text{ hex}]}\right)}{2^{32} - 1}, \qquad N^*(f) = \arg\max_{N_i \in P} W(N_i, f)$$

| Property | Formula / Value | Benefit |
| :--- | :--- | :--- |
| Churn disruption | $1 / k$ feeds reassigned on node join/leave | Prevents cluster-wide re-audit storms |
| Coordination locks | 0 | Fully stateless, deterministic assignment |

**Source:** `compute_feed_affinity()` in `credence/feeds/worker.py`.

### Token Headroom & Circuit Breaker {#formula-token-headroom}

Tracks rolling 1-hour and 24-hour token consumption and USD spend against the active cost profile so background daemons never exhaust API quotas or starve interactive developer sessions.

$$\text{Headroom}_{\%} = \text{clamp}_{[0, 100]}\left(100 \cdot \left(1 - \frac{T_{\text{used}}}{T_{\max}}\right)\right)$$

$$\text{Cost}_{\text{USD}} = \frac{T_{\text{prompt}} \cdot P_{\text{in}} + T_{\text{comp}} \cdot P_{\text{out}} + T_{\text{think}} \cdot P_{\text{think}}}{10^6}$$

| State | Live Trigger | Runtime Behavior |
| :--- | :--- | :--- |
| Normal | Headroom ≥ 20% and spend ≤ 80% | Full configured thinking profile |
| Throttled | Hourly or daily headroom < 20%, or spend > 80% | Concurrency throttled |
| Circuit breaker | Usage ≥ limit, spend ≥ budget, or emergency brake | Falls back to offline `QUOTA_PRESERVED` mode |

**Source:** `get_token_headroom_status()` and `compute_call_cost()` in `credence/pipeline/governor.py`.

### BitTorrent Work-Sharing Compute Savings {#formula-bittorrent-savings}

Quantifies the fraction of audit queries satisfied at zero LLM token cost by adopting verified Ed25519 peer attestations from the mesh. In an $N$-node cluster with single-primary HRW assignment, the theoretical upper bound is $1 - 1/N$ (92.3% for a 13-node swarm).

$$\eta_{\text{mesh}} = \frac{A_{\text{adopted}}}{A_{\text{local}} + A_{\text{adopted}}} \cdot 100\%, \qquad \eta_{\text{max}}(N) = \left(1 - \frac{1}{N}\right) \cdot 100\%$$

| Metric | Meaning | Live Reference |
| :--- | :--- | :--- |
| $A_{\text{adopted}}$ | Queries resolved from verified peer cache | Zero LLM tokens consumed |
| $A_{\text{local}}$ | Origin evaluations executed locally | Signed and gossiped to peers |
| 13-node ceiling | $(1 - 1/13) \times 100\%$ | 92.3% theoretical compute reduction |

**Source:** `_compute_mesh_dynamics()` in `credence/mesh/stats.py`.
