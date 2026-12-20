---
title: Cross-Model Epistemic & Economic Pareto Benchmark
description: Live-measured cost, latency, thinkingLevel, and dual-track accuracy comparisons across Gemini 4, Claude 5.5, Colab GPU open-weights Ollama models, and local deterministic heuristics.
since_version: v1.12.0
verified_version: v2.33.1
last_verified: 2026-12-20
sidebar:
  order: 15
---

# Cross-Model Epistemic & Economic Pareto Benchmark

This specification publishes live-measured benchmark data comparing proprietary frontier models (`v2.26.0` Antigravity CLI sweep), locally hosted open-weights volunteer-worker models (`v2.32.0` Colab GPU Ollama sweep), and deterministic heuristics across **Detection F1**, **Rule Micro-F1**, **verbatim grounding ($G$)**, **real-DOM control false-positive rate**, **latency methodology**, and **commercial API equivalent cost**.

> [!NOTE]
> **Artifact Provenance**:
> - **Live Frontier Sweep (`v2.26.0`)**: `credence/data/benchmarks/tournament_v2_26_results.json` (`run_mode: "live_empirical"`, `corpus_label: "synthetic_llm_labeled_calibration_corpus"`, `N=104`, `$0.00` actual Antigravity spend).
> - **Live Open-Weights Sweep (`v2.32.0`)**: `credence/data/benchmarks/tournament_v2_32_open_weights.json` (`run_mode: "live_empirical"`, Colab `NVIDIA L4` & `NVIDIA A100-SXM4-40GB` running Ollama `0.40.25`, Track A synthetic `N=104` at `batch_size=1` + `batch_size=4` probe, Track B real archived DOM cohort `N=12`).
> - **Retracted `v2.19.0` Fixture**: `credence/data/benchmarks/model_garden_tournament_results.json` is explicitly tagged `"run_mode": "illustrative_projection"` (a deterministic unit-test fixture never executed against live LLM APIs) and is excluded from all empirical tables below.

---

## 1. Live Frontier Matrix (`v2.26.0`, Synthetic LLM-Labeled Corpus `N=104`)

Evaluated on `calibration_corpus_v1.json` (a **synthetic, LLM-labeled `N=104`, ~27-word [mean `27.1`] fictitious-domain calibration corpus**). Batched Antigravity models report `amortized_batch_ms` (`batch_latency_p50_ms ÷ batch_size`), whereas `offline-heuristic` reports `single_article_ms` (`batch_size=1`):

| AI Model & Config | Venue & Batch | Completed | Precision | Recall | Detection F1 | Rule Micro-F1 | Grounding (G) | P50 Latency | Commercial API Equiv / 1k |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Gemini 4 Argon (`medium`)** | Antigravity (`b=8`) | 104/104 | **1.0000** | **0.5385** | **0.7000** | **0.4848** | **1.0000** | 1,395.8ms (amort.) | **$0.1490** |
| **Gemini 4 Hydrogen (`low`)** | Antigravity (`b=8`) | 104/104 | **1.0000** | **0.5385** | **0.7000** | 0.3509 | **1.0000** | **971.8ms** (amort.) | **$0.1357** |
| **Gemini 3.8 Flash (`medium`)** | Antigravity (`b=8`) | 104/104 | **1.0000** | 0.5000 | 0.6667 | 0.4727 | **1.0000** | 1,988.1ms (amort.) | $0.4872 |
| **Gemini 4 Neon (`medium`)** | Antigravity (`b=8`) | 104/104 | **1.0000** | 0.5000 | 0.6667 | 0.4370 | **1.0000** | 1,929.5ms (amort.) | $1.1134 |
| **Claude Opus 5.5 (`high`)** | Antigravity (`b=8`) | 104/104 | **1.0000** | 0.5000 | 0.6667 | 0.4262 | **1.0000** | 1,018.9ms (amort.) | $11.5817 |
| **Claude Sonnet 5.5 (`medium`)** | Antigravity (`b=8`) | 104/104 | **1.0000** | 0.5000 | 0.6667 | 0.3077 | **1.0000** | **823.7ms** (amort.) | $1.5626 |
| **GPT-OSS 120B (`medium`)** | Antigravity (`b=8`) | 104/104 | 0.6032 | **0.7308** | 0.6609 | 0.3253 | 0.8889 | 1,435.6ms (amort.) | $0.3820 |
| **Gemini 4 Carbon (`high`)** | Antigravity (`b=4`) | 72/104 | **1.0000** | 0.2000 | 0.3333 | 0.2500 | **1.0000** | 8,244.0ms (amort.) | $10.9210 |
| **Offline Heuristics** | Local Python (`b=1`) | 104/104 | **1.0000** | 0.0577 | 0.1091 | 0.0741 | **1.0000** | **0.15ms** (single) | **$0.0000** |

