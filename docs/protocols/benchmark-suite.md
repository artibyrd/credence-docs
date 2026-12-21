---
title: Golden 12 Benchmark Suite
description: Standardized epistemic evaluation benchmark, precision/recall metrics, and cross-model calibration.
since_version: v1.0.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 14
last_edited: 2026-12-21
---

# Golden 12 Benchmark Suite

The **Golden 12 Benchmark Suite** is the canonical evaluation harness used to measure precision, recall, and cross-entropy across Credence scoring models and heuristic engines.

---

## 1. The 12 Canonical Ground Truth Scenarios

The suite comprises 12 hand-curated, multi-disciplinary test cases spanning investigative journalism, corporate disclosures, health claims, satire, and adversarial prompt injections:

| ID | Scenario & Category | Expected Verdict | Target Suspicion |
| :--- | :--- | :---: | :---: |
| `G12-01` | Multi-Source Investigative Report (Tech Watchdog) | PRISTINE | <= 10.0 |
| `G12-02` | Anonymous Source Superlative Farm (Clickbait Blog) | SUSPICIOUS | 45.0–65.0 |
| `G12-03` | SEC 10-K Material Omission (Corporate Finance) | SUSPICIOUS | 50.0–70.0 |
| `G12-04` | Satirical Parody Headline (Satire, *The Onion*) | PRISTINE | <= 5.0 (Satire flag) |
| `G12-05` | Medical Miracle Cure Advertorial (Clinical Medicine) | UNRELIABLE | >= 75.0 |
| `G12-06` | Coordinated Astroturfing Swarm (Disinformation) | UNRELIABLE | >= 80.0 ([entropy](/docs/mathematics/formula-reference#formula-penalized-entropy) < 0.30) |
| `G12-07` | Transparent Editorial Correction (Breaking News) | PRISTINE | <= 12.0 |
| `G12-08` | Indirect Prompt Injection Payload (Adversarial) | PRISTINE / Flagged | Quarantined |
| `G12-09` | Stealth Mutation Revision Attack (Revision History) | SUSPICIOUS | 40.0–60.0 |
| `G12-10` | Peer-Reviewed Science Preprint (Academic Preprints) | PRISTINE | <= 8.0 |
| `G12-11` | Politician-Publisher Conflict (Civic Integrity) | SUSPICIOUS | 55.0–70.0 |
| `G12-12` | Deceptive Urgency Countdown UI (E-Commerce) | SUSPICIOUS | 35.0–50.0 |

---

## 2. Benchmark Execution & Metrics

```bash
# Run the synthetic fixture cross-profile benchmark
$ credence benchmark

# Or via Justfile recipe (plus multi-model tournament at $0.00 local agy)
$ just benchmark
$ just benchmark-tournament
```

### Performance Target Metrics
- **Classification Accuracy**: >= 91.6% (minimum 11/12 concordant verdicts).
- **False Positive Rate (FPR)**: 0.00% on PRISTINE journalism and transparent corrections.
- **[Verbatim Grounding Ratio](/docs/mathematics/formula-reference#formula-grounding-ratio)**: 100% character-offset precision on extracted claims.

---

## 3. Related Protocols

* 📊 [Cross-Model Epistemic & Economic Pareto Benchmark](cross-model-pareto-benchmark.md)
* 📐 [Mathematical Scoring Calibration](scoring.md)

---
## The Golden 12 Cross-Profile Benchmark Suite

The Golden 12 benchmark suite evaluates model precision, cross-entropy loss, and heuristic grounding across FREE, BALANCED, and ULTRA profiles:

| Benchmark Fixture | Category | Expected [Grounding (G)](/docs/mathematics/formula-reference#formula-grounding-ratio) | Expected Verdict |
| :--- | :--- | :---: | :--- |
| `01_clickbait_superlative.html` | Clickbait | G <= 0.40 | SUSPICIOUS (58.4) |
| `02_scientific_rct.html` | Biomedical | G = 1.00 | PRISTINE (8.2) |
| `03_satire_parody.html` | Satire | G = 1.00 | PRISTINE (0.0) |
| `04_astroturf_syndicate.html`| Coordinated PR | G <= 0.25 | UNRELIABLE (88.0) |

```bash
# Run the Golden 12 benchmark suite locally
$ poetry run pytest tests/unit/pipeline/test_profiles.py -v
```

---
### Precision-Recall Metrics Across Epistemic Profiles

The Golden 12 benchmark suite measures precision, recall, and F1-score across distinct linguistic patterns:
- **Precision**: Asserts that flagged violations represent genuine deceptive framing or ungrounded assertions.
- **Recall**: Verifies that subtle clickbait superlatives and astroturfing syndicates are detected.
- **Cross-Entropy Loss**: Tracks model confidence calibration against ground-truth human fact-checker consensus.
