---
title: Scoring Calibration & Mathematical Rubrics
description: Mathematical formulation of the Epistemic Suspicion Score, non-linear saturation curve, and classification rubrics.
since_version: v1.0.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 4
last_edited: 2026-12-21
---

# Scoring Calibration & Mathematical Rubrics

Credence evaluates digital prose using a mathematically rigorous, continuous **Epistemic Suspicion Score ($S \in [0.0, 100.0]$)** rather than binary true/false classifications.

---

## 1. Mathematical Formulation (`credence/pipeline/scoring.py`)

The calibrated Epistemic Suspicion Score $S \in [0.0, 100.0]$ is computed deterministically from verbatim-grounded violation findings:

1. **Raw Grounded Violation Score ($V_{\text{raw}}$)**:
   Every candidate finding $v_i$ is first verified by `validate_all_violations` (`credence/pipeline/subagents.py`); ungrounded findings (`is_grounded = False`) are discarded before scoring ($G_{\text{emitted}} = 1.00$). Across $M$ grounded findings:

$$V_{\text{raw}} = \sum_{i=1}^{M} s_i \cdot c_i \cdot w_d(v_i)$$

   Where $s_i \in \{1, 2, 3, 4, 5\}$ is rule severity, $c_i \in [0.0, 1.0]$ is confidence, and $w_d(v_i)$ is the domain weight multiplier (Deceptive Pattern: $1.5$, Journalistic Ethics: $1.2$, Domain Specific: $1.2$, Logical Fallacy: $1.0$).

2. **Exponential Diminishing-Returns Saturation Curve (`compute_calibrated_score`)**:
   To prevent minor infractions from linearly overflowing 100 while ensuring severe deceptive clusters rapidly elevate suspicion, $V_{\text{raw}}$ maps through an asymptotic exponential curve with saturation constant $\tau = 12.0$:

$$S = 100 \times \left(1 - \exp\left(-\frac{V_{\text{raw}}}{\tau}\right)\right), \quad \tau = 12.0$$

   When overt satire is detected (`is_satire = True`) without grounded deceptive-pattern or cloaked `SPJ-1.6` violations, $S$ is neutralized to $0.0$.

3. **Suspicion Density Index (`compute_suspicion_density`)**:
   Normalized violation rate per 1,000 words with a 50-word denominator floor to prevent short-blurb distortion:

$$D_{\text{suspicion}} = \frac{M}{\max(50, W_{\text{words}})} \times 1000$$

---

## 2. Canonical Verdict Classification Bands (`classify_verdict`)

| Score Range / Trigger | Classification | Override Rule | Epistemic Interpretation |
| :--- | :--- | :--- | :--- |
| **$0.0 - 15.0$** | **`CLEAN`** | Default band | Transparent sourcing and zero substantive deceptive patterns |
| **$15.1 - 40.0$** | **`LOW_SUSPICION`** | Default band | Minor framing caveats, single-source reliance, or mild rhetoric |
| **$40.1 - 70.0$** | **`SUSPICIOUS`** | Default band | Substantive ethical omissions, logical fallacies, or commercial blur |
| **$70.1 - 100.0$** | **`DECEPTIVE`** | Default band | Severe dark patterns, fabricated claims, or coordinated manipulation |
| **$S = 0.0$ (Parody)** | **`SATIRE_PARODY`** | `is_satire` & no cloaking | Disclosed comedy/parody; heuristic hyperbole neutralized |
| **Cloaked `SPJ-1.6`** | **`CLOAKED_DISINFORMATION`** | Grounded `SPJ-1.6` override | Defamatory factual allegations masquerading behind a satire alibi |

*(Note: Documentation self-auditing receipts minted by `credence audit-docs` use separate doc-integrity labels: Pristine at $0.0$, Notable Flags at $\le 50.0$, and Suspicious above $50.0$.)*

---

## 3. Multi-Stage Evaluation Pipeline