All 9 engines achieved `1.0000` satire neutralization on the 10 disclosed parody blurbs. `gemini-4-carbon` (`high`) burned `75,234` thinking tokens across 72 articles and timed out at `180s` on 8 batches (`32` errors).

---

## 2. Live Open-Weights Volunteer-Worker Matrix (`v2.32.0`, Colab GPU Ollama)

Evaluated on `NVIDIA L4` (`23,034 MiB`, `context=12288`, `kv_cache=q8_0`) and `NVIDIA A100-SXM4-40GB` (`40,960 MiB`, `context=8192`, `kv_cache=q8_0`) at `$0.00` API spend across **Track A** (`calibration_corpus_v1.json`, `N=104`, `batch_size=1` `single_article_ms` plus 24-article `batch_size=4` probe) and **Track B** (real archived DOM `N=12`: `6` `inmaricopa.com` + `6` controls [`3` `themarkup.org`, `2` `www.npr.org`, `1` `www.propublica.org`]):

| Open-Weights Model | GPU & Quant | Track A F1 (`P / R`) | Track A Rule Micro-F1 | Track A `G` / Satire | Track A P50 (`b=1` / `b=4` amort.) | Track B InMaricopa vs. Controls Mean | Track B `FP > LOW` | Track B Spearman $\rho$ |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`ollama/deepseek-r1:14b`** | L4 · `Q4_K_M` | 0.6861 (`0.5529 / 0.9038`) | **0.3784** | 0.9241 / **1.0000** | 19,960.4ms / 4,564.7ms | **57.72 vs. 34.23** | **2/6** | **0.5552** |
| **`ollama/qwen2.5:14b`** | L4 · `Q4_K_M` | 0.4000 (`1.0000 / 0.2500`) | 0.0217 | **1.0000** / **1.0000** | 3,256.2ms / 1,280.8ms | 76.53 vs. 57.37 | 5/6 | 0.5045 |
| **`ollama/llama3.3:70b-instruct-q3_K_M`** | A100 · `Q3_K_M` | 0.7091 (`0.6724 / 0.7500`) | 0.1714 | **1.0000** / **1.0000** | 5,125.9ms / 3,882.9ms | 90.88 vs. 93.97 | 6/6 | 0.3310 |
| **`ollama/gemma3:27b`**\* | A100 · `Q4_K_M` | **0.7544** (`0.6935 / 0.8269`) | 0.3057 | **1.0000** / **1.0000** | 3,795.6ms / **724.6ms** | 89.15 vs. 99.10 | 6/6 | -0.1670 |
| **`ollama/gemma3:12b`** | L4 · `Q4_K_M` | 0.5070 (`0.9474 / 0.3462`) | 0.1724 | **1.0000** / **1.0000** | **2,518.0ms** / 3,287.8ms | 94.60 vs. 97.02 | 6/6 | 0.1064 |
| **`ollama/llama3.1:8b`** | L4 · `Q4_K_M` | 0.6667 (`0.5000 / 1.0000`) | 0.1608 | **1.0000** / **0.0000** | 3,101.7ms / 1,506.4ms | 99.72 vs. 99.18 | 6/6 | 0.3924 |

\*`ollama/gemma3:27b` emitted `quote_or_element=null` on `1/12` Track B articles (`track_b_01`), triggering Credence's Pydantic guard and offline heuristic fallback (`score=48.3`, `2` structural violations). All emitted Track B violations across all 6 models satisfied `emitted_grounding_fidelity = 1.0000`.

### Dual-Track Calibration Insights
1. **`llama3.1:8b` Over-Flags 100% of Inputs**: Achieves `F1 = 0.6667` solely via `P = 0.5000 / R = 1.0000` (`Satire = 0.0000`) and scores all 6 Track B controls near `100` (`ControlsMean = 99.18`).
2. **Non-Reasoning Scale Does Not Fix Real-DOM Calibration**: `gemma3:27b` (`F1 = 0.7544`) and `llama3.3:70b` (`Q3_K_M`, `F1 = 0.7091`) lead synthetic Track A yet fail Track B separation (`FP > LOW = 6/6`).
3. **Reasoning Distillation Drives Real Separation**: `ollama/deepseek-r1:14b` achieves the highest open-weights `RuleMicroF1` (`0.3784`) and strongest Track B separation (`InMaricopaMean = 57.72` vs. `ControlsMean = 34.23`, scoring NPR `0.0 CLEAN` and The Markup `11.0 CLEAN`).

