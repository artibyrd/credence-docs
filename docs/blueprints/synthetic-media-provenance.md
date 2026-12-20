---
title: Synthetic AI Content & Media Provenance Blueprint
description: Shannon topic entropy collapse, C2PA cryptographic provenance, top-token concentration, and AI content farm detection.
since_version: v1.11.0
verified_version: v2.33.1
last_verified: 2026-12-20
sidebar:
  order: 4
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

### 2.1 Canonical Penalized MATTR Topic Entropy ($H_{\text{penalized}}$)
Implemented in `credence/pipeline/entropy.py`, Credence tokenizes stop-word-filtered alphabetic content tokens (length `3–15`), computes normalized Shannon entropy $H_{\text{norm}} = -\frac{1}{\log_2 V} \sum_{i=1}^{V} p_i \log_2(p_i)$ (`0.0` if $V \le 1$), and multiplies by $(1.0 - C_{\text{top3}})$ and a scaled length-invariant Moving-Average Type-Token Ratio ($\text{MATTR}_{W}$ over a sliding window of $W = 50$ content tokens):

$$H_{\text{penalized}} = \min\!\left(1.0,\; \max\!\left(0.0,\; H_{\text{norm}} \times (1.0 - C_{\text{top3}}) \times \min(1.0,\; \text{MATTR}_{W=50} \times 1.1)\right)\right)$$

Short-corpus edge cases in `entropy.py`:
- When total content tokens $N < 20$ (`_MATTR_MIN_TOKENS = 20`), $\text{MATTR}_{W}$ returns `1.0` and $H_{\text{penalized}}$ returns the neutral fallback `0.5` (`default_below_min_tokens = 0.5`).
- When $20 \le N < 50$ (`total < window_size`), $\text{MATTR}_{W}$ uses scaled global TTR $\min(1.0,\; (V / N) \times 1.1)$.
- **Authentic Editorial Newsrooms**: $H_{\text{penalized}} \ge 0.75$ (rich lexical variation, e.g., `0.871–0.891` across real newsrooms in `v2.27.0` replay).
- **Synthetic Content Farms / Bot Swarms**: $H_{\text{penalized}} < 0.30$ (`ASTROTURF_ENTROPY_THRESHOLD = 0.30`, with `min_articles = 5` in `is_astroturf_flagged`).

### 2.2 Top-3 Token Concentration ($C_{\text{top3}}$)
Measures the proportion of total content tokens occupied by the top 3 most frequent non-stopword tokens:

$$C_{\text{top3}} = \frac{\sum_{j=1}^{3} f_{\text{top}_j}}{\sum_{k=1}^{V} f_k}$$

High $C_{\text{top3}}$ directly attenuates $H_{\text{penalized}}$ via $(1.0 - C_{\text{top3}})$. When $H_{\text{penalized}} < 0.30$ across at least `5` articles (`min_articles = 5`), `is_astroturf_flagged` triggers an autonomous **Astroturfing Quarantine Alert**.

---

## 3. SimHash-64 Mirror Network Detection

To detect syndicate networks republishing identical AI-generated slop across multiple throwaway domains, Credence calculates a 64-bit SimHash fingerprint for every article:

$$h(\text{doc}) = \sum_{w \in \text{tokens}} \text{sign}(v_w) \cdot \text{hash}_i(w)$$

If the bitwise Hamming distance $d_H(h_A, h_B) \le 3$ between articles on distinct domains, both domains are linked in the **Syndicate Mirror DAG** (`credence.report/#mirrors`).

---

## 4. Operator CLI & Audit Commands

```bash
# Measure topic entropy and astroturfing risk for a domain
$ credence domain entropy spam-news-daily.com

# Inspect SimHash bitwise differential against known content farms
$ credence evaluate diff https://site-a.com/article https://site-b.com/article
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
# Verify provenance metadata on digital asset
$ credence verify assets/sample-media.jpg --json
```

---
## Provenance Verification via C2PA Manifests

Validating C2PA metadata allows the epistemic engine to verify the chain of custody for digital images and video recordings.

---
## Formal Subsystem Specification & Verification Matrix

The technical architecture for **Synthetic Media Provenance** operates according to strict operational parameters and deterministic boundaries:

| Specification Parameter | Nominal Baseline | Peak / Adversarial Threshold | Enforcement Mechanism |
| :--- | :--- | :--- | :--- |
| **Evaluation Latency** | `< 15ms` (Cached Attestation) | `< 2.5s` (Cold-Start Flash Reasoning) | Scale-to-Zero Container Optimization |
| **Grounding Precision ($G$)** | $1.00$ (Character-Exact Match) | $0.90$ (Probationary Boundary) | Verbatim DOM Substring Verification |
| **Token Headroom Safety** | $\ge 30\%$ Reserved Headroom | $15\%$ (Emergency Throttle Ceiling) | `QUOTA_PRESERVED` Circuit Breaker |
| **Consensus Quorum** | $N \ge 13$ Nodes ($f=4$) | $3f+1$ Byzantine Cartel Resilience | Weighted Bayesian Consensus Medians |

```python
# Programmatic verification of subsystem integrity
from credence.pipeline.scoring import evaluate_grounding_exactness

is_grounded = evaluate_grounding_exactness(
    source_dom=normalized_html,
    extracted_quotes=evidence_cards
)
assert is_grounded is True
```

---
## Diagnostic Verification & Invariant Enforcement

To ensure continuous compliance with system invariants, **Synthetic Media Provenance** is verified using shift-left integration test gates in the continuous integration pipeline:

```bash
# Execute focused test gate for this subsystem
$ poetry run pytest tests/integration/test_epistemic_adversaries.py -v
```

| Verification Layer | Target Invariant | Execution Frequency | Verification Criterion |
| :--- | :--- | :--- | :--- |
| **Hermetic Isolation** | [`inv-hermetic-unit-tests`](/docs/invariants#inv-hermetic-unit-tests) | Pre-commit (<35s) | Zero network I/O & in-memory SQLite state |
| **Attestation Custody**| [`inv-canonical-json-ed25519`](/docs/invariants#inv-canonical-json-ed25519) | On every evaluation | RFC 8785 canonical bytes & Ed25519 signature |
| **Grounding Precision**| [`inv-verbatim-grounding`](/docs/invariants#inv-verbatim-grounding) | Continuous | Character-for-character DOM quote exactness ($G=1.00$) |
| **Interface Parity** | [`inv-4way-parity-symmetric-web`](/docs/invariants#inv-multi-interface-parity)| Release gate | Synchronous CLI, FastMCP, TUI, and Web UI parity |

By structuring verification across these four invariant gates, the Credence ecosystem guarantees total mathematical transparency, financial predictability, and complete architectural sovereignty across all operational environments.
