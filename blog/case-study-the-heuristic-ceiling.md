---
title: 'Case Study: The Heuristic Ceiling and the Limits of Deterministic Fact-Checking'
description: Why five generations of deterministic regex heuristics hit an epistemic plateau at F1=0.450 (and F1=0.1091 on raw text without byline fixtures), and how dual-tier gating with Gemini 4 solves it.
since_version: v2.19.0
verified_version: v2.33.1
last_verified: 2026-12-20
sidebar:
  order: 4
---

# Case Study: The Heuristic Ceiling and the Limits of Deterministic Fact-Checking

> [!NOTE]
> ### 🔬 Internal Empirical Calibration Benchmark (Synthetic LLM-Labeled Corpus)
> This study documents an **internal empirical benchmark experiment** conducted across Credence's **synthetic, LLM-labeled `N=104` (~27-word, mean `27.1`, fictitious-domain) calibration corpus** (`calibration_corpus_v1.json`). It measures the mathematical limits of deterministic heuristics across five generational tuning cycles ($C_0 \to C_5$), verified live in continuous integration via `-k "case_study_heuristic_ceiling"`. It is an internal algorithmic evaluation rather than an external customer study.

When engineering high-throughput, low-cost verification pipelines, the instinct of every software engineer is simple: *push deterministic code as far as humanly possible before paying for probabilistic AI models.*

After all, regex keyword matching and DOM structural selectors execute in sub-millisecond latencies (<1,000µs) at strictly **$0.00 token cost**. If we can write rules to catch deceptive formatting, why can't we just keep writing rules until we fact-check the entire web for free?

To find the exact boundary where deterministic code fails, Credence subjected its heuristic engine to a 5-generation iterative tuning gauntlet across the **synthetic, LLM-labeled `N=104` calibration corpus** (`calibration_corpus_v1.json`).

The results revealed an unyielding epistemic barrier: **The Heuristic Ceiling**. Past generational cycle $C_3$, deterministic rules hit an asymptotic plateau at **F1 = 0.450** (with `1.000` precision and `0.290` recall when structured byline metadata is supplied—and only **F1 = 0.1091** / `0.0577` recall on raw text without synthetic byline fixtures in `data/benchmarks/tournament_v2_26_results.json`), unable to increase recall without introducing false-positive accusations against honest journalists.

Here is the empirical breakdown of the 5-cycle experiment, the overfitting proof in Cycle 6, and the architectural handover contract that resolves it.

---

## 1. The 5-Cycle Generational Tuning Gauntlet (`calibration_corpus_v1.json`, `N=104`)

We evaluated 104 synthetic, LLM-labeled (~27-word, mean `27.1`, fictitious-domain) calibration items (`42` clean, `62` non-clean across 8 journalistic archetypes, with structured byline metadata supplied in `tests/integration/test_case_study_heuristic_ceiling.py`):

| Cycle | Engineering Focus & Rules Added | Latency (µs) | Precision | Recall | F1 Score | Epistemic Assessment |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **C0** | **Baseline UI Patterns**: `DP-1.1`, `DP-2.3` | <1,000µs | 0.000 | 0.000 | 0.000 | Completely misses editorial journalism |
| **C1** | **Commercial Lead-Gen**: `DEC-1.4`, `AST-1.1`, `SPJ-3.3` | <1,000µs | 0.000 | 0.000 | 0.000 | Catches phone/sales funnels only |
| **C2** | **Police Blotters**: `SPJ-1.1`, `SPJ-1.3` | <1,000µs | 1.000 | 0.048 | 0.092 | Detects single-source blotter syndication (`TP=3`) |
| **C3** | **Byline Masking**: `SPJ-4.1`, `SPJ-3.2` | <1,000µs | **1.000** | **0.290** | **0.450** | Catches generic staff handles & advocacy (`TP=18`) |
| **C4** | **Clickbait Lexical**: `SPJ-1.2`, `SPJ-1.4` | <1,000µs | 1.000 | 0.290 | 0.450 | **Asymptotic Plateau** (&Delta;F1 = 0.000) |
| **C5** | **Safe Harbor Satire**: `SPJ-1.6` overrides | <1,000µs | 1.000 | 0.290 | 0.450 | **Ceiling Reached** (&Delta;F1 → 0, `0` false positives) |

