---
title: SimHash-64 & Mirror Network Detection
description: Mathematical formulation of 64-bit SimHash, Hamming distances, and detecting
  coordinated propaganda syndication rings.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
last_edited: 2026-12-20
---

# SimHash-64 & Mirror Network Detection

Coordinated disinformation networks frequently clone articles across dozens of disposable domain names (`news-daily1.test`, `breaking-wire2.test`), modifying only minor ad tags, comment counters, or timestamps to evade exact SHA-256 matching.

Credence uses **64-bit SimHash with Hamming Distance comparison** to detect near-duplicate content mirrors in $O(1)$ time.

---

## 1. 64-Bit SimHash Shingle Formulation

Given NFKC-normalized, lowercased word tokens $W = (w_1, w_2, \dots, w_n)$, `compute_simhash` (`credence/ingestion/hasher.py`) constructs a combined unigram and adjacent-bigram feature multiset:

$$T = \{w_1, \dots, w_n\} \cup \{w_i\text{\_}w_{i+1} \mid 1 \le i \le n - 1\}$$

1. Initialize a 64-dimensional signed accumulator vector $V = [0, 0, \dots, 0] \in \mathbb{Z}^{64}$.
2. For each feature $t \in T$, compute its 64-bit hash $h(t) \in \{0, 1\}^{64}$ and update each bit coordinate $j \in \{0, \dots, 63\}$ via signed Rademacher projection $s_j(t) = 2 h(t)_j - 1 \in \{-1, +1\}$:

$$V_j = \sum_{t \in T} (2 h(t)_j - 1)$$

3. Project the accumulator signs onto the 64-bit fingerprint $F \in \{0, 1\}^{64}$ (serialized as `0x<16-char-hex>`):

$$F_j = \mathbb{I}(V_j > 0)$$

---

## 2. Hamming Distance Metric ($D_H$) & Composite Token Drift

The structural distance between two 64-bit fingerprints $F_A$ and $F_B$ is the bitwise XOR population count (`simhash_hamming_distance`):

$$D_H(F_A, F_B) = \sum_{j=0}^{63} (F_{A, j} ⊕ F_{B, j}), \quad S_{\text{SimHash}}(F_A, F_B) = 1 - \frac{D_H(F_A, F_B)}{64}$$

For temporal revision auditing (`compute_token_drift`), Credence combines shingle-order SimHash similarity with set-level Jaccard vocabulary overlap $J(W_A, W_B) = \frac{|W_A \cap W_B|}{|W_A \cup W_B|}$:

$$\Delta_{\text{drift}}(A, B) = 1 - \left(0.5 \cdot S_{\text{SimHash}}(F_A, F_B) + 0.5 \cdot J(W_A, W_B)\right)$$

### Hamming Distance Classification Thresholds

| Hamming Distance ($D_H$) | Content Relationship | Credence Engine Action |
| :--- | :--- | :--- |
| **$D_H = 0$ bits** | Identical Normalized Prose | Exact SHA-256 / SimHash cache hit ($0$ LLM tokens) |
| **$1 \le D_H \le 3$ bits** | Near-Duplicate Mirror / Typo Edit | Link to parent audit; flag mirror syndication cluster |
| **$4 \le D_H \le 10$ bits** | Syndicated Wire Edit / Revision | Compute line/token diff (`compute_text_diff`) & re-audit delta |
| **$D_H > 10$ bits** | Substantially Distinct Document | Execute independent multi-agent evaluation pipeline |

---

## 3. Detecting Coordinated Syndication & Astroturf Rings

When near-duplicate fingerprints ($D_H \le 3$) propagate across $\ge 5$ distinct FQDNs within a 24-hour window—or when a feed cohort's penalized topic entropy collapses below the astroturfing boundary ($H_{\text{penalized}} < 0.30$ across $\ge 5$ articles in `credence/pipeline/entropy.py`)—Credence flags the cluster as a coordinated syndication ring. Collapsing mirrored domain counts prevents disposable domain farms from manufacturing artificial cross-domain consensus entropy.

---

## 4. Academic Foundations & Literature

### Seminal Papers in Locality-Sensitive Hashing
* **SimHash Algorithm**: [Moses S. Charikar (2002) - Similarity Estimation Techniques from Rounding Algorithms (*ACM STOC*)](https://doi.org/10.1145/509907.509965)
* **Web-Scale Near-Duplicate Detection**: [Manku, Jain, & Das Sarma (2007) - Detecting Near-Duplicates for Web Crawling (*ACM WWW*)](https://doi.org/10.1145/1242572.1242592)
* **Hamming Distance Foundations**: [Richard W. Hamming (1950) - Error Detecting and Error Correcting Codes (*Bell System Technical Journal*)](https://doi.org/10.1002/j.1538-7305.1950.tb00463.x)

### Related Tools & Guides in Credence
* [Interactive Playground: SimHash-64 Bitwise Distance Matrix](../playground.md)
* [Zero-Trust Feed Sifting Walkthrough](../walkthroughs/02-zero-trust-feed-sifting.md)
* [Adversarial Threat Matrix & Sybil Defense](../protocols/adversarial-defense.md)
* [Tutorial 08: Sybil Cartel Demolition & Mirror Busting](../tutorials/08-sybil-cartel-demolition.md)
