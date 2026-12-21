---
title: 'ADR: Why Gemini 4 Hydrogen as Default Engine'
description: Architectural Decision Record explaining the technical and economic
  rationale behind choosing Gemini 4 Hydrogen (evolving from legacy Gemini 3.7 Flash).
since_version: v1.0.0
verified_version: v2.34.3
last_verified: 2026-12-21
last_edited: 2026-12-21
---

# ADR: Why Gemini 4 Hydrogen as Default Reference Engine

When designing an open epistemic evaluation engine intended to run across thousands of federated nodes, **inference economics** and **calibrated reasoning depth** dictate the viability of the entire network.

This ADR preserves the historical v1.0.0 case for fast Gemini Flash models (legacy `gemini-3.7-flash`, now deprecated) and documents the active v2.32.0+ default.

Credence now defaults to `gemini-4-hydrogen` with qualitative `thinkingLevel` (minimal, low, or medium), escalating to `gemini-4-neon` and `gemini-4-carbon`.

---

## 1. Context & Core Constraints

Epistemic auditing is computationally intensive. A single webpage audit requires:
1. Ingesting full-page rendered DOM text (2,000 to 15,000 tokens).
2. Cross-referencing against 50+ itemized taxonomy rules across journalistic ethics, cognitive fallacies, and deceptive UI patterns.
3. Conducting multi-step chain-of-thought syllogistic deduction (1,024 to 16,384 thinking tokens).
4. Verifying exact character offset grounding ([G = 1.0](/docs/mathematics/formula-reference#formula-grounding-ratio)) against raw DOM trees.

If each audit costs USD 0.10–0.50, running a 500-article daily news feed would cost **USD 1,500–7,500 per month per node**, making decentralized mesh participation economically impossible for independent journalists, academics, and homelab operators.

---

## 2. Quantitative Model Comparison Matrix

| Model | Input / Output (USD / 1M) | Thinking Mode | Status / Role |
| :--- | :--- | :--- | :--- |
| **`gemini-4-hydrogen`** | 0.15 / 0.60 | `level` (minimal–medium) | Active default (`free`/`economy`/`balanced`) |
| **`gemini-4-neon`** | 0.50 / 2.00 | `level` (medium–high) | Active escalation / `ultra` primary |
| **`gemini-4-carbon`** | 1.25 / 5.00 | `level` (high) | Active `ultra` escalation |
| **`claude-sonnet-5-5`** | 3.00 / 15.00 | `none` | Active Anthropic frontier option |
| **`claude-3-7-sonnet-20250219`** | 3.00 / 15.00 | `none` | Active Anthropic API option |
| **`gpt-4o`** | 2.50 / 10.00 | `none` | Active OpenAI option |
| **`deepseek-r1`** | 0.55 / 2.19 | `budget` | Active DeepSeek / VTX option |
| **`llama3.3:70b`** | 0.00 / 0.00 (local) | `none` | Active local Ollama option |
| **`gemini-3.7-flash`** | 0.15 / 0.60 | `budget` | Deprecated (legacy replay only) |

Pricing above matches `MODEL_REGISTRY` in `credence/pipeline/model_registry.py` (`gemini-3.5-flash-lite` and deprecated `gemini-2.5-flash-lite` sit at USD 0.075 in / 0.30 out per 1M).

---

## 3. Calibrated `thinkingLevel` Economics (v2.26.0 & v2.32.0 Measurements)

Live runs across the synthetic N=104 calibration corpus (`data/benchmarks/tournament_v2_26_results.json`, $0.00 actual Antigravity spend) and real archived newsrooms (`data/benchmarks/tournament_v2_32_open_weights.json`, Track B N=12) confirm the case for calibrated fast Gemini models:
* **Calibrated `gemini-4-hydrogen` (low):** 0.7000 Detection F1, 1.0000 Precision, 1.0000 verbatim grounding (G=1.0000), and 1.0000 satire neutralization at $0.1357 / 1k commercial API equivalent and 971.8ms batch-amortized P50 (`batch_size=8`).
* **Flagship & high-thinking overhead:** `claude-opus-5-5` (high) costs 85x more (USD 11.5817 / 1k equiv) at 0.6667 F1. `gemini-4-carbon` (high, `batch_size=4`) burned 75,234 thinking tokens (USD 10.9210 / 1k equiv, 33,107.5ms P95) and timed out on 32/104 articles.
* **Air-gapped local workers (v2.32.0):** Among 6 Colab GPU Ollama models, reasoning-distilled `deepseek-r1:14b` (Q4_K_M on NVIDIA L4) achieved the best real-journalism separation (target mean 57.72 vs. control mean 34.23, FP > LOW = 2/6, Spearman ρ = 0.5552). Non-reasoning local models over-flagged 6/6 clean controls.

---

## 4. Key Decision Drivers

1. **The USD 15/Month Budget Invariant:** At USD 0.1357 / 1k commercial API equivalent (and USD 0.00 via local Antigravity CLI), `gemini-4-hydrogen` keeps continuous daily RSS sifting under the USD 15.00/month Cloud Run ceiling.
2. **Bounded Thinking Without Timeout Spikes:** Calibrated low/medium `thinkingLevel` avoids the 180s timeout wall seen on `gemini-4-carbon` (high), keeping CLI and FastMCP responses fast.
3. **Massive Context Headroom:** Large context windows let Credence ingest full filings, scientific papers, and raw DOM trees without chunking.

## 5. When You Should Switch Providers

| Scenario / Constraint | Recommended Provider | Why |
| :--- | :--- | :--- |
| **Classified / sensitive data** | Local Ollama (`deepseek-r1:14b`) | 100% air-gapped; $0.00 API spend; best tested open-weights calibration |
| **Deep legal / rhetorical nuance** | `claude-sonnet-5-5` / `claude-3-7-sonnet-20250219` | Strong subtlety on rhetoric and structural straw men |
| **Existing OpenAI credits** | `gpt-4o` | Direct use of enterprise OpenAI agreements |

---

## 6. Official Model References & Benchmark Specifications

### 📚 Official Model Provider Documentation
* **Google Gemini**: [Gemini Thinking Overview](https://ai.google.dev/gemini-api/docs/thinking) • [Google AI Pricing Calculator](https://ai.google.dev/pricing)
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
