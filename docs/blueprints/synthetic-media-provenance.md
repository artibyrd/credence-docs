---
title: Synthetic AI Content & Media Provenance Blueprint
description: Shannon topic entropy collapse, C2PA cryptographic provenance, top-token concentration, and AI content farm detection.
since_version: v1.11.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 4
last_edited: 2026-12-21
---

# Synthetic AI Content & Media Provenance Blueprint

This blueprint specifies the forensic architecture used by Credence to detect automated AI content farms, measure lexical topic entropy collapse, and verify C2PA cryptographic provenance on digital media.

---

## 1. Automated Content Farm Detection Architecture

Synthetic AI content farms generate thousands of low-effort, keyword-stuffed articles per day to capture programmatic ad revenue. Credence detects these operations using three distinct mathematical and linguistic forensic layers:

Incoming Document Stream
Layer 1: Lexical Shannon Topic Entropy (H_topic)
- Measures vocabulary distribution & n-gram spread
(Flagged if H < 0.30)
Layer 2: Top-3 Token Concentration Penalty (C_top3)
- Penalizes repetitive programmatic phrasing
(Flagged if C > 0.40)
Layer 3: SimHash-64 Cluster Hamming Distance (d_H)
- Detects coordinated narrative syndicate cloning
(Flagged if d_H <= 3)
Automated Astroturfing Quarantine & Score Penalty

---

## 2. Mathematical Detection Formulation

### 2.1 Canonical [Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy)
Implemented in `credence/pipeline/entropy.py`, Credence tokenizes stop-word-filtered alphabetic content tokens (length 3–15), computes normalized Shannon entropy (0.0 if unique token count <= 1), and multiplies by the complement of top-3 token concentration and the scaled [Moving-Average Type-Token Ratio (MATTR)](/docs/mathematics/formula-reference#formula-mattr) over a 50-token sliding window:

$$H_{\text{penalized}} = \min\!\left(1.0,\; \max\!\left(0.0,\; H_{\text{norm}} \times (1.0 - C_{\text{top3}}) \times \min(1.0,\; \text{MATTR}_{W=50} \times 1.1)\right)\right)$$

Short-corpus edge cases in `entropy.py`:
- When total content tokens N < 20 (`_MATTR_MIN_TOKENS = 20`), MATTR returns 1.0 and penalized entropy returns the neutral fallback 0.5 (`default_below_min_tokens = 0.5`).
- When 20 <= N < 50 (below `window_size`), MATTR uses scaled global type-token ratio.
- **Authentic Editorial Newsrooms**: [Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy) >= 0.75 (rich lexical variation, e.g., 0.871–0.891 across real newsrooms in v2.27.0 replay).
- **Synthetic Content Farms / Bot Swarms**: [Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy) < 0.30 (`ASTROTURF_ENTROPY_THRESHOLD = 0.30`, with `min_articles = 5` in `is_astroturf_flagged`).

### 2.2 Top-3 Token Concentration
Measures the proportion of total content tokens occupied by the top 3 most frequent non-stopword tokens:

$$C_{\text{top3}} = \frac{\sum_{j=1}^{3} f_{\text{top}_j}}{\sum_{k=1}^{V} f_k}$$

High top-3 concentration directly attenuates [Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy). When entropy stays below 0.30 across at least 5 articles (`min_articles = 5`), `is_astroturf_flagged` triggers an autonomous **Astroturfing Quarantine Alert**.

---

## 3. SimHash-64 Mirror Network Detection

To detect syndicate networks republishing identical AI-generated slop across multiple throwaway domains, Credence calculates a 64-bit [SimHash-64 fingerprint](/docs/mathematics/formula-reference#formula-simhash-hamming) for every article:

$$h(\text{doc}) = \sum_{w \in \text{tokens}} \text{sign}(v_w) \cdot \text{hash}_i(w)$$

If the bitwise [Hamming distance](/docs/mathematics/formula-reference#formula-simhash-hamming) is at most 3 between articles on distinct domains, both domains are linked in the **Syndicate Mirror DAG** (`credence.report/#mirrors`).

---

## 4. Operator CLI & Audit Commands

```bash
# Measure topic entropy and astroturfing risk for a domain
$ credence domain entropy spam-news-daily.com

# Inspect stored revision history and drift for a URL
$ credence history https://site-a.com/article --lens forensic
```

---

## 5. Related Articles & Blueprints

* 📰 [Architectural Blueprint: Unmasking Astroturfing Swarms with Topic Entropy](../../blog/case-study-astroturfing-entropy.md)
* 🍕 [The Pizza Hut Problem Essay](../../blog/the-pizza-hut-problem.md)
* 🎮 [Zero-Trust Dynamic Feed Simulator Playground](../playground.md)

---
## Synthetic Media Provenance & Deepfake Detection

As generative video, voice cloning, and synthetic imagery proliferate, verifying digital content requires cryptographic provenance validation:

| Provenance Dimension | Cryptographic Check | Expected Verification Output | Integrity Classification |
| :--- | :--- | :--- | :--- |
| **C2PA Manifest** | Embedded XMP metadata signature | Valid certificate authority chain | Authentic Media Provenance |
| **Temporal Consistency** | Video frame-by-frame SimHash | Stable variance across timestamps | Genuine Live Recording |
| **Audio Watermarking** | High-frequency spectral analysis | Synthetically generated noise profile | Flagged as AI Voice Clone |

```bash
# Verify cryptographic Ed25519 signature on a signed audit JSON receipt
$ credence verify ./audit-receipt.json

# Run adversarial epistemic test suite
$ poetry run pytest tests/integration/test_epistemic_adversaries.py -v
```

> [!NOTE]
> `credence verify` validates Ed25519-signed audit JSON receipts. Binary media C2PA manifest parsing in the table above represents the architectural design model.
