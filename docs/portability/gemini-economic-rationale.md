---
title: 'ADR: Why Gemini 3.7 Flash as Default Engine'
description: Architectural Decision Record explaining the technical, mathematical,
  and economic rationale behind choosing Gemini 3.7 Flash.
since_version: v1.0.0
verified_version: v2.32.0
last_verified: 2026-12-20
---

# ADR: Why Gemini 3.7 Flash as Default Reference Engine

When designing an open epistemic evaluation engine intended to run across thousands of federated nodes, **inference economics** and **thinking token density** dictate the viability of the entire network.

This Architectural Decision Record (ADR) documents the historical `v1.0.0` rationale for selecting fast Gemini Flash models as Credence's default engine—now evolved in `v2.32.0` to **`gemini-4-hydrogen`** (`thinkingLevel`: `minimal`/`low`/`medium` across `FREE`/`ECONOMY`/`BALANCED`, with `gemini-4-neon`/`gemini-4-carbon` escalation)—and outlines explicit criteria for alternative providers.

---

## 1. Context & Core Constraints

Epistemic auditing is computationally intensive. A single webpage audit requires:
1. Ingesting full-page rendered DOM text (2,000 to 15,000 tokens).
2. Cross-referencing against 50+ itemized taxonomy rules across journalistic ethics, cognitive fallacies, and deceptive UI patterns.
3. Conducting multi-step chain-of-thought syllogistic deduction (1,024 to 16,384 thinking tokens).
4. Verifying exact character offset grounding ($G = 1.0$) against raw DOM trees.

If each audit costs $\$0.10 \dots \$0.50$, running a 500-article daily news feed would cost **$\$1,500 \dots \$7,500$ per month per node**, making decentralized mesh participation economically impossible for independent journalists, academics, and homelab operators.

---

## 2. Quantitative Model Comparison Matrix

| Evaluation Metric | **Google Gemini 3.7 Flash** *(Selected Default)* | **Anthropic Claude 3.7 Sonnet** | **OpenAI GPT-4o** | **DeepSeek-R1 (API)** | **Local Llama 3.3 70B (Ollama)** |
|:---|:---|:---|:---|:---|:---|
| **Input Price (per 1M tokens)** | **$0.075** | $3.00 | $2.50 | $0.55 | **$0.00** (Hardware power) |
| **Output / Thinking Price (per 1M)** | **$0.30** | $15.00 | $10.00 | $2.19 | **$0.00** (Hardware power) |
| **Context Window** | **1,048,576 tokens** | 200,000 tokens | 128,000 tokens | 64,000 tokens | 128,000 tokens |
| **Thinking Budget Control** | **Dynamic (0 to 65,536)** | Dynamic (1,024 to 64,000) | Static o-series | Continuous | Model-dependent |
| **Time to First Token (TTFT)** | **<450 ms** | ~1,200 ms | ~900 ms | ~2,500 ms | ~800 ms (local GPU) |
| **Cost for 500 Audits/Day** | **~$13.85 / month** | ~$480 / month | ~$360 / month | ~$92 / month | **~$4 / month** (Electricity) |

---

## 3. Calibrated `thinkingLevel` Economics (`v2.26.0` & `v2.32.0` Live Measurements)

Live empirical runs across the synthetic LLM-labeled `N=104` calibration corpus (`data/benchmarks/tournament_v2_26_results.json`, `$0.00` actual Antigravity spend) and real archived newsrooms (`data/benchmarks/tournament_v2_32_open_weights.json`, Track B `N=12`) confirm the economic case for calibrated fast Gemini models:
* **Calibrated `gemini-4-hydrogen` (`low`)**: Achieves **`0.7000` Detection F1**, **`1.0000` Precision**, **`1.0000` verbatim grounding ($G=1.0000$)**, and **`1.0000` satire neutralization** at **`$0.1357 / 1k` commercial API equivalent** and **`971.8ms` batch-amortized P50** (`batch_size=8`).
* **Flagship & High-Thinking Overhead**: `claude-opus-5-5` (`high`) carries an **85x** higher commercial API equivalent (**`$11.5817 / 1k`**) at `0.6667` Detection F1, while `gemini-4-carbon` (`high`, `batch_size=4`) burned **`75,234` thinking tokens** (`$10.9210 / 1k` equiv, `33,107.5ms` amortized P95) and timed out on `32/104` articles.
* **Air-Gapped Local Volunteer Workers (`v2.32.0`)**: Among 6 Colab GPU Ollama models, reasoning-distilled **`ollama/deepseek-r1:14b`** (`Q4_K_M` on NVIDIA L4) achieved the best real-journalism separation (`InMaricopaMean = 57.72` vs. `ControlsMean = 34.23`, `FP > LOW = 2/6`, Spearman $\rho = 0.5552$), whereas non-reasoning local models (`llama3.1:8b`, `gemma3:27b`, `llama3.3:70b`) over-flagged `6/6` clean investigative controls.

