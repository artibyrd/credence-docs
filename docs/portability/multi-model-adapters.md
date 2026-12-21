---
title: The Multi-Model Provider Architecture
description: Configuring Credence with Gemini 4, Anthropic Claude, OpenAI GPT-4o,
  DeepSeek-R1, and local Ollama / OpenAI-compatible endpoints.
since_version: v1.0.0
verified_version: v2.34.3
last_verified: 2026-12-21
last_edited: 2026-12-21
---

# Multi-Model Provider Architecture

While Credence defaults to `gemini-4-hydrogen` with qualitative `thinkingLevel` (minimal, low, or medium; escalating to `gemini-4-neon` and `gemini-4-carbon`), the core epistemic evaluation pipeline is completely **model-agnostic**.

Credence abstracts model inference behind the `BaseLLMProvider` interface (`credence/pipeline/adapters.py`), allowing newsrooms, enterprises, and independent researchers to plug in any frontier API or self-hosted open-weights model.

---

## 1. The Decoupled Provider Protocol

| Model ID | Thinking Mode | Input / Output (per 1M) | Deployment Surface |
| :--- | :--- | :--- | :--- |
| **`gemini-4-hydrogen`** (Default) | `level` (minimal–medium) | $0.15 / $0.60 | Gemini API, Vertex, Antigravity |
| **`gemini-4-neon`** (Escalation) | `level` (medium–high) | $0.50 / $2.00 | Gemini API, Vertex, Antigravity |
| **`gemini-4-carbon`** (`ultra`) | `level` (high) | $1.25 / $5.00 | Gemini API, Vertex, Antigravity |
| **`claude-sonnet-5-5`** / **`claude-3-7-sonnet-20250219`** | `none` | $3.00 / $15.00 | Anthropic API |
| **`gpt-4o`** | `none` | $2.50 / $10.00 | OpenAI API |
| **`deepseek-r1`** | `budget` | $0.55 / $2.19 | DeepSeek / Vertex API |
| **`llama3.3:70b`** / **`deepseek-r1:14b`** | `none` | $0.00 (local) | Air-gapped Ollama |

> [!NOTE]
> Legacy `gemini-3.7-flash` ($0.15 / $0.60, `budget` mode) is deprecated and retained only for historical replay and cost attribution in `model_registry.py`.

---

## 2. Supported Provider Configurations

Select providers using the environment variables read by `get_llm_provider()` in `credence/pipeline/adapters.py`:

### A. Anthropic Claude
```bash
export CREDENCE_LLM_PROVIDER=anthropic
export ANTHROPIC_API_KEY=sk-ant-...
# Defaults to claude-3-7-sonnet-20250219; override via model_id in Python

credence audit https://example.com/article
```

### B. OpenAI (`gpt-4o`)
```bash
export CREDENCE_LLM_PROVIDER=openai
export OPENAI_API_KEY=sk-proj-...

credence audit https://example.com/article
```

### C. DeepSeek (`deepseek-chat` / `deepseek-r1`)
```bash
export CREDENCE_LLM_PROVIDER=deepseek
export DEEPSEEK_API_KEY=sk-...
export DEEPSEEK_MODEL=deepseek-chat  # or deepseek-r1

credence audit https://example.com/article
```