| Pipeline Stage | Engine / Active Model | Latency & Cost | Epistemic Role |
| :--- | :--- | :--- | :--- |
| **1. DOM Heuristics** | `heuristic_evaluate_content` (`v1.1.0`) | <5 ms · 0 tokens | Deterministic dark-pattern & structural cues (confidence <= 0.25 offline) |
| **2. Primary Swarm** | `gemini-4-hydrogen` (`minimal`/`low`/`medium`) | ~1.0 s · 3–6 rules/cluster | Granular cluster-specialist auditing with `<untrusted_source_text>` isolation |
| **3. Escalation Gate** | `gemini-4-neon` (`BALANCED`) / `gemini-4-carbon` (`ULTRA`) | Triggered on $12 \le S \le 18$ or $G < 0.75$ | Resolves boundary ambiguity and low-confidence cluster passes |
| **4. Receipt Signing** | `validate_all_violations` + RFC 8785 Ed25519 | <1 ms · 0 tokens | Filters ungrounded quotes ($G=1.00$), checks consistency ($\pm 15.0$), and signs |

---

## 4. Longitudinal Sourcing Forensics & Publisher Ratios

Beyond single-article suspicion scores, `compute_sourcing_ratios` and `compute_domain_dci` (`credence/pipeline/scoring.py`) quantify structural publisher hygiene:

1. **Byline Transparency Index ($R_{\text{byline}}$)**:

$$R_{\text{byline}} = \frac{N_{\text{named\_authors}}}{N_{\text{total\_articles}}}$$

   Scores $100.0$ at the article level for named human journalists and $0.0$ for generic handles ("Staff", "Admin", "News Desk", "Press Release").

2. **Single-Source Blotter Ratio ($R_{\text{single}}$)**:

$$R_{\text{single}} = \frac{N_{\text{single\_source}}}{N_{\text{total\_articles}}}$$

   Flags reliance on uncorroborated police blotter or press-release pass-throughs (`SPJ-1.1`, `SPJ-1.3`, or police-blotter heuristics).

3. **Conflict of Interest Exposure ($R_{\text{COI}}$)**:

$$R_{\text{COI}} = \frac{N_{\text{unrecused\_conflicts}}}{N_{\text{civic\_articles}}}$$

   Tracks unrecused commercial, advertiser, or municipal governance conflicts (`SPJ-3.1`, `SPJ-3.2`).

4. **Advertorial Separation Index ($ASI$)**:

$$ASI = \max\left(0.0, \min\left(100.0, 100.0 - 15.0 \times N_{\text{advertorial\_violations}}\right)\right)$$

   Penalizes disguised native advertising and promotional masking (`DEC-1.1..1.4`, `SPJ-3.3`, `SPJ-4.1`, and `AST-1.1..1.2`).

5. **Composite Domain Credence Index ($DCI$)**:

$$\text{DCI} = \max\left(0.0, \min\left(100.0, 100.0 - \left[0.50 \cdot S_{\text{recency}} + 0.30 \cdot \min(50.0, \bar{D}_{\text{suspicion}}) + 0.20 \cdot (1.0 - \bar{R}_{\text{byline}}) \cdot 100\right]\right)\right)$$

---

## 5. Deterministic Taxonomy Root Hashing & Staleness

Every signed `AuditReport` binds its verdict to the exact active rule schemas via `get_composite_catalog_hash()`:

$$H_{\text{taxonomy}} = \text{SHA-256}\left(\text{CanonicalJSON}(\{\text{catalog\_id}_i : \text{catalog\_sha256}_i\}_{i=1}^{K})\right)$$

An archived audit is flagged `is_taxonomy_stale = True` whenever $H_{\text{taxonomy, audit}} \neq H_{\text{taxonomy, active}}$, prompting targeted re-evaluation via `just audit-stale`.

---

## 6. Interactive Calibration Tools

* [Canonical Credence Formula Reference](/docs/mathematics/formula-reference#formula-raw-suspicion)
* [Interactive Saturation Curve Plotter](../playground.md)
* [Robust Consensus Proofs & Mathematical Foundations](../mathematics/robust-consensus-proofs.md)
* [The Invariant Bible: Epistemic Scoring & Verbatim Grounding](../invariants.md#inv-verbatim-grounding)
