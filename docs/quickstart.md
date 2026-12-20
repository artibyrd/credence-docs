---
title: "The Credence Graduation Path & Quickstart Directory"
description: "Explore the 3 ways to use Credence and follow the progressive graduation path from MCP AI assistant to volunteer worker to sovereign coordinator node."
since_version: v1.0.0
verified_version: v2.30.0
last_verified: 2026-12-19
---

# The Credence Graduation Path & Quickstart Directory 🧭

Welcome to Credence! Because Credence works both as an easy AI assistant fact-checker (zero coding required) and as a decentralized **epistemic** (truth-verification) network, different people start at different layers.

Rather than forcing one huge setup guide, Credence provides **three focused quickstarts** connected by a progressive **Graduation Path** (command-line [CLI], Interactive Terminal Dashboard [TUI], and Browser Web Viewer interfaces also work independently):

![Figure 1.1: Stepped graduation path escalating from in-editor FastMCP consumption to multi-model volunteer worker compute to self-hosted sovereign mesh coordination](assets/illustrations/the-credence-graduation-path.svg)

1. **Consume: MCP AI Assistant (<60s — No coding required)** — *"Start by connecting your AI assistant."* Connect Google Antigravity, Claude Desktop, Cursor, or Cline over standard **MCP (Model Context Protocol — an open plugin standard letting AI assistants call external tools)** with no accounts and zero downloads in Antigravity, Cursor, Cline, and paid Claude Desktop plans *(free Claude Desktop plans need a quick free Node.js helper install; Credence's server is built on FastMCP 2.0, so any standard MCP app works without extra plugins)*. Give your assistant fact-checking tools and an optional automatic **Epistemic Brake** ("pause and check" rule) to verify web articles before trusting them.
2. **Contribute: Volunteer Worker (<2m — Terminal users)** — *"Not getting audits fast enough? Help power the network."* Run `credence worker` (a long-running background program — or **daemon** — in your terminal that runs until `Ctrl+C`) to claim unpaid volunteer audit jobs ("bounties") from the **mempool** (shared job queue), earn cryptographic merit badges (not cash payouts), and speed up network verification using a cloud AI model (**LLM**) **API key** (a pay-as-you-go developer access key from an AI provider like Gemini or Claude) or local [Ollama](https://ollama.com/) (a free tool for running open-source AI models on your computer).
3. **Host & Coordinate: Sovereign Node (<5m — Teams & self-hosters)** — *"Have a team running lots of audits? Host your own node."* Spin up a full **sovereign** (self-hosted, independent) coordinator node to manage team queues, customize rules, and control network sync — including strictly air-gapped (completely offline) deployments (see the [Node Quickstart](quickstart-node.md)).

> [!TIP]
> **Just want to add Credence to Google Antigravity, Claude, or Cursor with zero terminal commands?** Click **[Open MCP Client Quickstart](quickstart-mcp.md)** right here (or under Card 1 below) — Tier 1 (**Free Cloud MCP — Remote Mode**) requires **no coding tools or accounts** (just paste one link — zero downloads in Antigravity, Cursor, Cline, and paid Claude Desktop plans; free Claude Desktop plans need a quick free Node.js helper install). Tiers 2 and 3 (and **Private Local Mode**, which runs directly in the background on your own computer — called `stdio`) are optional advanced modes using command-line tools (`uv`, Docker, or `poetry` + `just`), each explained in its own guide.

---

## 🚀 Choose Your Quickstart Guide

Jump directly to the setup guide that matches your immediate goal:

### ⚡ 1. MCP AI Assistant *(Zero Coding Required)*
* **Persona**: Anyone using Google Antigravity, Claude Desktop, Cursor, or Cline (no coding experience needed), plus researchers and developers
* **Interface**: Google Antigravity, Claude Desktop, Cursor, Cline
* **Setup Time**: **< 60 Seconds**
* **Primary Goal**: Real-time fact-checking and hallucination defense (catching made-up facts and fake citations) inside your AI app — **Free Cloud MCP (Remote Mode)** at `https://mcp.credence.run/mcp` (zero install in Antigravity, Cursor, Cline & paid Claude plans; quick free Node.js helper on free Claude plans), or optional **Private Local Mode (`stdio`)** running directly on your own computer.
* **Quickstart Guide**: → **[Open MCP Client Quickstart](quickstart-mcp.md)**

### 🐝 2. Volunteer Worker Daemon *(Background Helper Program)*
* **Persona**: Community Contributors, Homelab Operators, Model Enthusiasts
* **Interface**: Background terminal program (`credence worker`)
* **Setup Time**: **< 2 Minutes**
* **Primary Goal**: Let your computer help check articles (using local Ollama or cloud AI model APIs), clear unpaid volunteer audit jobs (mempool bounties), and climb the leaderboard.
* **Quickstart Guide**: → **[Open Volunteer Worker Quickstart](quickstart-worker.md)**

### 🏛️ 3. Sovereign Node & Coordinator
* **Persona**: Engineering Teams, Sysadmins, Sovereign Organizations
* **Interface**: Self-hosted server, web API, and local browser Admin Dashboard (`/credence.nexus/#admin`)
* **Setup Time**: **< 5 Minutes**
* **Primary Goal**: Full-stack sovereign hosting, team mempool coordination, and configurable peer-to-peer (P2P) node sharing (supports air-gapped mode).
* **Quickstart Guide**: → **[Open Sovereign Node Quickstart](quickstart-node.md)**

---

## 🌐 How the Three Roles Overlap in the Network

When you connect to **Free Cloud MCP (Remote Mode)** — or your own self-hosted coordinator — the Credence network operates through the cooperative interaction of these three roles (by contrast, **Private Local Mode (`stdio`)** checks links directly on your own computer using your local **cache** [saved past results] and configured AI model [LLM] or built-in pattern-matching **heuristics**):

![Figure 1.2: Three-role network diagram showing consumer requests, coordinator mempool dispatch, and volunteer worker signed receipts](assets/illustrations/mempool-worker-consensus.svg)

1. **Consumers Create Demand**: When your AI assistant asks a hosted coordinator over MCP to verify a URL, the coordinator checks its saved results (**cache**) first.
2. **Nodes Manage Coordination**: If the URL has not been audited yet, the coordinator places a rate-limited **Mempool Audit Job** (an unpaid volunteer task requiring a minimum public quorum of 3 workers across at least 2 independent AI model families) on the open mempool and waits up to 25 seconds for consensus to finalize. If quorum is not reached in time (or no volunteer workers are online), remote HTTP MCP callers receive `{"status": "queued", "job_id": "..."}` instead of an unvetted single-worker answer or paid coordinator LLM fallback (poll `credence_get_audit` once consensus finalizes).
3. **Workers Provide Truth**: Distributed volunteer workers across multiple independent AI model families (like Gemini, Claude, GPT, and Llama) claim the job, evaluate the coordinator-captured source text, verify exact verbatim citations (100% grounding ratio, $G=1.00$), and sign the verdict with their **Ed25519** digital signature (a tamper-proof cryptographic stamp).
4. **Consensus Resolves**: The coordinator holds individual signed **Worker Verdicts** in staging until **quorum** (at least 3 independent workers across at least 2 distinct AI model families on public jobs) is reached, so no single unvetted worker can inject a public answer. Once quorum arrives, it combines the passes via quality-weighted consensus (giving more weight to workers with a proven accuracy track record) — with **The Galileo Rule** protecting a lone dissenter backed by exact verbatim quotes from being outvoted or penalized — then returns and archives the finalized signed receipt (**attestation**) in cache for subsequent queries (see [Open Epistemic Mempool Protocol](protocols/open-epistemic-mempool.md)).

---

## 📊 Quickstart Comparison & Decision Matrix

*(Technical comparison — safe to skip if you just want the 60-second Cloud MCP setup in Tier 1.)*

| Dimension | Tier 1: MCP Client | Tier 2: Volunteer Worker | Tier 3: Sovereign Node |
| :--- | :--- | :--- | :--- |
| **Primary Role** | Consumer (Queries truth) | Contributor (Clears volunteer jobs) | Operator (Coordinates network) |
| **Setup Time** | **< 60 Seconds** | **< 2 Minutes** | **< 5 Minutes** |
| **Minimum Hardware** | 0 MB server RAM (Cloud Hosted) / ~150 MB RAM (Advanced private local `stdio` mode) | 256 MB RAM (API worker) / 8 GB RAM or VRAM (local 8B 4-bit quantized Ollama model) | 512 MB RAM + 1 vCPU (standard HTTP(S) mode; 1–2 GB RAM with headless Chromium for JS-heavy pages) |
| **Recommended Hardware** | Any laptop/desktop running an AI app | 2 GB RAM (multiple API worker processes) / 16 GB+ GPU VRAM (14B–32B) or 48 GB+ unified memory (70B 4-bit) | 2 GB RAM + 2 vCPUs + NVMe SSD |
| **Cost to Run** | **Free** (Cloud Hosted or local pattern-matching heuristics; optional LLM API key spend in local `stdio`) | **Free** (Local Ollama) or pennies/audit in LLM API tokens | **Free** (Local/Docker heuristics) or optional LLM API / cloud hosting |
| **Required Keys** | None (Cloud Hosted MCP or local offline heuristics); optional LLM API key / Ollama for private local `stdio` LLM audits | Ed25519 digital signature keypair (Auto-generated) + LLM API key or local Ollama | Operator Bearer token (`CREDENCE_ADMIN_API_KEY`, auto-generated by `just ignite` or chosen by you for Docker) + Node Ed25519 keypair (Auto-generated) + optional LLM API key / Ollama |
| **Launch Command / Endpoint** | Cloud Hosted `https://mcp.credence.run/mcp` (paste into AI app — zero install except a quick free Node.js helper on free Claude plans), or optional private local `stdio` config *(see MCP Quickstart)* | `uvx --from git+https://github.com/artibyrd/credence credence worker --node https://credence.run --model google/gemini-3.8-flash --key-file ~/.credence/worker.key --max-jobs 10` *(needs `GEMINI_API_KEY` or `--model ollama/llama3.1:8b`)* | `git clone https://github.com/artibyrd/credence.git && cd credence && just ignite && just dev` *(requires `poetry` & `just` — binds `0.0.0.0:8000`, see Node Quickstart for localhost-only/offline flags; or use the Docker option in the Node Quickstart)* |
| **Dedicated Guide** | [MCP Quickstart](quickstart-mcp.md) | [Worker Quickstart](quickstart-worker.md) | [Node Quickstart](quickstart-node.md) |

*(Hardware note: `8B 4-bit quantized` refers to a compressed 8-billion-parameter local AI model; `unified memory` means shared CPU/GPU RAM, such as Apple Silicon Macs.)*

---

## 💻 Optional: Quick Command-Line Try (For Terminal Users)

*(No terminal experience? Skip this section — use the 60-second [MCP Quickstart](quickstart-mcp.md) above instead!)*

If you are comfortable with a terminal window and want a standalone CLI audit or interactive terminal dashboard without an AI app:

> [!NOTE]
> - **Prerequisites:** Requires `git`, Python 3.12+, and [`uv`](https://docs.astral.sh/uv/) (which provides `uvx` — macOS/Linux: `curl -LsSf https://astral.sh/uv/install.sh | sh`; Windows PowerShell: `irm https://astral.sh/uv/install.ps1 | iex`; restart your terminal afterward).
> - **Command syntax:** In `uvx --from git+.../credence credence <cmd>`, `--from` names the GitHub repo and the second `credence` is the CLI command name (not a typo).
> - **Run & explore:** `audit` runs `$0.00` offline pattern-matching heuristics if no LLM key is set (expect `0.0 / CLEAN` on `example.com` without an LLM key) and populates the local DB that `tui` displays (press `1`–`9` to switch tabs, `q` or `Ctrl+C` to quit; see the [Auditing Webpages & Text Walkthrough](walkthroughs/01-auditing-webpages-and-text.md)).
> - **Git repo hygiene:** By default these commands create `./data/credence.db` and `./data/node_identity.key` (your auto-generated Ed25519 signing key) in your current directory — run outside a Git repo, or export `DB_PATH` (which automatically derives `DATABASE_URL`) or `DATABASE_URL` along with `NODE_KEY_PATH` below first.

```bash
uvx --from git+https://github.com/artibyrd/credence credence audit https://example.com
uvx --from git+https://github.com/artibyrd/credence credence tui
```

Optional: to store `./data/credence.db` and `./data/node_identity.key` outside a Git repo (Credence auto-creates missing folders; `sqlite+aiosqlite:///` is the local SQLite database URL with `aiosqlite` bundled automatically):

```bash
# macOS / Linux (3 slashes from sqlite+aiosqlite:/// + leading '/' from $HOME = 4 slashes)
export DATABASE_URL="sqlite+aiosqlite:///$HOME/.credence/credence.db"
export NODE_KEY_PATH="$HOME/.credence/node_identity.key"
# Windows PowerShell:
# $env:DATABASE_URL="sqlite+aiosqlite:///C:/Users/<you>/.credence/credence.db"
# $env:NODE_KEY_PATH="C:/Users/<you>/.credence/node_identity.key"
```

---

## 🧭 Next Steps & External References

### 🔗 Related Guides & Playgrounds in Credence
* 🎮 **[Interactive Browser Playgrounds](playground.md)**: Test 12 interactive browser playgrounds (13-node mesh consensus, SimHash-64 spotting copied/reworded articles, Token Governor daily spend limiter, and more) without installing anything.
* 🧭 **[Topic Index & Cheat Sheet](topic-index.md)**: Searchable reference covering all commands, settings, and flags.
* 📖 **[Auditing Webpages & Text Walkthrough](walkthroughs/01-auditing-webpages-and-text.md)**: In-depth guide to interpreting suspicion scores and violation categories.
* 🕸️ **[3-Node Mesh Quickstart](tutorials/05-mesh-quickstart.md)**: Spin up a local P2P gossip (peer-to-peer receipt sharing) mesh in 5 minutes.
* 📜 **[Open Epistemic Mempool Protocol](protocols/open-epistemic-mempool.md)**: Deep dive into the Bayesian (evidence-weighted statistical) consensus engine.

### 📚 Supported AI Apps & Optional Developer Tools
* **AI Apps & MCP (Tier 1)**: [Model Context Protocol Specification](https://modelcontextprotocol.io/) • Google Antigravity • [Claude Desktop Downloads](https://claude.ai/download) • [Cursor Code Editor](https://www.cursor.com/) • Cline (for Visual Studio Code)
* **Terminal & Package Tools (Optional — Tier 2/3)**: [Astral uv & uvx](https://docs.astral.sh/uv/) • [Python Poetry](https://python-poetry.org/) • [Just Command Runner](https://github.com/casey/just)
* **Containers & Cloud Hosting (Optional — Tier 3)**: [OCI (Open Container Initiative) & Docker Engine](https://docs.docker.com/engine/) • Cloud Container Platforms (Cloud Run, AWS ECS, Fly.io, or Virtual Private Servers [VPS])