> [!NOTE]
> **Raw Text vs. Structured Byline Fixture (`0.1091` vs. `0.4500`)**:
> In `test_case_study_heuristic_ceiling.py`, `evaluate_cycle` pairs each synthetic blurb with a clean vs. generic-staff byline fixture, allowing `SPJ-4.1` byline masking rules to lift recall from `0.0484` ($C_2$) to `0.2903` ($C_3$–$C_5$, `F1 = 0.4500`). When `offline-heuristic` runs directly on raw text without synthetic byline injection in the live `v2.26.0` tournament (`data/benchmarks/tournament_v2_26_results.json`), its recall drops even further to **`0.0577`** (**`F1 = 0.1091`**, `RuleMicroF1 = 0.0741`, `Precision = 1.0000`, `0.15ms` P50)—reinforcing the same ceiling even more starkly.

---

## 2. Metric Field Guide: Understanding the Epistemic Ceiling

To understand why the heuristic engine hits a hard wall, we must look at what Precision and Recall mean in forensic journalism:

1. **Precision (`1.000` = Zero False Accusations)**:
   - When the heuristic engine flags an article as suspicious, how often is it correct?
   - Across cycles $C_2$ through $C_5$ (and in `tournament_v2_26_results.json`), Precision is a perfect **1.000**: not a single clean synthetic news story was falsely flagged (`FP = 0/42`). In trust networks, this is non-negotiable—falsely labeling legitimate reporting as deceptive destroys reader confidence.
2. **Recall (`0.290` with byline fixtures / `0.058` raw text)**:
   - Out of all deceptive, conflicted, or advertorial articles in the synthetic calibration corpus, deterministic code catches at most **29.0% (`18/62`)** with structured byline cues—and only **5.8%** on raw text alone.
   - Institutional PR pass-throughs (`INSTITUTIONAL_PR_PASS_THROUGH`) register **0%** heuristic detection because they use polished, grammatically clean prose with no regex giveaways.
3. **F1 Score (`0.450` Ceiling)**:
   - The harmonic mean of Precision and Recall. Because Recall cannot pass `0.290` without compromising Precision, deterministic F1 plateaus at `0.450`.

---

## 3. The Overfitting Trap: What Happened in Cycle 6?

Could we force heuristic recall higher by expanding our regex dictionary with broader attribution catchalls (`"according to"`, `"officials say"`, `"investigation"`, `"report published"`)?

`test_overfitting_regression_proof` executes this exact experimental **Cycle 6 ($C_6$)** live against the `N=104` synthetic corpus:

| Metric | Cycle 5 (Calibrated Baseline) | Cycle 6 (Forced Keyword Recall) | Net Impact |
| :--- | :---: | :---: | :--- |
| **True Positives / False Positives** | `TP = 18`, `FP = 0` | `TP = 26`, `FP = 3` | +8 catches, +3 false accusations |
| **Recall** | 29.0% (`0.2903`) | 41.9% (`0.4194`) | +12.9% recall gain |
| **Precision** | **100.0%** (`1.0000`) | **89.7%** (`0.8966`) | 🔻 **-10.3% precision drop** |
| **False Positive Rate (Clean News)** | **0.0%** (`0/42`) | **7.1%** (`3/42`) | ⚠️ **Clean reporting falsely flagged** |

**Why did this happen?** Because deterministic code is syntactically sensitive but semantically blind. A regex rule cannot distinguish between an unsourced smear and legitimate investigative attribution (*"according to public court records"* or *"an investigation revealed"*). Forcing deterministic rules to approximate semantic judgment immediately breaches Credence's zero-false-positive standard on clean reporting.

---

## 4. The Tier 0 → Tier 1 Handover Contract

The mathematical reality of the Heuristic Ceiling proves that deterministic code and AI reasoning models must not compete; they must operate in a strictly ordered **handover contract**:

