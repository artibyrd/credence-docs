---
title: 'The Pareto Frontier of Truth: Why Calibrated Models Beat Unconstrained Flagships at Fact-Checking'
description: Live-measured evaluation of 15 frontier, open-weights, and deterministic engines across the synthetic N=104 calibration corpus and a real N=12 archived news DOM cohort. Proves calibrated low/medium thinking and reasoning-distilled models beat unconstrained flagships and uncalibrated open-weights scales.
since_version: v1.0.0
verified_version: v2.32.0
last_verified: 2026-12-20
slug: the-pareto-frontier-of-truth
date: '2026-08-18'
author: Credence Research & Architecture Team
category: Empirical Benchmarks & Economics
read_time: 12 min read
summary: Authentic live-measured results from the v2.26.0 Antigravity frontier sweep (N=104 synthetic corpus) and the v2.32.0 Colab GPU open-weights Ollama sweep (Track A synthetic N=104 + Track B real archived DOM N=12). Retracts the v2.19.0 unit-test projection and establishes the evidence-grounded deployment matrix.
---

# The Pareto Frontier of Truth: Why Calibrated Models Beat Unconstrained Flagships at Fact-Checking

*Live-measured evaluations across two complementary artifacts—the `v2.26.0` Antigravity frontier sweep (`9` engines) and the `v2.32.0` Colab GPU open-weights Ollama sweep (`6` quantized models across both synthetic blurbs and real full-length investigative journalism)—show that calibrated `low`/`medium` thinking beats unconstrained flagship reasoning at 85x lower commercial-equivalent cost, while exposing a critical synthetic-to-real calibration gap in non-reasoning open-weights models.*

> [!IMPORTANT]
> **Evidence Provenance & `v2.19.0` Retraction Notice**:
> Earlier versions of this essay cited a 14-model table (`data/benchmarks/model_garden_tournament_results.json`, including `$1.7378` cloud billing, `$0.34/1k`, `$556.20`, and `$18,291/1M` figures) and a 5-point thinking-budget curve (`0`–`8,192` tokens). Both originated as deterministic unit-test projections authored in `v2.19.0` (`test_cross_model_benchmark.py` and `test_thinking_token_benchmark.py`) and were **never executed against live LLM APIs**. In `v2.32.0`, that artifact has been explicitly relabeled `"run_mode": "illustrative_projection"` and removed from empirical claims below. Every figure in this essay is taken verbatim from two live-executed JSON artifacts:
> 1. `data/benchmarks/tournament_v2_26_results.json` (`run_mode: "live_empirical"`, Antigravity CLI, `$0.00` external API spend).
> 2. `data/benchmarks/tournament_v2_32_open_weights.json` (`run_mode: "live_empirical"`, Colab GPU `NVIDIA L4` & `NVIDIA A100-SXM4-40GB` running Ollama `0.40.25`, `$0.00` external API spend).

---

## 1. Two Live Benchmark Tracks: Why Synthetic Corpora Alone Are Not Enough

In enterprise AI engineering, two myths persist: first, that you must deploy the largest, highest-thinking flagship model to get accurate fact-checking; second, that strong F1 on a short synthetic benchmark guarantees production reliability on messy real-world journalism.

To test both assumptions honestly, Credence evaluates engines across **two distinct datasets**:

1. **Track A — Synthetic, LLM-Labeled Calibration Corpus (`calibration_corpus_v1.json`, `N=104`)**:
   * Contains `104` short (~27-word, mean `27.1`, median `25`) fictitious-domain items (`verified-news.org` and synthetic archetypes) labeled `gemini-3.7-ultra-human-verified`, including `10` disclosed satire/parody articles.
   * Useful as a fast, deterministic regression screen for satire immunity, verbatim grounding, and high-thinking timeout traps—but **never** a substitute for full-length real newsrooms.
2. **Track B — Real Archived DOM Replay Cohort (`N=12` full-length articles, `v2.32.0`)**:
   * Runs the full 15-call multi-agent `evaluate_snapshot` pipeline (`180` LLM calls per model) on real archived HTML from `inmaricopa.com` (`6` articles, 150–1,200 words, spanning governance COI op-eds, native advertorials, and clean reporting) plus `6` reputable investigative control articles (`3` `themarkup.org`, `2` `www.npr.org`, `1` `www.propublica.org`, 675–1,737 words).
   * Measures whether a model can actually separate deceptive local advertorials from legitimate investigative reporting without drowning clean journalism in false positives.