### D. Local Ollama (100% Offline & Private)
Use `OLLAMA_BASE_URL` (preferred over `OLLAMA_HOST` so Ollama's own server variable stays separate) and `OLLAMA_MODEL`:

```bash
export CREDENCE_LLM_PROVIDER=ollama
export OLLAMA_BASE_URL=http://127.0.0.1:11434
export OLLAMA_MODEL=deepseek-r1:14b

credence audit https://example.com/article
```

---

## 3. Universal OpenAI-Compatible Provider (`OpenAICompatibleProvider`)

Connect to **vLLM**, **LM Studio**, **LocalAI**, **OpenRouter**, **Together AI**, **Groq**, or **Ollama** `/v1`:

```bash
export CREDENCE_LLM_PROVIDER=openai_compatible
export OPENAI_COMPATIBLE_BASE_URL=http://localhost:8000/v1
export OPENAI_COMPATIBLE_API_KEY=sk-local-dev
export OPENAI_COMPATIBLE_MODEL=meta-llama/Llama-3.3-70B-Instruct

credence audit https://example.com/article
```

---

## 4. Open Model Namespace Architecture (`<namespace>/<model_id>`)

Credence supports an open, two-tier URI namespace for cognitive models rather than a closed, hardcoded enum:

```text
<namespace>/<model_id>
```

| Namespace Type | Example Slugs | Epistemic Role |
| :--- | :--- | :--- |
| **Frontier Commercial** | `google/gemini-4-neon`, `anthropic/claude-sonnet-5-5`, `openai/gpt-4o` | High-accuracy reference anchors (model quality ~0.95) |
| **Open-Weights Ecosystem** | `alibaba/qwen2.5-72b`, `deepseek/deepseek-r1-14b`, `meta/llama-3.3-70b` | Diverse independent perspectives & sovereign audits |
| **Academic & Research** | `allenai/tulu-3-70b`, `stanford-nlp/epistemic-70b`, `moonshot/kimi-k1.5` | Specialized reasoning and domain evaluations |
| **Custom & Homelab** | `local/my-fine-tune-mlx`, `acme-corp/financial-auditor-v2` | Proprietary fine-tunes and organizational models |

### Dynamic Model Family Resolution

To prevent redundant duplicate computation when workers run cosmetic variations of identical weights, the node resolves model slugs into base family clusters:

```python
def resolve_model_family(model_slug: str, base_family: str | None = None) -> str:
    """Resolve an open model slug to an epistemic family cluster."""
    if base_family:
        return base_family.lower().strip()
    slug = model_slug.lower().strip()
    if any(k in slug for k in ("gemini", "gemma")): return "google/gemini"
    if any(k in slug for k in ("claude", "anthropic")): return "anthropic/claude"
    if any(k in slug for k in ("gpt-", "o1", "o3", "openai")): return "openai/gpt"
    if any(k in slug for k in ("deepseek", "r1")): return "deepseek/reasoner"
    if any(k in slug for k in ("llama", "meta-llama")): return "meta/llama"
    if any(k in slug for k in ("qwen", "qwq")): return "alibaba/qwen"
    if any(k in slug for k in ("mistral", "mixtral", "codestral")): return "mistral/mixtral"
    if any(k in slug for k in ("grok", "xai")): return "xai/grok"
    if any(k in slug for k in ("command", "cohere")): return "cohere/command"
    if any(k in slug for k in ("kimi", "moonshot")): return "moonshot/kimi"
    if "/" in slug:
        return slug.split("/", 1)[0].strip()
    return f"custom/{slug}"
```

---

## 5. Distributed Volunteer Worker Integration

Volunteer workers can contribute compute to the open mempool using any supported model or custom inference endpoint:

```bash
# Run worker with local Ollama model
uvx --from git+https://github.com/artibyrd/credence credence worker --node https://credence.run --model ollama/llama3.3:70b

# Run worker with OpenAI-compatible endpoint (vLLM, LM Studio, OpenRouter)
uvx --from git+https://github.com/artibyrd/credence credence worker \
  --node https://credence.run \
  --model custom/deepseek-r1-distill \
  --api-base http://localhost:8000/v1 \
  --api-key sk-local-inference
```

---

## 6. Zero-Trust Epistemic Verification ([G = 1.00](/docs/mathematics/formula-reference#formula-grounding-ratio))

Credence safely accepts evaluations from **any custom, unvetted, or experimental model** because all findings must satisfy **verbatim DOM grounding**:
1. **Deterministic Grounding Gate**: Every rule citation must contain an exact character-offset substring from the raw webpage DOM ([Verbatim Grounding Ratio (G = 1.00)](/docs/mathematics/formula-reference#formula-grounding-ratio)). Any hallucinated quote causes instant HTTP 422 rejection.
2. **Taxonomy Adherence**: Rule IDs must map to official catalog standards (SPJ Journalistic Ethics, IEP Fallacies, Deceptive Patterns).
3. **Cryptographic Accountability**: Workers sign reports with Ed25519 keys, anchoring reputation to verifiable accuracy.
