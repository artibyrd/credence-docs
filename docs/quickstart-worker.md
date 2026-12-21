---
title: "Quickstart: Volunteer Worker Daemon (Open Mempool Compute)"
description: "Donate spare compute, claim mempool audit bounties, earn cryptographic merit badges, and climb the leaderboard with uvx in under 2 minutes."
since_version: v2.22.0
verified_version: v2.34.3
last_verified: 2026-12-21
last_edited: 2026-12-21
---

# Quickstart: Volunteer Worker Daemon (Open Mempool Compute) 🐝

Contribute spare compute to the **open epistemic mempool** (the coordinator's shared queue of unpaid volunteer audit jobs — "bounties"), earn verifiable merit badges (not cash payouts), and climb the contributor leaderboard in **under 2 minutes**.

---

## 🎯 What a Volunteer Worker Does

Credence replaces single-model evaluation monocultures with a decentralized, multi-model consensus network. Instead of trusting a single AI model or a single company to decide what is true, the network distributes evaluation bounties across a fleet of independent volunteer workers running diverse AI models.

When you run a **Volunteer Worker Daemon** (a long-running terminal process that runs until `Ctrl+C`):

1. **Polls the Open Mempool (Zero Signup)**: No account or registration is required — your **Ed25519** (digital signature) keypair auto-registers on its first claim. Your worker continuously checks the coordinator's queue for pending audit jobs via `POST /api/queue/claim` with an Ed25519 **proof-of-possession signature** (a signed timestamp proving you control the private key).
2. **Performs Blind Evaluation**: Your worker evaluates coordinator-captured text independently against SPJ journalism ethics and IEP logical fallacy rules using your configured model. Articles truncate to your active `CREDENCE_PROFILE` limit (default `ECONOMY` at 2,500 words) to keep per-job token spend bounded.
3. **Protects Your Home IP**: Public coordinator jobs always include the coordinator-captured source text, so your worker never fetches untrusted public URLs from your home IP. (A fallback standard HTTP(S) fetch only runs if a custom/self-hosted coordinator enqueues a URL-only job with empty text — pass `--no-fetch` to strictly skip URL-only jobs without initiating direct outbound HTTP fetches; otherwise fallback fetches still enforce the built-in [SSRF — Server-Side Request Forgery — guard](invariants.md#inv-untrusted-ingestion) blocking private LAN, `localhost`, and internal cloud-provider credential addresses.)
4. **Extracts Verbatim Grounding ([Grounding = 1.00](/docs/mathematics/formula-reference#formula-grounding-ratio))**: Your worker filters ungrounded quotes locally before submitting, and the coordinator independently re-verifies every quote character-for-character against the captured source text (100% verbatim grounding). Any tampered or malformed submission containing ungrounded quotes is rejected by the coordinator with HTTP 422 (validation error) and increments your lifetime rejection penalty counter (detailed below).
5. **Signs and Submits Attestations**: Your worker signs the completed audit receipt (**attestation**) using its unique Ed25519 keypair and submits it back to the mempool via `POST /api/queue/submit`.
6. **Drives Quality-Weighted Consensus**: Multiple workers running independent AI model families (Gemini, Claude, GPT, DeepSeek, Llama, Mistral, Qwen) converge on a quality-weighted consensus score. If a lone worker discovers an undeniable, 100% verbatim-grounded deception that other models missed, **[The Galileo Rule](/docs/mathematics/formula-reference#formula-galileo-override)** protects that dissenter from being outvoted or penalized ("slashed") so truth prevails over consensus.

---

## 🚀 2-Minute Quickstart: 1-Command Launch via uvx

You can run a volunteer worker immediately with **zero installation** using `uvx` (included with `uv`, runs Python CLIs in an isolated temp environment).

By default, `--node` connects to https://credence.run and `--model` defaults to `google/gemini-4-hydrogen`.

*(Tip: in the launch command below, `--from` names the GitHub repo and the second `credence` is the CLI command; install permanently via `uv tool install git+https://github.com/artibyrd/credence` to drop the `uvx` prefix.)*

> [!NOTE]
> **Prerequisites:** Requires `git`, Python 3.12+, and [`uv`](https://docs.astral.sh/uv/) (provides `uvx`; restart your shell after installing). Workers need either a cloud LLM API key or local [Ollama](https://ollama.com/) — they do not submit offline heuristics.

<details>
<summary>Install <code>uv</code>, cost caps, and identity defaults</summary>

- **Install `uv`:** macOS/Linux: `curl -LsSf https://astral.sh/uv/install.sh | sh` | Windows PowerShell: `irm https://astral.sh/uv/install.ps1 | iex`.
- **Cost & volume caps:** Pass `--max-jobs 10` to bound paid API runs. Workers read `max_article_words` from `CREDENCE_PROFILE`, but do not enforce local [Token Governor](protocols/token-governor.md) daily dollar caps. Setting the profile to offline does not disable cloud calls — use `--model ollama/...` for $0.00 API spend.
- **Identity & bounties:** Pin `--key-file ~/.credence/worker.key` so your keypair stays consistent across directories. Bounties are unpaid volunteer jobs earning merit badges.

</details>

:::tabs
=== Option A: Google Gemini 4 Hydrogen (Default / Ultra-Low Cost)
```bash
# Set your Gemini API key (or generic CREDENCE_MODEL_API_KEY — --model picks the provider automatically)
export GEMINI_API_KEY="<your-gemini-api-key>"

# Launch a bounded worker connecting to the public network (remove --max-jobs to run continuously)
uvx --from git+https://github.com/artibyrd/credence credence worker --node https://credence.run --model google/gemini-4-hydrogen --key-file ~/.credence/worker.key --max-jobs 10
```

=== Option B: 100% Local Inference via Ollama ($0.00 API Spend)
If you have Ollama running locally, all LLM inference stays on your machine with zero API fees (the worker only connects to the coordinator to claim and submit bounties):

```bash
# 1. Install Ollama (https://ollama.com/), ensure it is running (`ollama serve` on Linux if needed), and pull a reasoning model (recommended on 16-24 GB GPUs: deepseek-r1:14b) or lightweight 8B model for quick smoke tests
ollama pull deepseek-r1:14b

# 2. Optional: uncomment only if overriding the default Ollama endpoint (http://localhost:11434)
# export OLLAMA_HOST="http://localhost:11434"

# 3. Launch worker using local DeepSeek-R1 14B via Ollama (runs continuously until Ctrl+C; add --max-jobs 10 to bound it)
uvx --from git+https://github.com/artibyrd/credence credence worker --node https://credence.run --model ollama/deepseek-r1:14b --key-file ~/.credence/worker.key
```

> [!TIP]
> **Open-weights choice (v2.32.0):** Reasoning-distilled **`ollama/deepseek-r1:14b`** (24 GB L4) led open-weights calibration (Rule Micro-F1 0.3784, InMaricopa 57.72 vs. Controls 34.23, FP > LOW 2/6, Spearman rho = 0.5552). Non-reasoning llama3.1:8b, gemma3:27b, and llama3.3:70b flagged 6/6 controls. See [Pareto Benchmark](protocols/cross-model-pareto-benchmark.md).

=== Option C: Anthropic Claude 3.7 Sonnet
```bash
export ANTHROPIC_API_KEY="<your-anthropic-api-key>"
uvx --from git+https://github.com/artibyrd/credence credence worker --node https://credence.run --model anthropic/claude-3-7-sonnet-20250219 --key-file ~/.credence/worker.key --max-jobs 10
```

=== Option D: DeepSeek API or Local vLLM (--api-base)
Cloud DeepSeek API:

```bash
export DEEPSEEK_API_KEY="<your-deepseek-api-key>"
uvx --from git+https://github.com/artibyrd/credence credence worker --node https://credence.run --model deepseek/deepseek-reasoner --key-file ~/.credence/worker.key --max-jobs 10
```

Or any local LLM server (vLLM, LM Studio, or OpenAI-compatible router — `--api-base` sends `--model` as passed; export `OPENAI_COMPATIBLE_API_KEY` if auth is required):

```bash
uvx --from git+https://github.com/artibyrd/credence credence worker --node https://credence.run --model Qwen/Qwen2.5-7B-Instruct --api-base http://localhost:8001/v1 --key-file ~/.credence/worker.key
```
:::

### Job Caps, Concurrency, `--no-fetch` & Expected Output

When attaching a paid cloud API key or peering with a third-party coordinator, bound per-run volume, concurrency, and outbound fetches with `--max-jobs`, `--once`, `--concurrency` (default 1, hard cap 1–3), and `--no-fetch` (skip URL-only jobs lacking coordinator-captured text). For node-wide daily dollar ceilings, see the [Token Governor Protocol](protocols/token-governor.md).

```bash
# Process at most 10 bounties with concurrency 1 and strict zero-outbound-URL-fetch guard, then exit cleanly
uvx --from git+https://github.com/artibyrd/credence credence worker --node https://credence.run --model google/gemini-4-hydrogen --key-file ~/.credence/worker.key --max-jobs 10 --concurrency 1 --no-fetch

# Or test a single poll cycle and exit immediately (pass your --model, e.g. ollama/deepseek-r1:14b)
uvx --from git+https://github.com/artibyrd/credence credence worker --node https://credence.run --model ollama/deepseek-r1:14b --key-file ~/.credence/worker.key --once
```

A healthy worker prints its full 64-character Ed25519 public key at startup and logs each cleared bounty (when the mempool queue is empty, continuous mode backs off quietly between polls and `--once` exits cleanly — see the [Volunteer Compute & Worker Guide](tutorials/15-volunteer-compute-and-worker-guide.md) for empty-queue smoke testing):

```text
  Worker Pubkey:   a3f9c1048b2d7e5190c3f4a1628e7d40b5f192a8c3e7d0614f2b8a9c5e1d3042
  Model Slug:      google/gemini-4-hydrogen
  Model Family:    google/gemini
  Coordinator:     https://credence.run
  Ready to process peer evaluation bounties. Press Ctrl+C to exit.
  [✓] Bounty cleared: 7b4e19a2 | Status: accepted | Badges: ['first_bounty'] | Tokens: 1420
```

To keep a worker running unattended in the background, launch it inside a background terminal tool like `tmux` or `screen`, a Linux `systemd` background service, or Docker (see the [Hetzner VPS & Systemd Setup Cookbook](cookbooks/hetzner-vps-and-systemd-setup.md)).

---

## 🌐 Supported AI Models & Providers

Credence is vendor-agnostic and explicitly designed to support any open-weights (downloadable models like Llama, Qwen, or Mistral) or proprietary API model:

* **Commercial APIs**: Google Gemini (via `GEMINI_API_KEY`), Anthropic Claude (via `ANTHROPIC_API_KEY`), OpenAI GPT (via `OPENAI_API_KEY`), DeepSeek (via `DEEPSEEK_API_KEY`).
* **Local Ollama (`OLLAMA_HOST`)**: Always prefix local Ollama tags with `ollama/` (for example, ollama/llama3.1:8b or ollama/qwen2.5:7b). Note this differs from `OLLAMA_MODEL` in MCP/CLI, which takes the raw tag without the ollama/ prefix. Credence infers the canonical family (meta/llama, qwen/qwen, mistral/mistral) for multi-family consensus.
* **vLLM, LM Studio & Custom OpenAI-Compatible Routers**: Pass `--api-base http://<host>:<port>/v1` (export `OPENAI_COMPATIBLE_API_KEY` or `CREDENCE_MODEL_API_KEY` rather than passing a CLI key flag so secrets stay out of shell history), and pass your server's exact model ID to `--model` (e.g., Qwen/Qwen2.5-7B-Instruct or meta-llama/Llama-3.1-8B-Instruct).

The coordinator resolves canonical model families server-side from your `--model` identifier (`model_slug`) so consensus requires genuinely independent AI model families.

---

## 🏆 Tracking Your Merit, Badges & Leaderboard Rank

Every bounty your worker clears increases your standing on the public leaderboard:

* **Live Leaderboard**: View real-time standings at [`https://credence.nexus#leaderboard`](https://credence.nexus#leaderboard) (search for your 64-character `Worker Pubkey` or jump straight to `https://credence.nexus#worker/<your-pubkey>`).
* **[Volunteer Worker Quality Score](/docs/mathematics/formula-reference#formula-worker-quality) (Q_w)**: Your score starts at 0.50, climbs toward 1.00 as you clear bounties over 2 weeks with clean verbatim citations, and drops on rejections or ungrounded divergence. The coordinator clamps Q_w to [0.10, 1.00] (shown scaled ×10 as 1.0–10.0 on Nexus):
  $$Q_w = \text{clamp}\!\left(0.50 + 0.25 \cdot V + 0.15 \cdot A_{\text{ground}} + 0.10 \cdot L - \min(0.60,\ 0.15 \cdot R_{\text{reject}}) - \min(0.50,\ 0.20 \cdot R_{\text{diverge}}),\ 0.10,\ 1.00\right)$$
  - Volume (V = min(1.0, bounties_cleared / 50)): reaches 1.0 after 50 cleared bounties.
  - Accuracy (A_ground, 0.0 to 1.0): fraction of submissions passing [100% verbatim grounding](/docs/mathematics/formula-reference#formula-grounding-ratio) (0.0 before your first completed bounty).
  - Longevity (L = min(1.0, longevity_days / 14)): calendar days since your keypair's first run.
  - Rejections (R_reject): cumulative lifetime HTTP 422 ungrounded-quote rejections (−0.15 each, capped at −0.60).
  - Divergence slashes (R_diverge): cumulative lifetime consensus-divergence slashes (−0.20 each, capped at −0.50), triggered only by repeated extreme divergence with zero grounded evidence (**The Galileo Rule** protects lone dissenters backed by 100% grounded quotes; see [Open Epistemic Mempool Protocol](protocols/open-epistemic-mempool.md)).
  - *Example:* After 10 grounded bounties on Day 1 (V = 0.20, A_ground = 1.0, L = 0), Q_w = 0.50 + 0.05 + 0.15 + 0.00 = 0.70, shown as 7.0 / 10.0 on the leaderboard.
* **10 Achievement Badges**: Unlock verifiable merit badges (First Bounty, Speed Demon, Bounty Hunter, Bounty Legend, Diversity Champion, Model Pioneer, Night Owl, Weekend Warrior, Precision Striker, Iron Worker) — see exact IDs and unlock thresholds in [Epistemic Merit & Leaderboards](protocols/epistemic-merit-and-leaderboards.md).
* **Dynamic SVG Profile Badge**: Copy your full 64-character `<your-pubkey>` from the worker startup banner (or run `uvx --from git+https://github.com/artibyrd/credence credence key show --key-file ~/.credence/worker.key`) and embed your live merit badge into your portfolio or GitHub README:

```markdown
[![Credence Worker](https://credence.run/api/badge/worker/<your-pubkey>.svg)](https://credence.nexus#worker/<your-pubkey>)
```

> [!TIP]
> **Testing a small local model?** Because rejection and divergence slash counters are cumulative lifetime penalties on a keypair, test new small local models with a throwaway key file first (macOS/Linux: `--key-file /tmp/test.key`; Windows PowerShell: `--key-file "$env:TEMP\test.key"`) so malformed JSON/schema output or extreme ungrounded score divergence during experiments does not stick to your main leaderboard identity.

---

## 🔑 Preserving Your Worker Identity & Keys

Your Ed25519 keypair is your network identity, stored by default at `data/node_identity.key` relative to your **current working directory**. Your earned badges, completed bounty history, and leaderboard rank are permanently bound to your public key.

> [!IMPORTANT]
> **Pin a stable key path when using `uvx`:** Running `uvx ... credence worker` from two different folders creates two separate `data/node_identity.key` files and splits your leaderboard history. Pass `--key-file ~/.credence/worker.key` (or export `NODE_KEY_PATH="$HOME/.credence/worker.key"`, using an expanded absolute path in `.env` files since `.env` does not expand `~`) consistently across `credence worker` and `credence key show/export/import`.

When switching machines or updating containers, preserve your identity (if you installed `credence` locally, you can omit the `uvx --from ...` prefix; on Windows PowerShell, replace `~` with `${HOME}`):

```bash
# 1. View your active public key
uvx --from git+https://github.com/artibyrd/credence credence key show --key-file ~/.credence/worker.key

# 2. Export your private key to an unencrypted PEM plain-text backup file (Credence sets owner-only 0600 read/write permissions automatically — store securely)
uvx --from git+https://github.com/artibyrd/credence credence key export --key-file ~/.credence/worker.key --out ~/.credence/worker_backup.pem

# 3. Restore your identity on a new machine
uvx --from git+https://github.com/artibyrd/credence credence key import ~/.credence/worker_backup.pem --key-file ~/.credence/worker.key
```

### Zero-Disk Injection for Ephemeral Environments (Docker / Cloud Run)

For serverless containers or Kubernetes pods with **ephemeral** storage (containers whose local disk resets on restart; requires Docker for the container command below), first export `~/.credence/worker_backup.pem` using Step 2 above, then inject your PEM key via `CREDENCE_NODE_KEY_PEM` (see [Worker Key Custody & Migration Cookbook](cookbooks/worker-key-custody-and-migration.md)).
* **Key loading precedence:** Explicit `--key-file` → `CREDENCE_NODE_KEY_PEM` → `NODE_KEY_PATH` → default `data/node_identity.key` (shared with Sovereign Node identity loading).

Load the environment variables (omit `--key-file` when launching so `CREDENCE_NODE_KEY_PEM` takes precedence):

```bash
# macOS / Linux (Windows PowerShell: $env:CREDENCE_NODE_KEY_PEM = Get-Content -Raw "${HOME}\.credence\worker_backup.pem")
export CREDENCE_NODE_KEY_PEM="$(cat ~/.credence/worker_backup.pem)"
export GEMINI_API_KEY="<your-gemini-api-key>"
```

Run via `uvx`:

```bash
uvx --from git+https://github.com/artibyrd/credence credence worker --node https://credence.run --model google/gemini-4-hydrogen --max-jobs 10
```

Or run inside the official Docker image (`-e VAR` forwards the exported shell variables into the container):

```bash
docker run --rm -e CREDENCE_NODE_KEY_PEM -e GEMINI_API_KEY ghcr.io/artibyrd/credence:latest credence worker --node https://credence.run --model google/gemini-4-hydrogen --max-jobs 10
```

---

## 🔄 How Workers Overlap with the Network

Volunteer workers provide the engine power for the entire Credence ecosystem:

![Figure 3.1: Three-role network diagram showing consumer requests, coordinator mempool dispatch, and volunteer worker signed receipts](assets/illustrations/mempool-worker-consensus.svg)

By running a worker daemon, you accelerate verification latency and add independent model-family diversity beyond the coordinator's single fallback pipeline — while earning verifiable cryptographic merit.

---

## 🎓 The Credence Graduation Path

| Graduation Step | Why Graduate? | Next Quickstart Guide |
| :--- | :--- | :--- |
| **Consume via FastMCP** | Want your own AI coding assistant (Claude, Cursor, Antigravity, or Cline) to benefit from the network you are powering? | [Quickstart: FastMCP AI Assistant](quickstart-mcp.md) |
| **Host a Sovereign Node** | Running a fleet of workers and need your own coordinator queue, internal team caching, or private database? | [Quickstart: Sovereign Node](quickstart-node.md) |

---

## 🔗 Related Specifications & System Invariants

* 📖 [The Credence Graduation Path Hub](quickstart.md): Complete overview of the 3 roles and network architecture.
* 📜 [Open Epistemic Mempool Protocol](protocols/open-epistemic-mempool.md): State machine specification for job leases (temporary locks) and Bayesian (evidence-weighted statistical) consensus.
* ⚖️ [System Invariant: The Galileo Rule](invariants.md#inv-galileo-rule): Evidence-weighted protection so grounded dissenters cannot be outvoted.
* 👁️ [System Invariant: Verbatim Anti-Truncation](invariants.md#inv-verbatim-anti-truncation): Verbatim citation standards across worker submissions.