---

## 2. How to Read the Matrices: Metric & Latency Methodology Field Guide

Before comparing rows across `v2.26.0` and `v2.32.0`, note four critical measurement definitions:

### 1. Detection F1, Precision, Recall & Rule Micro-F1 (Track A Synthetic `N=104`)
* **Precision** measures how often an article flagged as deceptive truly carries a violation in the synthetic labels (`1.0000` = zero false positives on clean synthetic blurbs).
* **Recall** measures what fraction of violation-bearing synthetic items were caught. A naive model that flags *every* article gets `Recall = 1.0000`, `Precision = 0.5000`, and `F1 = 0.6667`—which is why Precision and Satire Neutralization must always be read alongside F1.
* **Rule Micro-F1** scores exact taxonomy rule-ID agreement (`SPJ-3.1`, `DEC-1.4`, etc.), penalizing models that guess the wrong rule even when they flag the right article.

### 2. Verbatim Grounding ($G$: 0.0000 to 1.0000)
Under [`inv-verbatim-grounding`](/docs/invariants#inv-verbatim-grounding), every violation citation must match a verbatim substring of the source text ($G=1.0000$). On Track A, raw model grounding is measured before filtering; on Track B, Credence's production `evaluate_snapshot` pipeline drops any ungrounded citation before emitting the final report, yielding `emitted_grounding_fidelity = 1.0000` across all emitted findings.

### 3. Batch-Amortized vs. Single-Article Latency (Apples-to-Oranges Guard)
* **`v2.26.0` Antigravity Sweep (`amortized_batch_ms`)**: Evaluated in batches (`batch_size=8` for most models; `batch_size=4` for `gemini-4-carbon` to mitigate 180s timeouts). Reported per-article P50 is **batch-amortized** (`batch_latency_p50_ms ÷ batch_size`), while `offline-heuristic` runs single-article in-memory (`batch_size=1`, `single_article_ms`).
* **`v2.32.0` Colab GPU Open-Weights Sweep (`single_article_ms` + `batch_size=4` probe)**: Track A ran at **`batch_size=1`** (true single-article latency) alongside a separate 24-article `batch_size=4` probe (`amortized_batch_ms`). Track B reports full end-to-end 15-call multi-agent `evaluate_snapshot` latency per full-length article.

### 4. Commercial API Equivalent Cost per 1,000 Audits
Both live sweeps ran at **`$0.00` actual out-of-pocket API spend** (via local Antigravity CLI and Colab GPU Ollama). For cloud budgeting, `v2.26.0` computes `commercial_api_equivalent_cost_per_1k` directly from measured prompt, completion, and thinking tokens priced against `credence/pipeline/model_registry.py`.

---

## 3. Live Frontier Matrix (`v2.26.0` Antigravity Sweep — Synthetic `N=104`)

Executed against the synthetic, LLM-labeled `N=104` calibration corpus (`data/benchmarks/tournament_v2_26_results.json`, `run_mode: "live_empirical"`, `$0.00` actual Antigravity spend, strict `thinkingLevel`-only configuration). Batched P50 values are amortized (`batch ÷ 8`, or `batch ÷ 4` for `gemini-4-carbon`):

| Model & Configuration | Family & Venue | Batch | Completed | Precision | Recall | Detection F1 | Rule Micro-F1 | Grounding (G) | Amortized P50 | Raw Batch P50 | Thinking Tokens | Commercial API Equiv / 1k |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Gemini 4 Argon (`medium`)** | Google Gemini 4 (Antigravity) | 8 | 104/104 | **1.0000** | **0.5385** | **0.7000** | **0.4848** | **1.0000** | 1,395.8ms | 11,166.3ms | 918 | **$0.1490** |
| **Gemini 4 Hydrogen (`low`)** | Google Gemini 4 (Antigravity) | 8 | 104/104 | **1.0000** | **0.5385** | **0.7000** | 0.3509 | **1.0000** | **971.8ms** | 7,774.4ms | 6,657 | **$0.1357** |
| **Gemini 3.8 Flash (`medium`)** | Google Gemini 3.8 (Antigravity) | 8 | 104/104 | **1.0000** | 0.5000 | 0.6667 | 0.4727 | **1.0000** | 1,988.1ms | 15,904.8ms | 57,706 | $0.4872 |
| **Gemini 4 Neon (`medium`)** | Google Gemini 4 (Antigravity) | 8 | 104/104 | **1.0000** | 0.5000 | 0.6667 | 0.4370 | **1.0000** | 1,929.5ms | 15,435.8ms | 23,869 | $1.1134 |
| **Claude Opus 5.5 (`high`)** | Anthropic Claude 5.5 (Antigravity) | 8 | 104/104 | **1.0000** | 0.5000 | 0.6667 | 0.4262 | **1.0000** | 1,018.9ms | 8,151.0ms | 0\* | $11.5817 |
| **Claude Sonnet 5.5 (`medium`)** | Anthropic Claude 5.5 (Antigravity) | 8 | 104/104 | **1.0000** | 0.5000 | 0.6667 | 0.3077 | **1.0000** | **823.7ms** | 6,589.9ms | 0\* | $1.5626 |
| **GPT-OSS 120B (`medium`)** | Open Foundation (Antigravity) | 8 | 104/104 | 0.6032 | **0.7308** | 0.6609 | 0.3253 | 0.8889 | 1,435.6ms | 11,484.6ms | 0 | $0.3820 |
| **Gemini 4 Carbon (`high`)** | Google Gemini 4 (Antigravity) | 4 | 72/104† | **1.0000** | 0.2000† | 0.3333† | 0.2500† | **1.0000** | 8,244.0ms | 32,976.0ms | **75,234** | $10.9210 |
| **Offline Heuristics** | Credence Deterministic (Local) | 1 | 104/104 | **1.0000** | 0.0577 | 0.1091 | 0.0741 | **1.0000** | **0.15ms**‡ | — | 0 | **$0.0000** |

> [!NOTE]
> **Key `v2.26.0` Empirical Findings**:
> - **Satire Neutralization**: All 9 evaluated engines achieved **1.0000 (100%)** satire neutralization across the 10 disclosed parody articles in the synthetic corpus.
> - **\*Anthropic Token Reporting**: The Antigravity CLI reports Claude 5.5 reasoning tokens inside completion output totals rather than a separate `thinking_tokens` counter.
> - **‡Latency Metric Distinction**: `offline-heuristic` P50 (`0.15ms`, P95 `0.31ms`) is `single_article_ms` (`batch_size=1`); all 8 LLM rows above report `amortized_batch_ms`.
> - **†Live Proof of Cognitive Satiation on `high` Thinking**: Even after dropping to `batch_size=4`, `gemini-4-carbon` (`high`) burned **75,234 thinking tokens** across 72 short synthetic blurbs (82x more thinking tokens than `gemini-4-argon` `medium`), driving amortized P95 latency to **33,107.5ms** and hitting the 180s CLI timeout on 8 of 26 batches (`32` articles).
> - **85x Commercial-Equivalent Advantage**: Calibrated **`gemini-4-hydrogen` (`low`)** achieved **0.7000 Detection F1**, **1.0000 Precision**, and **$G=1.0000$** at **`$0.1357 / 1k`** commercial API equivalent—**85x cheaper** than Claude Opus 5.5 (`$11.5817 / 1k`) while tying or beating it on Detection F1 (`0.7000` vs. `0.6667`).
> - **Hallucination Boundary**: `gpt-oss-120b` was the only `v2.26.0` engine to violate verbatim grounding ($G=0.8889$) and trigger false positives on clean synthetic journalism (`Precision = 0.6032`). Uncredentialed external models (`deepseek-r1`, `meta/llama-3.3-70b-instruct-maas`) were recorded in `skipped_models` and subsequently evaluated live via Colab GPU Ollama in `v2.32.0` below.

---

## 4. Live Open-Weights Volunteer-Worker Matrix (`v2.32.0` Colab GPU Ollama)

To fill the retracted `v2.19.0` open-weights gap with authentic hardware measurements, we ran 6 open-weights models under Ollama `0.40.25` across two Google Colab GPU tiers (`data/benchmarks/tournament_v2_32_open_weights.json`, `run_mode: "live_empirical"`, harness commit `bce88af`, `$0.00` API spend):

* **`NVIDIA L4` (`23,034 MiB` VRAM, `ollama_context_length=12288`, `kv_cache_type=q8_0`)**: `ollama/llama3.1:8b` (`8.0B`, `Q4_K_M`), `ollama/gemma3:12b` (`11.8B`, `Q4_K_M`), `ollama/qwen2.5:14b` (`14.8B`, `Q4_K_M`), `ollama/deepseek-r1:14b` (`14.8B`, `Q4_K_M`).
* **`NVIDIA A100-SXM4-40GB` (`40,960 MiB` VRAM, `ollama_context_length=8192`, `kv_cache_type=q8_0`)**: `ollama/gemma3:27b` (`27.0B`, `Q4_K_M`), `ollama/llama3.3:70b-instruct-q3_K_M` (`70.6B`, `Q3_K_M`, ~34.2 GB to stay 100% resident in 40 GB HBM2e VRAM with zero CPU offload, since `Q4_K_M` at ~42.5 GB exceeds `40,960 MiB`).

### Track A: Synthetic LLM-Labeled Calibration Corpus (`N=104`, `batch_size=1` Single-Article + `batch_size=4` Probe)

| Open-Weights Model | GPU & Quant | Completed | Precision | Recall | Detection F1 | Rule Micro-F1 | Grounding (G) | Satire Neutral. | Single P50 (`b=1`) | Single P95 (`b=1`) | Batch-4 Amort. P50 (`24` probe) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`ollama/gemma3:27b`** | A100-40GB · `Q4_K_M` | 103/104 | 0.6935 | 0.8269 | **0.7544** | 0.3057 | **1.0000** | **1.0000** | 3,795.6ms | 6,886.0ms | **724.6ms** (`24/24`) |
| **`ollama/llama3.3:70b-instruct-q3_K_M`** | A100-40GB · `Q3_K_M` | 104/104 | 0.6724 | 0.7500 | 0.7091 | 0.1714 | **1.0000** | **1.0000** | 5,125.9ms | 7,031.9ms | 3,882.9ms (`24/24`) |
| **`ollama/deepseek-r1:14b`** | L4-24GB · `Q4_K_M` | 104/104 | 0.5529 | 0.9038 | 0.6861 | **0.3784** | 0.9241 | **1.0000** | 19,960.4ms | 29,413.4ms | 4,564.7ms (`17/24`, 7 err) |
| **`ollama/llama3.1:8b`** | L4-24GB · `Q4_K_M` | 104/104 | 0.5000 | **1.0000** | 0.6667 | 0.1608 | **1.0000** | **0.0000** | 3,101.7ms | **4,576.3ms** | 1,506.4ms (`24/24`) |
| **`ollama/gemma3:12b`** | L4-24GB · `Q4_K_M` | 104/104 | 0.9474 | 0.3462 | 0.5070 | 0.1724 | **1.0000** | **1.0000** | **2,518.0ms** | 10,306.0ms | 3,287.8ms (`24/24`) |
| **`ollama/qwen2.5:14b`** | L4-24GB · `Q4_K_M` | 104/104 | **1.0000** | 0.2500 | 0.4000 | 0.0217 | **1.0000** | **1.0000** | 3,256.2ms | 6,169.3ms | 1,280.8ms (`24/24`) |

### Track B: Real Archived Full-Length DOM Cohort (`N=12`, Full 15-Call `evaluate_snapshot` Pipeline)

When the exact same 6 models move from ~27-word synthetic blurbs to real full-length journalism (`6` `inmaricopa.com` articles + `6` clean investigative controls from `themarkup.org`, `www.npr.org`, and `www.propublica.org`, `180` LLM calls per model), the leaderboard inverts dramatically:

| Open-Weights Model | GPU & Quant | InMaricopa Mean | Controls Mean | Controls Max | Controls `FP > LOW` | Spearman $\rho$ vs. `v2.27` | Emitted Violations | Emitted Grounding (G) | Full-Article P50 Latency |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`ollama/deepseek-r1:14b`** | L4-24GB · `Q4_K_M` | **57.72** | **34.23** | **75.1** | **2/6** | **0.5552** | 38 | **1.0000** | 193.7s |
| **`ollama/qwen2.5:14b`** | L4-24GB · `Q4_K_M` | 76.53 | 57.37 | 93.7 | 5/6 | 0.5045 | 65 | **1.0000** | **63.3s** |
| **`ollama/llama3.3:70b-instruct-q3_K_M`** | A100-40GB · `Q3_K_M` | 90.88 | 93.97 | 99.8 | 6/6 | 0.3310 | 168 | **1.0000** | 155.2s |
| **`ollama/gemma3:27b`**\* | A100-40GB · `Q4_K_M` | 89.15\* | 99.10 | 100.0 | 6/6 | -0.1670 | 239 | **1.0000** | 99.9s |
| **`ollama/gemma3:12b`** | L4-24GB · `Q4_K_M` | 94.60 | 97.02 | 99.9 | 6/6 | 0.1064 | 196 | **1.0000** | 120.6s |
| **`ollama/llama3.1:8b`** | L4-24GB · `Q4_K_M` | 99.72 | 99.18 | 100.0 | 6/6 | 0.3924 | 316 | **1.0000** | 79.3s |

> [!WARNING]
> **The Dual-Track Scientific Finding (Why Reasoning Distillation Matters More Than Parameter Count)**:
> 1. **The `llama3.1:8b` F1 Illusion**: On Track A, `ollama/llama3.1:8b` scores `F1 = 0.6667` solely by flagging **100% of articles** (`Precision = 0.5000`, `Recall = 1.0000`, `Satire = 0.0000`). On Track B real news, it emits `316` violations across `12` articles and scores both `inmaricopa.com` (`99.72`) and NPR/ProPublica/The Markup controls (`99.18`) near `100.0 DECEPTIVE` (`FP > LOW = 6/6`).
> 2. **Large Non-Reasoning Models Over-Flag Real Long-Form Prose**: Despite topping Track A synthetic F1, both **`ollama/gemma3:27b`** (`F1 = 0.7544`) and **`ollama/llama3.3:70b-instruct-q3_K_M`** (`F1 = 0.7091`) collapse on real investigative reporting, flagging **6/6 controls above `LOW_SUSPICION`** (`ControlsMean = 99.10` and `93.97` respectively, actually scoring clean investigative journalism *higher* in suspicion than `inmaricopa.com`).
> 3. **Reasoning-Distilled `ollama/deepseek-r1:14b` Wins Real-World Separation**: Running on a single 24 GB L4 GPU, `deepseek-r1:14b` achieved the highest open-weights **Rule Micro-F1 (`0.3784`)** and the only clear real-world separation on Track B (**InMaricopa mean `57.72` vs. Controls mean `34.23`**, **`FP > LOW = 2/6`**, **Spearman $\rho = 0.5552$**), cleanly scoring NPR's Maryland Privacy report (`0.0 CLEAN`), InMaricopa's heat-related deaths report (`0.0 CLEAN`), and The Markup's California Colleges investigation (`11.0 CLEAN`).
> 4. **\*Transparent Schema Guardrail Edge Case (`gemma3:27b`)**: On `1/12` Track B articles (`track_b_01`, Picofy tattoo removal), `ollama/gemma3:27b` emitted `quote_or_element=null`, triggering Credence's Pydantic schema validation guard and failing safely to `offline_structural_heuristic@v1.1.0` (`score = 48.3`, `2` structural violations, `used_llm = false`).

---

## 5. Reading the Live Leaderboards

### The Accuracy Leaderboard
1. 🥇 **Track A Frontier Tie (Zero False Positives)**: **`gemini-4-argon` (`medium`)** and **`gemini-4-hydrogen` (`low`)** — both `F1 = 0.7000`, `Precision = 1.0000`, `G = 1.0000`, `Satire = 1.0000` on the synthetic `N=104` corpus, with `gemini-4-argon` leading all tested engines in **Rule Micro-F1 (`0.4848`)**.
2. 🥈 **Track A Open-Weights Synthetic Ceiling**: **`ollama/gemma3:27b`** (`F1 = 0.7544`, `G = 1.0000`) and **`ollama/llama3.3:70b-instruct-q3_K_M`** (`F1 = 0.7091`, `G = 1.0000`) — strong on short synthetic blurbs, but severely miscalibrated (`6/6` control false positives) on full-length investigative journalism.
3. 🥉 **Track B Open-Weights Real-Journalism Leader**: **`ollama/deepseek-r1:14b`** — highest open-weights Rule Micro-F1 (`0.3784`) and strongest real-DOM discrimination (`InMaricopaMean = 57.72` vs. `ControlsMean = 34.23`, `FP > LOW = 2/6`, $\rho = 0.5552$).

### The Speed & Cost-Efficiency Leaderboard
1. ⚡ **Tier 0 Local Pre-Filter**: **`offline-heuristic`** — `0.15ms` P50 (`single_article_ms`), `1.0000` Precision, `$0.0000 / 1k`.
2. ⚡ **Fastest Frontier LLM (`v2.26.0`, batch-amortized)**: **`claude-sonnet-5-5` (`medium`)** at `823.7ms` amortized P50 (`$1.5626 / 1k`), closely followed by **`gemini-4-hydrogen` (`low`)** at `971.8ms` amortized P50 and **`$0.1357 / 1k`** commercial equivalent.
3. 💻 **Fastest Open-Weights Single-Article (`v2.32.0`, `batch_size=1`)**: **`ollama/gemma3:12b`** (`2,518.0ms` on L4); fastest `batch_size=4` amortized probe: **`ollama/gemma3:27b`** (`724.6ms` on A100) and **`ollama/qwen2.5:14b`** (`1,280.8ms` on L4).

---

## 6. Mapping the Pareto Frontier

Below is the vector schematic illustrating the 4 operational quadrants across Credence's multi-tier verification architecture:

![Figure 1.1: Multi-model empirical Pareto frontier comparing audit cost, reasoning latency, and epistemic accuracy](assets/illustrations/the-pareto-frontier-of-truth.svg)

---

## 7. Four Evidence-Grounded Architectural Conclusions

### Conclusion 1: Calibrated `low`/`medium` Thinking Beats High-Thinking Flagships
In `v2.26.0`, pushing `gemini-4-carbon` to `thinkingLevel="high"` burned `75,234` thinking tokens across 72 short articles, causing 32 timeouts (`180s` limit) and collapsing completed recall to `0.2000`. Meanwhile, calibrated `gemini-4-hydrogen` (`low`, `6,657` thinking tokens) and `gemini-4-argon` (`medium`, `918` thinking tokens) achieved `0.7000` F1, `1.0000` Precision, and `G = 1.0000`. Unconstrained thinking degrades both latency and reliability (explored conceptually in [The 4,000 Token Trance](/blog/the-4000-token-trance) and governed by [`inv-multi-model-sovereignty`](/docs/invariants#inv-multi-model-sovereignty)).

### Conclusion 2: Dual-Tier Gating Eliminates Monolithic Spend
At measured `v2.26.0` commercial API equivalent rates scaled linearly to `1,000,000` synthetic calibration audits:

$$\text{1,000,000 Audits with Claude Opus 5.5 (high, } \$11.5817 / \text{1k)} = 11,581.70 \text{ USD}$$
$$\text{1,000,000 Audits with Gemini 4 Carbon (high, } \$10.9210 / \text{1k)} = 10,921.00 \text{ USD}$$
$$\text{1,000,000 Audits with Gemini 4 Hydrogen (low, } \$0.1357 / \text{1k)} = 135.70 \text{ USD}$$
$$\text{1,000,000 Audits with Local Deterministic Heuristics} = 0.00 \text{ USD}$$

Routing obvious structural violations through Tier 0 deterministic rules ([The Heuristic Ceiling](/blog/case-study-the-heuristic-ceiling)) and handling standard semantic screening with `gemini-4-hydrogen` (`$0.1357 / 1k` commercial equivalent, `$0.00` via Antigravity harness) while reserving `gemini-4-neon` / `gemini-4-carbon` strictly for ambiguity escalation in `BALANCED`/`ULTRA` keeps verification affordable at scale (modeled in [Dual-Tier FinOps](/blog/case-study-dual-tier-finops)).

### Conclusion 3: Local Open-Weights Workers Need Reasoning Models—and Calibration Guards
The `v2.32.0` Colab GPU sweep refutes blind optimism about dropping any 8B–70B local model into a volunteer worker node: non-reasoning open-weights models (`llama3.1:8b`, `gemma3:12b`, `gemma3:27b`, `llama3.3:70b`) systematically over-flag legitimate investigative journalism (`6/6` controls above `LOW_SUSPICION`) even when they look competitive on short synthetic blurbs. Volunteer operators running local Ollama should prefer reasoning-distilled models like **`ollama/deepseek-r1:14b`** (the only open-weights model achieving clean control scores and $\rho = 0.5552$ on Track B) and always pair local workers with Credence's multi-family consensus quorum ([P2P Mesh Protocol](/docs/protocols/mesh-protocol)).

### Conclusion 4: Always Pair Synthetic Screens with Real Archived DOM Replay
Because `calibration_corpus_v1.json` consists of short (~27-word, mean `27.1`) synthetic blurbs, any model evaluation must pair Track A with `credence replay` against real archived HTML snapshots (`Track B`) before promoting a model into `COST_PROFILES` or public consensus catalogs.

---

## 8. Practitioner Deployment Rubric (Aligned with Active `COST_PROFILES`)

| Production Workload | Active Engine / Profile | Measured Reference | Unit Cost Profile | Architectural Rationale |
| :--- | :--- | :--- | :---: | :--- |
| **Tier 0 Deterministic Pre-Filter (`OFFLINE`)** | `offline-heuristic` (Local Python) | `0.15ms` P50 (`b=1`), `P=1.0000` | `$0.00` | Instant structural screening with zero token spend and zero false positives. |
| **Default Workhorse (`FREE` / `ECONOMY` / `BALANCED`)** | `gemini-4-hydrogen` (`minimal`/`low`/`medium`) | `0.7000` F1, `G=1.0000`, `971.8ms` amort. P50 | `$0.1357 / 1k` API equiv (`$0.00` Antigravity) | Top `v2.26.0` Detection F1 at 85x lower API equivalent than Opus 5.5; active default across `FREE`/`ECONOMY`/`BALANCED` and `credence worker`. |
| **Ambiguity Escalation (`BALANCED` / `ULTRA`)** | `gemini-4-neon` (and `gemini-4-carbon` on `ULTRA`) | `0.6667` F1, `0.4370` Rule Micro-F1 (`neon`) | `$1.1134 / 1k` (`neon`) | Selective escalation for ambiguous scores or deep investigative verification; avoid unbounded `carbon-high` batch sweeps. |
| **Partner Cross-Family Diversity** | `claude-sonnet-5-5` / `claude-opus-5-5` | `823.7ms`–`1,018.9ms` amort. P50, `G=1.0000` | `$1.5626`–`$11.5817 / 1k` | Cross-family consensus validation with `1.0000` precision and grounding. |
| **Self-Hosted Volunteer Worker (Local GPU Ollama)** | `ollama/deepseek-r1:14b` (`Q4_K_M` on 24 GB GPU) | Track B `InMaricopa=57.72` vs. `Controls=34.23`, $\rho=0.5552$ | `$0.00` API spend | Best open-weights real-journalism separation (`FP>LOW=2/6`) and highest open-weights Rule Micro-F1 (`0.3784`); avoids `llama3.1:8b` / `gemma3:27b` 6/6 control false positives. |

---

## Diagnostic Verification & Invariant Enforcement

All benchmark governance gates, spend caps, and committed artifact provenance schemas are verified continuously without mutating tracked `data/benchmarks/` files:

```bash
# Execute hermetic benchmark & artifact provenance gates ($0.00 spend, strictly tmp_path isolated)
$ poetry run pytest tests/integration/test_cross_model_benchmark.py tests/unit/pipeline/test_cross_model_benchmark_unit.py -v
$ just check-models

# Pre-flight dry run and live local Antigravity tournament execution
$ poetry run python -m credence.pipeline.cross_model_benchmark --dry-run --max-spend-usd 6.00
$ poetry run python -m credence.pipeline.cross_model_benchmark --venue auto --max-spend-usd 6.00 --output /tmp/tournament_run.json
```

| Verification Layer | Target Invariant | Execution Frequency | Verification Criterion |
| :--- | :--- | :--- | :--- |
| **Hermetic Isolation** | [`inv-hermetic-unit-tests`](/docs/invariants#inv-hermetic-unit-tests) | Pre-commit (<35s) | Zero unmocked external dependencies and zero test writes to `data/benchmarks/` |
| **Model Sovereignty** | [`inv-multi-model-sovereignty`](/docs/invariants#inv-multi-model-sovereignty) | Pre-commit | Verified live artifacts (`v2.26` Antigravity + `v2.32` Colab GPU) and active `COST_PROFILES` parity |
| **Spend Governance** | [`inv-sovereign-config-decoupling`](/docs/invariants#inv-sovereign-config-decoupling) | Release gate | Fail-closed pricing guard + hard spend cap `<= $6.00` |
| **Grounding Precision** | [`inv-verbatim-grounding`](/docs/invariants#inv-verbatim-grounding) | Continuous | Character-for-character DOM quote exactness ($G=1.00$) on all emitted findings |
| **Shift-Left Gate 11** | [`inv-cart-before-horse`](/docs/invariants#inv-cart-before-horse) | Pre-merge | Authentic live calibration artifacts persisted with full provenance (`run_mode`, `corpus_label`, `latency_metric`) |
