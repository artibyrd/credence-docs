---
title: Cross-Model Epistemic & Economic Pareto Benchmark
description: Live-measured cost, latency, thinkingLevel, and dual-track accuracy comparisons across Gemini 4, Claude 5.5, Colab GPU open-weights Ollama models, and local deterministic heuristics.
since_version: v1.12.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 15
last_edited: 2026-12-21
---

# Cross-Model Epistemic & Economic Pareto Benchmark

This specification reports live-measured benchmark results comparing proprietary frontier models (v2.26.0 Antigravity CLI sweep), locally hosted open-weights volunteer-worker models (v2.32.0 Colab GPU Ollama sweep), and deterministic structural heuristics across **Detection F1**, **Rule Micro-F1**, **[Verbatim Grounding Ratio](/docs/mathematics/formula-reference#formula-grounding-ratio)**, **real-DOM control false-positive rate**, **latency methodology**, and **commercial API equivalent cost**.

> [!NOTE]
> **Artifact Provenance**: Live frontier metrics come from `credence/data/benchmarks/tournament_v2_26_results.json` (104 articles, $0.00 actual Antigravity spend). Live open-weights metrics come from `credence/data/benchmarks/tournament_v2_32_open_weights.json` (Colab L4 & A100 running Ollama 0.40.25 across Track A with 104 blurbs and Track B with 12 archived DOM snapshots). Unit-test fixture `model_garden_tournament_results.json` (`illustrative_projection`) is excluded.

---

## 1. Live Frontier Matrix (v2.26.0, 104-Article Synthetic Corpus)

Evaluated on `calibration_corpus_v1.json`, a synthetic LLM-labeled corpus of 104 fictitious-domain blurbs averaging 27.1 words across five SPJ and deceptive-pattern rubric rules (`CORPUS_RUBRIC_RULE_IDS`).

Batched Antigravity sweeps report amortized per-article latency (`amortized_batch_ms`, batch P50 divided by batch size), whereas the offline heuristic engine reports unbatched single-article execution (`single_article_ms`, batch size 1).

### Table 1A: Detection Accuracy, Rule Micro-F1 & Verbatim Grounding

| AI Model & Thinking Level | Precision / Recall | Detection F1 (Rule Micro-F1) | Grounding G (Completed) |
| :--- | :---: | :---: | :---: |
| **Gemini 4 Argon (`medium`)** | **1.0000** / **0.5385** | **0.7000** (**0.4848**) | **1.0000** (104/104) |
| **Gemini 4 Hydrogen (`low`)** | **1.0000** / **0.5385** | **0.7000** (0.3509) | **1.0000** (104/104) |
| **Gemini 3.8 Flash (`medium`)** | **1.0000** / 0.5000 | 0.6667 (0.4727) | **1.0000** (104/104) |
| **Gemini 4 Neon (`medium`)** | **1.0000** / 0.5000 | 0.6667 (0.4370) | **1.0000** (104/104) |
| **Claude Opus 5.5 (`high`)** | **1.0000** / 0.5000 | 0.6667 (0.4262) | **1.0000** (104/104) |
| **Claude Sonnet 5.5 (`medium`)** | **1.0000** / 0.5000 | 0.6667 (0.3077) | **1.0000** (104/104) |
| **GPT-OSS 120B (`medium`)** | 0.6032 / **0.7308** | 0.6609 (0.3253) | 0.8889 (104/104) |
| **Gemini 4 Carbon (`high`)** | **1.0000** / 0.2000 | 0.3333 (0.2500) | **1.0000** (72/104) |
| **Offline Heuristics** | **1.0000** / 0.0577 | 0.1091 (0.0741) | **1.0000** (104/104) |

### Table 1B: Execution Venue, Amortized Latency & Commercial API Cost

| AI Model & Thinking Level | Venue & Batch | P50 Latency | Commercial API Equiv / 1k |
| :--- | :--- | :---: | :---: |
| **Gemini 4 Argon (`medium`)** | Antigravity (batch 8) | 1,395.8ms (amort.) | **$0.1490** |
| **Gemini 4 Hydrogen (`low`)** | Antigravity (batch 8) | **971.8ms** (amort.) | **$0.1357** |
| **Gemini 3.8 Flash (`medium`)** | Antigravity (batch 8) | 1,988.1ms (amort.) | $0.4872 |
| **Gemini 4 Neon (`medium`)** | Antigravity (batch 8) | 1,929.5ms (amort.) | $1.1134 |
| **Claude Opus 5.5 (`high`)** | Antigravity (batch 8) | 1,018.9ms (amort.) | $11.5817 |
| **Claude Sonnet 5.5 (`medium`)** | Antigravity (batch 8) | **823.7ms** (amort.) | $1.5626 |
| **GPT-OSS 120B (`medium`)** | Antigravity (batch 8) | 1,435.6ms (amort.) | $0.3820 |
| **Gemini 4 Carbon (`high`)** | Antigravity (batch 4) | 8,244.0ms (amort.) | $10.9210 |
| **Offline Heuristics** | Local Python (batch 1) | **0.15ms** (single) | **$0.0000** |

All 9 engines achieved 1.0000 satire neutralization across all 10 disclosed parody blurbs. On Gemini 4 Carbon (`gemini-4-carbon`) at high thinking level, reasoning consumed 75,234 thinking tokens across 72 completed articles and hit the 180-second batch timeout on 8 batches (32 incomplete articles).

---

## 2. Live Open-Weights Volunteer-Worker Matrix (v2.32.0, Colab GPU Ollama)

Evaluated on NVIDIA L4 (23,034 MiB VRAM, context 12,288, Q8_0 KV cache) and NVIDIA A100-SXM4-40GB (40,960 MiB VRAM, context 8,192, Q8_0 KV cache) at $0.00 API spend.

**Track A** runs `calibration_corpus_v1.json` (104 blurbs at batch size 1 plus a 24-article batch-size-4 probe). **Track B** replays 12 real archived DOM snapshots: 6 local news articles from inmaricopa.com against 6 investigative controls (3 from The Markup, 2 from NPR, and 1 from ProPublica).

### Table 2A: Track A Synthetic Corpus Accuracy & Latency (104 Articles)

| Open-Weights Model (GPU · Quant) | Track A F1 (P / R) | Rule Micro-F1 (G / Satire) | Track A P50 (batch 1 / batch 4 amort.) |
| :--- | :---: | :---: | :---: |
| **`ollama/deepseek-r1:14b` (L4 · Q4_K_M)** | 0.6861 (0.5529 / 0.9038) | **0.3784** (0.9241 / **1.0000**) | 19,960.4ms / 4,564.7ms |
| **`ollama/qwen2.5:14b` (L4 · Q4_K_M)** | 0.4000 (1.0000 / 0.2500) | 0.0217 (**1.0000** / **1.0000**) | 3,256.2ms / 1,280.8ms |
| **`ollama/llama3.3:70b-instruct-q3_K_M` (A100)** | 0.7091 (0.6724 / 0.7500) | 0.1714 (**1.0000** / **1.0000**) | 5,125.9ms / 3,882.9ms |
| **`ollama/gemma3:27b`\* (A100 · Q4_K_M)** | **0.7544** (0.6935 / 0.8269) | 0.3057 (**1.0000** / **1.0000**) | 3,795.6ms / **724.6ms** |
| **`ollama/gemma3:12b` (L4 · Q4_K_M)** | 0.5070 (0.9474 / 0.3462) | 0.1724 (**1.0000** / **1.0000**) | **2,518.0ms** / 3,287.8ms |
| **`ollama/llama3.1:8b` (L4 · Q4_K_M)** | 0.6667 (0.5000 / 1.0000) | 0.1608 (**1.0000** / 0.0000) | 3,101.7ms / 1,506.4ms |

### Table 2B: Track B Real Archived DOM Calibration (12 Snapshots)

| Open-Weights Model | InMaricopa vs. Controls Mean | Track B FP > LOW | Track B Spearman ρ |
| :--- | :---: | :---: | :---: |
| **`ollama/deepseek-r1:14b`** | **57.72 vs. 34.23** | **2/6** | **0.5552** |
| **`ollama/qwen2.5:14b`** | 76.53 vs. 57.37 | 5/6 | 0.5045 |
| **`ollama/llama3.3:70b-instruct-q3_K_M`** | 90.88 vs. 93.97 | 6/6 | 0.3310 |
| **`ollama/gemma3:27b`\*** | 89.15 vs. 99.10 | 6/6 | -0.1670 |
| **`ollama/gemma3:12b`** | 94.60 vs. 97.02 | 6/6 | 0.1064 |
| **`ollama/llama3.1:8b`** | 99.72 vs. 99.18 | 6/6 | 0.3924 |

\*On 1 of 12 Track B articles (`track_b_01`), Gemma 3 27B emitted a null `quote_or_element`, tripping Pydantic validation and falling back to offline structural heuristics (score 48.3 across 2 structural findings). Every emitted Track B violation across all 6 models achieved a 1.0000 [Verbatim Grounding Ratio](/docs/mathematics/formula-reference#formula-grounding-ratio).

### Dual-Track Calibration Insights
1. **Degenerate Recall on 8B Instruction Models**: Llama 3.1 8B reaches 0.6667 Track A F1 only by flagging 100% of inputs (precision 0.5000, recall 1.0000, satire neutralization 0.0000), scoring all 6 real journalism controls near 100 (mean 99.18).
2. **Dense Parameter Scale Alone Fails Real-DOM Separation**: Gemma 3 27B (0.7544 F1) and Llama 3.3 70B Q3_K_M (0.7091 F1) top synthetic Track A blurbs yet misclassify all 6 long-form Track B controls above the Low Suspicion threshold (6/6 false positives) due to use-mention conflation.
3. **Reasoning Distillation Enables Use-Mention Discrimination**: `ollama/deepseek-r1:14b` leads open-weights Rule Micro-F1 (0.3784) and achieves the strongest real-DOM separation (57.72 vs. 34.23, scoring NPR 0.0 Clean and The Markup 11.0 Clean).

---

## 3. Reproducing the Benchmark & Spend-Cap Governance

Benchmark runs enforce pre-dispatch fail-closed [Token Headroom & Call Cost](/docs/mathematics/formula-reference#formula-token-headroom) governance (`compute_call_cost_usd` and `enforce_spend_cap` in `credence/pipeline/cross_model_scoring.py`), raising `UnpricedModelError` on unregistered models targeting billable API venues:

```bash
# Pre-flight dry run ($0.00 spend, zero network calls)
poetry run python -m credence.pipeline.cross_model_benchmark --dry-run --max-spend-usd 6.00

# Live local Antigravity CLI tournament ($0.00 external API spend)
poetry run python -m credence.pipeline.cross_model_benchmark --venue auto --max-spend-usd 6.00 --output /tmp/tournament_run.json

# Domain-agnostic Track B archived DOM replay against baseline catalog
poetry run credence replay --baseline web/credence.report/reports.json --source auto --venue auto --profile balanced --dry-run
```

---

## 4. Quantized Edge Models & Volunteer-Worker Selection

For air-gapped or zero-API-spend volunteer deployments (`credence worker`), v2.32.0 Track B calibration demonstrates that 24 GB GPU operators should prefer reasoning-distilled **`ollama/deepseek-r1:14b`** (Q4_K_M) over non-reasoning instruction models such as Llama 3.1 8B or Gemma 3 27B to avoid false-positive saturation on investigative journalism.

---

## 5. Related Blueprints & Articles

* [The Pareto Frontier of Truth Essay](/blog/the-pareto-frontier-of-truth)
* [Case Study: The Heuristic Ceiling](/blog/case-study-the-heuristic-ceiling)
* [Interactive Multi-Model Comparator Playground](../playground.md)
* [The Invariant Bible: Multi-Model Sovereignty & Token Governance](../invariants.md#inv-multi-model-sovereignty)