1. **Tier 0: Deterministic AST Pre-Filter (`0.15ms` P50, `$0.00` Cost)**:
   - Evaluates incoming articles in sub-millisecond memory (`0.15ms` single-article P50, `0.31ms` P95 in `tournament_v2_26_results.json`).
   - Catches obvious structural violations (missing/generic bylines, lead-gen phone traps, single-source police blotters) at `1.0000` precision and `confidence_score <= 0.25`.
   - Provides a guaranteed `$0.00` fallback (`OFFLINE` profile) when API keys are absent or daily spend caps pause background loops.
2. **Tier 1: Calibrated Fast Reasoning (`gemini-4-hydrogen` / `BALANCED` Profile)**:
   - Dispatches calibrated `thinkingLevel` reasoning (`gemini-4-hydrogen`, `$0.1357 / 1k` commercial API equivalent in `v2.26.0`, `$0.00` via Antigravity harness; `971.8ms` batch-amortized P50) to perform deep semantic claim extraction, conflict-of-interest detection, and Poe's Law satire neutralization with **`1.0000` Precision**, **`0.7000` synthetic Detection F1**, and **`1.0000` Verbatim Grounding ($G=1.0000$)** (see [The Pareto Frontier of Truth](/blog/the-pareto-frontier-of-truth) and [Dual-Tier FinOps](/blog/case-study-dual-tier-finops)).
   - For self-hosted local volunteer workers (`$0.00` API spend), reasoning-distilled **`ollama/deepseek-r1:14b`** (`v2.32.0` Colab GPU sweep) provides the strongest open-weights discrimination on real full-length articles (`InMaricopaMean = 57.72` vs. `ControlsMean = 34.23`, Spearman $\rho = 0.5552$), whereas non-reasoning local models over-flag clean investigative controls (`6/6` `FP > LOW`).

---

## 5. Circling Back: What Are the Limits of Deterministic Fact-Checking?

Why does the heuristic ceiling exist?

Because **truth is semantic, not syntactic**.

A deterministic rule can verify the *presence* of an author byline, but it cannot evaluate whether that author has an undisclosed municipal conflict of interest. It can detect a phone number in an advertorial, but it cannot detect a subtly laundered institutional PR pass-through.

Deterministic code is not a judge; it is a **traffic cop**. Accepting the `F1 = 0.450` (and `0.1091` raw-text) Heuristic Ceiling is the engineering prerequisite for pairing sub-millisecond `$0.00` structural pre-screening with calibrated `thinkingLevel` LLM reasoning.

---

## Diagnostic Verification & Invariant Enforcement

To guarantee continuous compliance with system invariants, **The Heuristic Ceiling** is validated using automated shift-left integration test gates:

```bash
# Execute focused test gate for heuristic ceiling boundaries (live C0-C5 + C6 overfit proof)
$ poetry run pytest tests/ -k "case_study_heuristic_ceiling" -v
```

| Verification Layer | Target Invariant | Execution Frequency | Verification Criterion |
| :--- | :--- | :--- | :--- |
| **Hermetic Isolation** | [`inv-hermetic-unit-tests`](/docs/invariants#inv-hermetic-unit-tests) | Pre-commit (<35s) | Zero network I/O & in-memory execution |
| **Heuristic Plateau** | [`inv-cart-before-horse`](/docs/invariants#inv-cart-before-horse) | Integration gate | Asymptotic plateau &Delta;F1 < 0.05 across C3 → C5 |
| **Throughput Ceiling** | [`inv-zero-build-standards`](/docs/invariants#inv-zero-build-standards) | Pre-commit | Sub-millisecond latency per document (<1,000µs) |
| **Grounding Precision** | [`inv-verbatim-grounding`](/docs/invariants#inv-verbatim-grounding) | Continuous | Verbatim DOM quote exactness ($G=1.00$) |
| **Plot Fidelity** | [`inv-narrative-plot-fidelity`](/docs/invariants#inv-narrative-plot-fidelity) | Pre-commit | Bespoke conclusions answering title thesis |