---

## 3. Reproducing the Benchmark

```bash
# Pre-flight dry run ($0.00 spend, zero network calls)
$ poetry run python -m credence.pipeline.cross_model_benchmark --dry-run --max-spend-usd 6.00

# Live local Antigravity CLI tournament ($0.00 external API spend)
$ poetry run python -m credence.pipeline.cross_model_benchmark --venue auto --max-spend-usd 6.00 --output /tmp/tournament_run.json

# Domain-agnostic Track B archived DOM replay against baseline catalog
$ poetry run credence replay --baseline web/credence.report/reports.json --source auto --venue auto --profile balanced --dry-run
```

---

## 4. Related Blueprints & Articles

* 📊 [The Pareto Frontier of Truth Essay](/blog/the-pareto-frontier-of-truth)
* 🧱 [Case Study: The Heuristic Ceiling](/blog/case-study-the-heuristic-ceiling)
* 🎮 [Interactive Multi-Model Comparator Playground](../playground.md)
* 📘 [The Invariant Bible](../invariants.md) — Multi-Model Sovereignty & Token Budget Invariants

---

## Formal Subsystem Specification & Verification Matrix

The technical architecture for **Cross Model Pareto Benchmark** operates according to strict operational parameters and deterministic boundaries:

| Specification Parameter | Nominal Baseline | Peak / Adversarial Threshold | Enforcement Mechanism |
| :--- | :--- | :--- | :--- |
| **Evaluation Latency** | `< 15ms` (Cached Attestation) | `971.8ms`–`1,929.5ms` (Amortized Gemini 4 `low`/`medium`) | Tiered `COST_PROFILES` & `thinkingLevel` Routing |
| **Grounding Precision (G)** | `1.0000` (Character-Exact Match) | `0.90` (Probationary Boundary) | Verbatim DOM Substring Filter (`evaluate_snapshot`) |
| **Spend Cap Governance** | `$0.00` (Local `agy` / Ollama) | `<= $6.00` Hard Cap (`--max-spend-usd`) | Pre-Dispatch Fail-Closed Pricing & Spend-Cap Gate |
| **Consensus Quorum** | $N \ge 3$ Workers ($\ge 2$ Model Families) | $3f+1$ Byzantine Cartel Resilience | Weighted Bayesian Consensus Medians |

```python
# Programmatic verification of grounding and fail-closed spend governance
from credence.pipeline.cross_model_scoring import compute_call_cost_usd
from credence.pipeline.scoring import validate_all_violations

cost_usd = compute_call_cost_usd("gemini-4-hydrogen", prompt_tokens=1500, completion_tokens=300)
assert cost_usd > 0.0
```

---

## Diagnostic Verification & Invariant Enforcement

To ensure continuous compliance with system invariants, **Cross Model Pareto Benchmark** is verified using shift-left integration and unit test gates:

```bash
# Execute focused benchmark provenance, unit pricing, and lifecycle gates
$ poetry run pytest tests/integration/test_cross_model_benchmark.py tests/unit/pipeline/test_cross_model_benchmark_unit.py -v
$ just check-models
```

| Verification Layer | Target Invariant | Execution Frequency | Verification Criterion |
| :--- | :--- | :--- | :--- |
| **Hermetic Isolation** | [`inv-hermetic-unit-tests`](/docs/invariants#inv-hermetic-unit-tests) | Pre-commit (<35s) | Zero network I/O and zero test writes into `data/benchmarks/` |
| **Attestation Custody** | [`inv-canonical-json-ed25519`](/docs/invariants#inv-canonical-json-ed25519) | On every evaluation | RFC 8785 canonical bytes & Ed25519 signature |
| **Grounding Precision** | [`inv-verbatim-grounding`](/docs/invariants#inv-verbatim-grounding) | Continuous | Character-for-character DOM quote exactness ($G=1.00$) |
| **Interface Parity** | [`inv-4way-parity-symmetric-web`](/docs/invariants#inv-multi-interface-parity) | Release gate | Synchronous CLI, FastMCP, TUI, and Web UI parity |

### Quantized Edge Models & Sovereign LLM Adapters

For air-gapped or zero-API-spend deployments, Credence supports locally hosted quantized LLMs via Ollama and vLLM (`--api-base`). Per the `v2.32.0` Track B Colab GPU findings, volunteer workers running on a 24 GB GPU should prefer reasoning-distilled **`ollama/deepseek-r1:14b`** (`Q4_K_M`) over uncalibrated non-reasoning models like `llama3.1:8b` or `gemma3:27b` to minimize false positives on legitimate long-form journalism.