---

## 4. Key Decision Drivers

1. **The $15/Month Budget Invariant**: At `$0.1357 / 1k` commercial API equivalent (and `$0.00` via local Antigravity CLI), `gemini-4-hydrogen` keeps continuous daily RSS sifting well under the \$15.00/month Cloud Run budget ceiling.
2. **Bounded Thinking Without Timeout Spikes**: Calibrated `low`/`medium` `thinkingLevel` avoids the 180s timeout wall observed on `gemini-4-carbon` (`high`), keeping interactive CLI and FastMCP responses fast.
3. **Massive Context Headroom**: With a 1M+ token window, Credence can ingest full regulatory filings, scientific papers, and raw DOM trees without chunking or context fragmentation.

## 5. When You Should Switch Providers

| Scenario / Constraint | Recommended Provider | Why |
|:---|:---|:---|
| **Classified / Sensitive Intelligence** | **Local Ollama (`ollama/deepseek-r1:14b`)** | 100% air-gapped; `$0.00` API spend; best real-DOM control calibration among tested open-weights models (`v2.32.0`). |
| **Deep Legal & Philosophical Nuance** | **Claude 3.7 Sonnet (Thinking)** | Unmatched subtlety in identifying rhetoric and structural straw men. |
| **Enterprise Azure/OpenAI Existing Credits** | **OpenAI GPT-4o / o3-mini** | Direct consumption of existing enterprise volume agreements. |

---

## 6. Official Model References & Benchmark Specifications

### 📚 Official Model Provider Documentation
* **Google Gemini**: [Gemini 3.7 Flash Thinking Overview](https://ai.google.dev/gemini-api/docs/thinking) • [Google AI Pricing Calculator](https://ai.google.dev/pricing)
* **Anthropic**: [Claude Extended Thinking Architecture](https://docs.anthropic.com/en/docs/build-with-claude/extended-thinking) • [Claude 3.7 Sonnet Model Card](https://www.anthropic.com/news/claude-3-7-sonnet)
* **OpenAI**: [OpenAI Platform Models & Reasoning](https://platform.openai.com/docs/models) • [OpenAI API Pricing](https://openai.com/api/pricing/)
* **DeepSeek**: [DeepSeek-R1 Reasoning Repository](https://github.com/deepseek-ai/DeepSeek-R1)
* **Ollama**: [Ollama Local LLM Architecture](https://ollama.com/) • [Llama 3.3 70B Quantized Weights](https://ollama.com/library/llama3.3)

### 🔗 Related Epistemic Benchmarks in Credence
* 📊 [Cross-Model Pareto Benchmark: Gemini vs Claude vs GPT-4o vs DeepSeek](../protocols/cross-model-pareto-benchmark.md)
* 🎯 [Golden 12 Benchmark Suite & Standardized Rubrics](../protocols/benchmark-suite.md)
* 🛡️ [Token Safety Governor & 30% Headroom Circuit Breakers](../protocols/token-governor.md)
* 🔌 [Multi-Model Provider Adapters Implementation Guide](multi-model-adapters.md)
* 🔒 [Zero-Cloud Sovereign Local LLMs Guide](local-llm-airgap.md)
* 💰 [Cost Profiles & Token Economics Matrix](../protocols/token-governor.md)
