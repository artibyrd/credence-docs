---
title: 'Zero-Cloud Sovereign Operations: Local LLMs'
description: Running a 100% private, air-gapped Credence node using calibrated local open-weights reasoning models with Ollama.
since_version: v1.0.0
verified_version: v2.33.0
last_verified: 2026-12-20
---

# Zero-Cloud Sovereign Operations: Local LLMs

Investigative journalists, corporate internal audit teams, and legal researchers often audit confidential whistleblower records, pre-publication drafts, or privileged filings that **can never be transmitted to third-party cloud AI APIs**.

Credence supports **100% Zero-Cloud, Air-Gapped Local Inference** using open-weights models executed locally through **Ollama**.

> [!IMPORTANT]
> **Empirical `v2.32.0` Calibration Finding — Use Reasoning Models (and Know Their Current Limits):** Credence scores articles on a `0.0–100.0` suspicion scale (`<= 15.0` `CLEAN`, `<= 40.0` `LOW_SUSPICION`, `<= 70.0` `SUSPICIOUS`, `> 70.0` `DECEPTIVE`). In our 6-model Colab GPU benchmark ([`tournament_v2_32_open_weights.json`](https://github.com/artibyrd/credence/blob/main/data/benchmarks/tournament_v2_32_open_weights.json)), every non-reasoning open-weights model from `8B` to `70B` (`llama3.1:8b`, `gemma3:12b`, `qwen2.5:14b`, `gemma3:27b`, and `llama3.3:70b-instruct-q3_K_M`) passed verbatim quote grounding yet falsely flagged `5/6` to `6/6` legitimate investigative control articles above `40.0` by cherry-picking real sentences out of context. Reasoning-distilled **`ollama/deepseek-r1:14b`** performed dramatically better (scoring NPR `0.0 CLEAN` and The Markup `11.0 CLEAN`, Spearman $\rho = 0.5552$ against our calibrated cloud frontier baseline, `gemini-4-hydrogen`), **though it still falsely flagged `2/6` investigative controls** (ProPublica `75.1` and one Markup piece `71.9`, versus `0/6` for `gemini-4-hydrogen`). Treat `deepseek-r1:14b` as a human-reviewed sovereign baseline—not an unsupervised replacement for frontier reasoning. See [The Grounding Paradox](/blog/the-grounding-paradox-open-weights-on-real-news) for the full breakdown.

---

## 1. Empirically Verified Hardware & Model Tiers

| Hardware Configuration | Recommended Model Target | Verified Performance & Role |
| :--- | :--- | :--- |
| **16–24 GB VRAM GPU (RTX 4080/4090, L4) or 32 GB Apple Silicon** | **`deepseek-r1:14b`** (`Q4_K_M`, ~9.0 GB) | **Verified Minimum Baseline:** Separated target advertorials (mean `57.72`, higher = more red flags) from reputable investigative controls (mean `34.23`, `2/6` false flags `> 40.0`). Timed on NVIDIA L4 (`24 GB`): `20.0s` P50 single-pass synthetic; **`~3.2 min` (`193.7s`) P50** for a full 15-call multi-cluster audit *(32 GB Apple Silicon unified memory fits the same weights comfortably with similar multi-minute real-article wall time; on 16 GB GPUs, drop `OLLAMA_CONTEXT_LENGTH` to `8192` to stay 100% GPU resident)*. |
| **32–48 GB VRAM GPU (A100-40GB, 2× RTX 3090/4090) or 64 GB+ Mac Studio** | **`deepseek-r1:14b`** *(calibrated today)* or `deepseek-r1:32b` *(upcoming real-news calibration)* | Use `deepseek-r1:14b` for immediate calibrated operation; avoid unsupervised non-reasoning `gemma3:27b` or `llama3.3:70b`, as both falsely flagged `6/6` investigative controls. |
| **Air-Gapped CPU-Only Workstation** | `credence evaluate "$(cat draft.txt)" --profile offline` | Deterministic `$0.00` structural regex heuristics with zero LLM calls, capped at a `25%` report confidence ceiling (separate from the `0–100` suspicion score) so regex scans never masquerade as full semantic reasoning. *(CPU-only users can skip Section 2 completely.)* |

---

## 2. Install Credence & Tune Ollama for Multi-Cluster Audits

First, install Credence following the [Quickstart Guide](/docs/quickstart). For strictly air-gapped machines with zero internet access, pre-build a binary wheelhouse on a connected staging host matching the target OS, CPU architecture, and Python 3.12 minor version (`pip wheel . -w ./wheelhouse` inside the Credence repo), transfer `./wheelhouse`, and install offline with `pip install --no-index --find-links=./wheelhouse credence` (avoiding PEP 517 online build-isolation lookups).

A full Credence evaluation dispatches 14 thematic taxonomy clusters plus 1 satire pass (**15 calls per article**). Because `OllamaProvider` enforces a 60-second HTTP read timeout per call and the CLI dispatches clusters concurrently, running Ollama with its default `OLLAMA_NUM_PARALLEL=1` queues calls behind a single slot and triggers timeouts on longer articles. Always keep **`OLLAMA_NUM_PARALLEL=2`** (or `4` on `24 GB+` VRAM) and **`100% GPU`** residency; for very long multi-thousand-word articles on slower local reasoning models, programmatic batch runs using `_MeteredReplayProvider(OllamaProvider(...), concurrency=2)` (see the [Colab GPU Benchmarking Cookbook](/docs/cookbooks/colab-gpu-open-weights-benchmarking)) cap client-side concurrency cleanly to prevent tail-call timeouts.

### Step 2a: Install Ollama

**Linux** (on bare containers, install `zstd` and `pciutils` first so GPU detection succeeds):

```bash
sudo apt-get update -qq && sudo apt-get install -y -qq zstd pciutils
curl -fsSL https://ollama.com/install.sh | sh
```

**macOS (Apple Silicon):**

```bash
brew install ollama
```

*(For strictly air-gapped Linux hosts, transfer the official Ollama Linux `.tgz` release archive—which bundles both the `ollama` binary and GPU runner libraries under `/usr/local/lib/ollama/`—extract it with `sudo tar -C /usr/local -xzf ollama-linux-amd64.tgz`, and copy the pulled model directory from your staging host to `~/.ollama/models/` [or `/usr/share/ollama/.ollama/models/` if you create a `systemd` unit]. Because the `.tgz` archive does not install `ollama.service`, launch it using the foreground `ollama serve` command below.)*

### Step 2b: Configure Parallelism, Flash Attention & Quantized KV Cache

**Linux (`systemd` via `install.sh`):** The Linux installer auto-starts `ollama.service` on port `11434`. Run `sudo systemctl edit ollama`, add a `[Service]` override block, and run `sudo systemctl restart ollama`:

```ini
[Service]
Environment="OLLAMA_HOST=127.0.0.1:11434"
Environment="OLLAMA_NUM_PARALLEL=2"
Environment="OLLAMA_FLASH_ATTENTION=1"
Environment="OLLAMA_KV_CACHE_TYPE=q8_0"
Environment="OLLAMA_CONTEXT_LENGTH=12288"
```

**macOS / Air-Gapped `.tgz` / Containers (manual foreground server):** Quit any running Ollama app or daemon first so port `11434` is free, then run `ollama serve` in **Terminal 1** (keep it running and run Step 2c and Section 3 in **Terminal 2**):

```bash
OLLAMA_HOST=127.0.0.1:11434 \
OLLAMA_NUM_PARALLEL=2 \
OLLAMA_FLASH_ATTENTION=1 \
OLLAMA_KV_CACHE_TYPE=q8_0 \
OLLAMA_CONTEXT_LENGTH=12288 \
ollama serve
```

*(Use `OLLAMA_CONTEXT_LENGTH=12288` for `<=14B` models on 24 GB+ GPUs; drop `OLLAMA_CONTEXT_LENGTH` to `8192`—keeping `OLLAMA_NUM_PARALLEL=2`—on 16 GB GPUs or for `27B`–`70B` models on 40 GB GPUs.)*

### Step 2c: Pull the Calibrated Baseline Model

```bash
ollama pull deepseek-r1:14b
```

---

## 3. Configure Credence, Verify Local Wiring & Run Air-Gapped Audits

Export `CREDENCE_LLM_PROVIDER`, `OLLAMA_BASE_URL` (using `OLLAMA_BASE_URL` with `http://127.0.0.1:11434` avoids colliding with Ollama server's own bare `OLLAMA_HOST=127.0.0.1:11434` variable and eliminates IPv4/IPv6 `localhost` mismatches), and `OLLAMA_MODEL`—or place the same three lines in a local `.env` file in your working directory to persist them across shells. *(If running from a Poetry source checkout instead of a global install, prefix `credence` commands with `poetry run`.)*

```bash
export CREDENCE_LLM_PROVIDER=ollama
export OLLAMA_BASE_URL=http://127.0.0.1:11434
export OLLAMA_MODEL=deepseek-r1:14b

# 1. Confirm local Ollama is reachable and has deepseek-r1:14b installed on disk
curl -sf http://127.0.0.1:11434/api/tags | grep -q deepseek-r1:14b && echo "Ollama ready"

# 2. Check active Credence cost profile and inspect your local on-disk Ed25519 key
# (Note: `credence key show` reads or creates data/node_identity.key relative to your current
# working directory; audit signing also supports in-memory CREDENCE_NODE_KEY_PEM in headless runs.)
credence profile list
credence key show
```

*(Note: `credence profile list` displays your active profile's token-governor ceilings and headroom; when `CREDENCE_LLM_PROVIDER=ollama` and `OLLAMA_MODEL` are set, Credence's `resolve_compatible_model_id` guard isolates Ollama from cloud defaults so Gemini model IDs never leak to your local server.)*

Choose the subcommand that matches your source:
- Use **`credence evaluate`** for **100% air-gapped local text**—passing a raw text string or `"$(cat sensitive-draft.txt)"` as the positional argument (zero outbound network calls).
- Use **`credence audit`** to fetch a webpage URL locally and audit it using only your local Ollama daemon (both subcommands support `--format json`).

```bash
# Option A — 100% air-gapped audit of a local draft or transcript (zero network I/O)
# Runs ~3 min on a full-length article; stdout emits the signed RFC 8785 JSON receipt
# containing suspicion_score, classification, violations[], and node_signature
credence evaluate "$(cat sensitive-draft.txt)" --profile balanced --format json > audit_receipt.json

# Verify the Ed25519 cryptographic signature offline (exits 0 on valid signature)
credence verify audit_receipt.json

# Option B — Fetch a webpage URL locally and audit it using only your local Ollama daemon
credence audit https://example.com/article --profile balanced
```

**During an audit** (in a second terminal) or within Ollama's 5-minute `keep_alive` window right after it finishes, confirm **100% GPU residency**:

```bash
ollama ps
```

Verify the `PROCESSOR` column reports `100% GPU`. If it shows partial CPU offload (for example, `70%/30% CPU/GPU`), lower `OLLAMA_CONTEXT_LENGTH` to `8192` and restart Ollama rather than reducing `OLLAMA_NUM_PARALLEL` below `2`.

> [!TIP]
> **What `--profile` controls locally:** With Ollama pinned via `OLLAMA_MODEL`, `--profile balanced` vs. `--profile ultra` controls token-governor ceilings and whether deep verification triggers a second escalation pass (`enable_deep_verification=True` on `ultra`). Prefer `--profile balanced` on local GPUs to avoid doubling per-article inference time (or use `--profile offline` to bypass Ollama entirely).

---

## 4. Total Air-Gap Isolation Guarantee

When configured for local Ollama inference:
- **Zero Outbound LLM API Calls:** All tokenization, reasoning, and rule evaluation stay strictly inside local VRAM or Apple Unified Memory.
- **Local Ed25519 Custody:** Private keys stay on disk at `data/node_identity.key` (relative to your working directory) or in memory via `CREDENCE_NODE_KEY_PEM` (raw multi-line PEM content; see [Worker Key Custody](/docs/cookbooks/worker-key-custody-and-migration)). Every audit produces an RFC 8785 canonical JSON receipt verifiable offline via `credence verify <receipt.json>`.
- **Strict Verbatim Grounding ($G_{\text{emitted}} = 1.0000$):** Every cited violation quote is verified character-for-character against the captured source text before emission ([`inv-verbatim-grounding`](/docs/invariants#inv-verbatim-grounding)), and defensive JSON parsing drops malformed or null citations from quantized weights without crashing the audit pass.

---

## 5. Offline Developer Verification & Next Steps

If you are working inside a local Credence source checkout with Poetry installed, run the hermetic adapter and parser tests offline:

```bash
poetry run pytest tests/unit/pipeline/test_adapters.py tests/unit/pipeline/test_subagents.py -v
```

- Want to benchmark a newer open-weights drop (such as `deepseek-r1:32b` or `qwen3`) without buying a local GPU? Follow the [Cookbook: Zero-API-Spend Open-Weights Benchmarking on Google Colab GPUs](/docs/cookbooks/colab-gpu-open-weights-benchmarking).
- Need to exchange signed receipts across physically air-gapped machines? See [Air-Gapped Truth Bundles](/docs/tutorials/07-air-gapped-and-adhoc-mesh).
