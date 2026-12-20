---
title: "Quickstart: Sovereign Node & Coordinator (Full-Stack Hosting)"
description: "Host a sovereign Credence node, manage mempool queues, germinate cryptographic keys, and unlock the browser Admin Command Deck in under 5 minutes."
since_version: v2.22.0
verified_version: v2.33.1
last_verified: 2026-12-20
---

# Quickstart: Sovereign Node & Coordinator (Full-Stack Hosting) 🏛️

Host your own sovereign Credence coordinator node, run local **mempools** (shared audit job queues), and unlock the browser Admin Command Deck in **under 5 minutes**.

---

## 🎯 What a Sovereign Node Does

A **Sovereign Node** is a self-hosted, independent coordinator where you own your own keys, database, and rules. While MCP clients submit queries and volunteer workers process unpaid volunteer audit tasks (**bounties**), the coordinator node manages state, enforces security boundaries, and routes consensus across the network.

When you host a node:

1. **Hosts the Open Mempool Queue**: Exposes `/api/queue/*` REST endpoints allowing local or remote volunteer workers to claim bounties and submit signed evaluations.
2. **Maintains the Verification Store**: Persists audits, signed receipts (**attestations**), and worker stats/quality scores in a local SQLite database using WAL (Write-Ahead Logging for concurrent reads/writes) at `data/credence.db` (override via `DB_PATH`, which automatically updates `DATABASE_URL` unless `DATABASE_URL` is set explicitly), or managed PostgreSQL via `DATABASE_URL` (see [PostgreSQL Cloud Scaling](operations/postgresql-cloud-scaling.md)).
3. **P2P Mesh Peering & Gossip**: By default, `credence serve` stays single-port HTTP (`:8000`). When you want multi-node federation (independent nodes sharing verified receipts without a central authority), run a separate `credence mesh start --port 8765` process for peer-to-peer **gossip** (sharing signed receipts with neighboring nodes) over a Watts-Strogatz small-world graph (a sparse peer network connecting nodes in a few hops).
4. **Hosts the Admin Command Deck**: Serves a local browser dashboard (`http://localhost:8000/credence.nexus/#admin` — `/credence.nexus/` is the embedded local UI route — or your own domain) to inspect token burn rates, adjust daily spending circuit breakers, view peer topologies, and manage RSS feeds.
5. **Runs Autonomous Feed Sifting & Curiosity Loop**: Enabled by default (`CREDENCE_SIFTER_ENABLED=true`, `CREDENCE_BOREDOM_ENABLED=true` — opt out with `=false`), background loops sift monitored RSS/Atom feeds against promotional **astroturfing** (fake grassroots marketing) and **topic entropy collapse** (when a publication narrows into repetitive promotional topics). When idle, a bounded curiosity loop ("boredom engine") explores linked topics (see [Boredom & Root Expansion Protocol](protocols/boredom-and-root-expansion.md)); both respect your daily [Token Governor](protocols/token-governor.md) cap (`$0.15/day` on default `ECONOMY`, pausing autonomous LLM calls at `$0.105` spent).

---

## 🚀 5-Minute Quickstart: Choose Your Deployment Method

Credence coordinator nodes are lightweight (with a zero-build static Web UI), running on anything from a $35 Raspberry Pi to serverless cloud infrastructure.

> [!NOTE]
> **Prerequisites:** Option A (Linux/macOS; on Windows use WSL2 [Windows Subsystem for Linux] or Option B Docker) requires `git`, Python 3.12+, [`poetry`](https://python-poetry.org/) (Python dependency manager), and [`just`](https://github.com/casey/just) (command runner like `make`) — Tiers 1–2 use `uv` for zero-install CLI runs, while running from a cloned repo uses `poetry` + `just`. Option B requires only [Docker](https://docs.docker.com/get-docker/). Option C requires `git`, the [`gcloud` CLI](https://cloud.google.com/sdk/docs/install), and [Terraform](https://developer.hashicorp.com/terraform/install) (Infrastructure-as-Code tool).

:::tabs
=== Option A: Local Source Ignite (Linux & macOS)
Clone the repository, run `just ignite` to bootstrap everything automatically, optionally add an LLM key to `.env`, and start the local stack:

* **What `just ignite` does:** Installs dependencies + Playwright Chromium (~150–300 MB headless browser for JS-heavy pages), creates your `.env` operator token at the repo root, **germinates** (one-time bootstrap creating your Ed25519 digital signature keypair, starter audit receipts, and starter feeds), and runs self-tests. *(For strictly air-gapped setup, see [Strictly Air-Gapped Boot](#strictly-air-gapped-boot) below instead of `just ignite`.)*
* **Network safety (`just dev`):** `just dev` binds `0.0.0.0:8000` (all LAN/Wi-Fi interfaces). HTTP `/mcp` and `/sse` are locked down to the public read-only and rate-limited mempool allowlist — anonymous callers can query cached receipts, queue Mempool Audit Jobs, or run unsigned `$0.00` offline heuristics, and **cannot** invoke admin/cost/feed mutators or trigger paid coordinator LLM audits against your API key/budget. On shared Wi-Fi, use the localhost-only `127.0.0.1` command commented below to keep your node and `/api/queue/*` private (it still reads your repo-root `.env` and `CREDENCE_ADMIN_API_KEY` automatically).
* **Background loops & spend:** If an LLM key is exported in your shell or `.env`, enabled-by-default background loops spend up to `$0.105/day` on default `ECONOMY`. Append `CREDENCE_SIFTER_ENABLED=false` and `CREDENCE_BOREDOM_ENABLED=false` to `.env` at Step 2b to disable them.

```bash
# 1. Clone the Credence repository
git clone https://github.com/artibyrd/credence.git && cd credence

# 2. Ignite: setup, preflight, bootstrap admin token (.env), germinate keys/feeds, and verify
just ignite

# 2b. (Optional) Append any desired settings from the `.env` options below to `.env` before booting

# 3. Start the coordinator API on port 8000 in the foreground (press Ctrl+C to stop)
#    (Run health checks and `just auth-token` in a second terminal.)
just dev
# On shared Wi-Fi, run localhost-only instead of `just dev`:
# poetry run credence serve --host 127.0.0.1 --port 8000
```

* **Optional LLM keys & `.env` tuning (at repo root — restart server after editing):**
  - **Zero LLM spend (default):** Leave LLM keys unset (and unset shell keys), or set `CREDENCE_PROFILE=offline` for `$0.00` local rule-based heuristics (note: `CREDENCE_PROFILE=offline` alone does **not** block outbound URL/RSS/seed traffic — see [Strictly Air-Gapped Boot](#strictly-air-gapped-boot) below).
  - **Valid `CREDENCE_PROFILE` presets:** `offline` (`$0`), `free` (Gemini free-tier 250k tokens/day — does not stop billing on paid keys), `economy` (`$0.15/day`, default), `balanced` (`$0.50/day`), and `ultra` (`$5.00/day`).
  - **Disable background loops:** Add `CREDENCE_SIFTER_ENABLED=false` and `CREDENCE_BOREDOM_ENABLED=false` to `.env` to turn off the background RSS sifter and curiosity loops (otherwise they run up to the 70% spend stop / 30% headroom breaker — `$0.105/day` on `ECONOMY`).
  - **Cloud LLM (`.env`):** Add `GEMINI_API_KEY="<your-gemini-api-key>"` (or another supported provider key).
  - **Local Ollama (`.env`, `$0.00` API spend; install [Ollama](https://ollama.com/) and run `ollama pull llama3.1:8b` first):** Add each variable on its own line:

```env
CREDENCE_LLM_PROVIDER=ollama
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=llama3.1:8b
```

=== Option B: Docker Container (Zero Local Python)
Run a self-contained single-port (`:8000`) container with Chromium headless extraction and persistent `/app/data` storage:

* **Persistent volume:** Mount `-v ~/.credence-node:/app/data` (distinct from a local MCP `~/.credence` folder; on Linux run `mkdir -p ~/.credence-node` first so the folder is owned by your user) to persist `credence.db`, `node_identity.key`, and snapshots.
* **Auto-germination:** On first boot with an empty database, `credence serve` automatically creates your Ed25519 digital signature keypair, loads bundled starter audits, and sows starter feeds. It also runs a one-time HTTPS seed sync downloading starter verified audits from public Credence seed nodes unless pre-seeded with `--no-mesh` (see *Manual Node Germination* or [Strictly Air-Gapped Boot](#strictly-air-gapped-boot) below).
* **Cost & loop options:** Runs in `$0.00` local rule-based heuristic mode (zero LLM API calls) as-is — note that background RSS/curiosity loops and one-time startup seed sync still make outbound HTTP requests unless disabled (see [Strictly Air-Gapped Boot](#strictly-air-gapped-boot) below). Add `-e GEMINI_API_KEY=...` for cloud LLM audits, and `-e CREDENCE_SIFTER_ENABLED=false -e CREDENCE_BOREDOM_ENABLED=false` to turn off background feed/curiosity loops.
* **Connecting Docker to host Ollama (optional, `$0.00` API spend; install [Ollama](https://ollama.com/) and run `ollama pull llama3.1:8b` first):** On macOS/Windows Docker Desktop, add `-e CREDENCE_LLM_PROVIDER=ollama -e OLLAMA_HOST=http://host.docker.internal:11434 -e OLLAMA_MODEL=llama3.1:8b` to `docker run` (type `host.docker.internal` literally — it is Docker Desktop's built-in hostname for your host machine). For Linux Docker-to-host networking options, see the [Vendor-Agnostic Self-Hosting & Docker Guide](operations/vendor-agnostic-self-hosting-and-docker.md).

```bash
mkdir -p ~/.credence-node
# Generate a strong operator token via `openssl rand -hex 32` (or any 64-char random string on Windows) and save it for unlocking the Admin Deck below
docker run -d \
  --name credence-node \
  -p 127.0.0.1:8000:8000 \
  -v ~/.credence-node:/app/data \
  -e CREDENCE_ADMIN_API_KEY="<choose-a-strong-operator-token>" \
  ghcr.io/artibyrd/credence:latest

# Useful lifecycle commands:
# docker logs -f credence-node    (view startup logs)
# docker rm -f credence-node      (stop & remove container — run before re-running docker run with new -e flags; ~/.credence-node data is preserved)
```
*(On Windows PowerShell: create the folder with `New-Item -ItemType Directory -Force -Path "${HOME}\.credence-node"`, put the `docker run` flags on one line, and replace `~` with `${HOME}`. Change `-p 127.0.0.1:8000:8000` to `-p 8000:8000` only if you want other machines on your LAN/VPN to reach this node directly.)*

=== Option C: Cloud Hosting (Reference GCP Terraform & Multi-Cloud)
Our repository ships a ready-to-use **Google Cloud Run** Terraform stack (single HTTP port):

* **Cost & Scaling:** Automatic scale-to-zero (stops billing when idle) with a $15/mo GCP billing budget alert (alert-only; does not hard-stop GCP billing on its own).
* **Persistence:** Because Cloud Run containers have ephemeral disks (local container storage resets on restart), the stack provisions a Google Cloud Storage backup bucket (`CREDENCE_BACKUP_BUCKET`, automatically restored on cold boot).
* **Secrets:** Provisions three Secret Manager secrets (`credence-gemini-api-key` and `credence-admin-api-key` bound into Cloud Run, plus `MESH_ROOT_ED25519_KEY` for signed seed publishing — signing starter audit bundles if your node publishes seeds for other nodes).

Complete [Deployment Prerequisites](operations/deployment-prerequisites.md) first (enabling GCP APIs, setting up container registry / Secret Manager secret versions, and restricting Cloud Run IAM/ingress [access permissions and incoming traffic rules] if you do not want `/mcp` publicly reachable), then apply:

```bash
# 1. Authenticate gcloud, clone the repo, and copy the variable template
gcloud auth application-default login
git clone https://github.com/artibyrd/credence.git && cd credence/terraform
cp terraform.tfvars.example terraform.tfvars

# 2. Edit terraform.tfvars (set project_id, billing_account_id, container_image)
# 3. After completing Deployment Prerequisites (GCP APIs + Secret Manager), provision Cloud Run v2 & budget alerts
terraform init
terraform apply
```

* **Full GCP Runbook**: Follow [Deployment Prerequisites](operations/deployment-prerequisites.md) and the [Google Cloud Run Deployment Blueprint](deployment-cloudrun.md) for Secret Manager key setup and GitHub Actions Workload Identity Federation (keyless GitHub-to-GCP auth).
* **Deploying on AWS, Azure, Fly.io, Hetzner, or Kubernetes?** Those providers run the exact same `ghcr.io/artibyrd/credence:latest` container image from Option B — see the [Multi-Cloud Deployment Guide](portability/multi-cloud-deployment.md) and [Vendor-Agnostic Self-Hosting Guide](operations/vendor-agnostic-self-hosting-and-docker.md) for provider-specific manifests.
:::

### Verify Your Node Is Healthy & Run a Test Audit

Once your node is running (for Option A, open a second terminal inside the `credence/` repo folder if running `just dev` in the foreground; for Option B Docker's first boot, wait ~5–10 seconds for auto-germination or watch `docker logs -f credence-node`; for Option C Cloud Run, replace `http://localhost:8000` with your deployed Cloud Run URL printed in Terraform's outputs after `terraform apply`), verify `/health` (on Windows PowerShell, use `curl.exe -fsS` or open the URL in a browser):

```bash
curl -fsS http://localhost:8000/health
# -> {"status": "healthy", "service": "credence", "version": "2.27.1", ...}
```

Optionally run a local CLI smoke-test audit directly against your node's database (to test the live HTTP/MCP endpoint instead, connect an MCP client to `http://localhost:8000/mcp` — or `https://<your-cloud-run-url>/mcp` for Option C — or unlock the Admin Deck below):

* **Option A (Local Source — run from the `credence/` repo root):**
```bash
poetry run credence audit https://example.com --format json
# -> {"url": "https://example.com", "suspicion_score": 0.0, "classification": "CLEAN", ...}
```
* **Option B (Docker):**
```bash
docker exec credence-node credence audit https://example.com --format json
# -> {"url": "https://example.com", "suspicion_score": 0.0, "classification": "CLEAN", ...}
```

---

## 🌱 Manual Node Germination (Already Automated on First Boot)

Both `just ignite` (Option A) and `credence serve` on a blank database (Option B) automatically germinate your node. Run manual germination only if you want to **pre-seed offline** (`--no-mesh`) before starting the server or re-sync starter feeds (safe to repeat without duplicating data):

* **Option A (Source install):**
```bash
poetry run credence germinate --no-mesh
```
* **Option B (Docker container — replace `~` with `${HOME}` in Windows PowerShell):**
```bash
# Before starting credence-node (offline pre-seed):
docker run --rm -v ~/.credence-node:/app/data ghcr.io/artibyrd/credence:latest credence germinate --no-mesh
# If credence-node is already running (avoids concurrent container SQLite mounts):
docker exec credence-node credence germinate --no-mesh
```

In under 5 seconds, germination automatically:
1. **Mints an Ed25519 Cryptographic Identity**: Creates your node's sovereign public/private signing keypair at `data/node_identity.key` (configurable via `NODE_KEY_PATH` or `CREDENCE_NODE_KEY_PEM`).
2. **Seeds Bundled Genesis Attestations ($0.00 Spend)**: Loads 50+ pre-evaluated canonical articles and ethical taxonomy rubrics directly into `data/credence.db` with zero API token spend (passing `--no-mesh` keeps local bundled starter audits while skipping external public seed sync).
3. **Adds 24 Starter Feeds**: Populates initial RSS/Atom feeds across technology, civic policy, and science journals (inspect feeds via `poetry run credence feeds list` or `docker exec credence-node credence feeds list`; manage custom feeds in [Zero-Trust Feed Sifting Walkthrough](walkthroughs/02-zero-trust-feed-sifting.md) and customize ethics YAML rules via the [Taxonomy Engineering Cookbook](cookbooks/taxonomy-engineering.md)).

---

## 🔐 Operator Security & Unlocking the Browser Admin Deck

To protect your node from unauthorized mutation, Credence defaults to fail-closed production mode (`ENV=production`, with zero hardcoded dev keys) and enforces **Bearer token** authentication (`CREDENCE_ADMIN_API_KEY`) or cryptographically verified Cloudflare Access RS256 JWTs (`Cf-Access-Jwt-Assertion` verified against `CREDENCE_CF_ACCESS_TEAM_DOMAIN` and `CREDENCE_CF_ACCESS_AUD`) on all administrative endpoints. Local loopback requests are **not** implicitly trusted unless you explicitly opt in with both `ENV=development` and `CREDENCE_TRUST_LOOPBACK=1`.

> [!IMPORTANT]
> **Network Exposure Boundary:** `CREDENCE_ADMIN_API_KEY` (or verified Cloudflare Access JWTs) gates administrative routes (`/api/admin/*`, `/api/db/*`, budget/feed mutators) and operator-only actions. Over HTTP, `/mcp` and `/sse` expose **only** the public read-only and mempool allowlist: anonymous callers can query cached receipts, enqueue rate-limited Mempool Audit Jobs (`credence_check_url` returns `queued` if no volunteer worker finishes in time — never triggering paid coordinator LLM fallback), run unsigned `$0.00` offline heuristics (`credence_evaluate_text`), or submit caller-signed attestations over server-captured snapshots (`credence_verify_and_anchor`). Administrative, cost, feed, and mesh-submission MCP tools are disabled on HTTP/SSE (available only in local `stdio` mode). For private team nodes, bind `--host 127.0.0.1` (or Docker `-p 127.0.0.1:8000:8000`) or place your node behind a reverse proxy (a gateway server adding HTTPS and auth, like Nginx/Caddy), VPN/Tailscale, or private cloud firewall — and keep `MAX_DAILY_BUDGET_USD` set as a quota safety net.

### 1. Locate Your Operator Admin Token

* **Option A (`just ignite`):** `just ignite` already ran `just auth-bootstrap local` and wrote `CREDENCE_ADMIN_API_KEY` to `.env`. Print it anytime from the repo root (or run `just auth-bootstrap local` later to replace/regenerate it, then restart your server):

```bash
just auth-token
```

* **Option B (Docker):** Use the `CREDENCE_ADMIN_API_KEY` value you passed to `docker run`.
* **Option C (Cloud Run):** Retrieve your operator token from Google Secret Manager as configured in the [Cloud Run Deployment Blueprint](deployment-cloudrun.md).

### 2. Unlock Your Node's Browser Admin Command Deck

1. Open **your own node's** Admin Command Deck URL:
   - **Local Docker, `credence serve`, or `just dev`:** `http://localhost:8000/credence.nexus/#admin`
   - **Self-hosted cloud domain:** `https://<your-node-domain>/credence.nexus/#admin`
2. Enter your operator Bearer token in the unlock prompt.

> [!WARNING]
> Do **not** paste your private node's Bearer token into the public `https://credence.nexus#admin` dashboard — that site authenticates against the public hosted coordinator, not your local node.

3. Once unlocked, you have full operational control over:
   - **Cost Governance & Token Breaker**: Adjust daily LLM budget ceilings (`MAX_DAILY_BUDGET_USD` / cost profiles) and the 30% headroom circuit breaker (switches autonomous LLM calls to offline heuristics at 70% daily spend; Admin Deck changes are in-memory runtime overrides — mirror them in `.env` or container environment variables to persist across restarts).
   - **Mempool Coordinator**: Inspect queued Mempool Audit Jobs, active worker leases (temporary job locks preventing duplicate work), and consensus convergence times.
   - **P2P Mesh Peers**: Monitor active gossip connections and automatic DNS peer discovery (finding peers via DNS records, when running the separate P2P mesh daemon).
   - **Starter Seed Import ("Seed Inoculation")**: Trigger immediate feed sweeps or import **Genesis packs** (pre-signed starter bundles of canonical audits).

---

## 📟 Launching the Terminal Dashboard (Textual TUI Workstation)

For headless servers and terminal enthusiasts, Credence includes a 9-tab full-screen Textual terminal dashboard reading your configured `DATABASE_URL` store (defaults to local SQLite `data/credence.db`; supports PostgreSQL too; press `q` or `Ctrl+C` to quit):

* **Option A (Source install — run from the `credence/` repo root):**
```bash
poetry run credence tui
```
* **Option B (Docker container):**
```bash
docker exec -it credence-node credence tui
```

![Figure 4.1: Credence Textual TUI inspector terminal workstation](assets/tui/01-inspector-rich.svg)

Key tabs (switch directly with number keys `1`–`9`):
* **Inspector (`1`)**: Audit live URLs, inspect highlighted citations, and navigate exact verbatim quotes.
* **Taxonomies (`2`)**: Browse active **SPJ** (Society of Professional Journalists) ethical rules and **IEP** (Internet Encyclopedia of Philosophy) logical fallacies.
* **Subjects (`3`), Feeds (`4`), & Dossiers (`5`)**: Inspect topic-category health (`Subjects`), monitored RSS feeds (`Feeds`), and per-publisher/worker audit histories (`Dossiers`).
* **Quota (`6`), Identity (`7`), & Ops (`8`)**: Real-time token consumption meters, Ed25519 key custody, and operational controls.
* **Mesh (`9`)**: Live peer node telemetry and gossip message latency.

---

## 🌐 Privacy Defaults, Federation & Connecting Clients

A sovereign node acts as the gravitational center for your team or organization:

![Figure 4.2: Three-role network diagram showing consumer requests, coordinator mempool dispatch, and volunteer worker signed receipts](assets/illustrations/mempool-worker-consensus.svg)

### Local Sovereignty & Optional P2P Peering

Your team's audits stay in your node's own database (`data/credence.db`). Running `credence serve` alone **never** opens persistent peer-to-peer gossip WebSockets (`ws://` persistent peer links) — optional P2P gossip runs in a second terminal/process via `PEER_SEEDS="ws://peer1.example:8765,ws://peer2.example:8765" poetry run credence mesh start --port 8765` (see [3-Node Mesh Quickstart](tutorials/05-mesh-quickstart.md); Cloud Run deploys single-port HTTP without P2P WebSocket peering).

### Strictly Air-Gapped Boot

Completely offline (zero outbound traffic): while `credence serve` never opens persistent P2P gossip WebSockets, its startup hook on an empty DB still performs a one-time HTTPS genesis seed sync and starts background RSS/curiosity loops unless disabled (`MESH_ENABLED=false` and `--no-mesh` disable that startup HTTPS seed-node sync as well as mesh discovery). Pre-install while online, disconnect, then configure all 4 offline environment variables (`CREDENCE_PROFILE=offline`, `MESH_ENABLED=false`, `CREDENCE_SIFTER_ENABLED=false`, `CREDENCE_BOREDOM_ENABLED=false`) **before** starting the server (see [Air-Gapped & Ad-Hoc Mesh Tutorial](tutorials/07-air-gapped-and-adhoc-mesh.md)):

**Air-Gapped Option A (Source):**
```bash
# 1. While still online:
git clone https://github.com/artibyrd/credence.git && cd credence
just setup
# 2. Disconnect from the internet, bootstrap .env, append offline flags, pre-seed, and start:
just auth-bootstrap local
printf "\nCREDENCE_PROFILE=offline\nMESH_ENABLED=false\nCREDENCE_SIFTER_ENABLED=false\nCREDENCE_BOREDOM_ENABLED=false\n" >> .env
poetry run credence germinate --no-mesh
poetry run credence serve --host 127.0.0.1 --port 8000
```

**Air-Gapped Option B (Docker):**
```bash
# 1. While still online (Windows PowerShell: use New-Item -ItemType Directory -Force -Path "${HOME}\.credence-node", replace ~ with ${HOME}, and put docker run on one line):
docker pull ghcr.io/artibyrd/credence:latest && mkdir -p ~/.credence-node
# 2. Disconnect from the internet, pre-seed offline, and start with offline env flags:
docker run --rm -v ~/.credence-node:/app/data ghcr.io/artibyrd/credence:latest credence germinate --no-mesh
docker run -d --name credence-node -p 127.0.0.1:8000:8000 -v ~/.credence-node:/app/data \
  -e CREDENCE_ADMIN_API_KEY="<choose-a-strong-operator-token>" \
  -e CREDENCE_PROFILE=offline -e MESH_ENABLED=false \
  -e CREDENCE_SIFTER_ENABLED=false -e CREDENCE_BOREDOM_ENABLED=false \
  ghcr.io/artibyrd/credence:latest
```

### Connecting Your Team's AI Assistants & Workers

* **MCP Clients (Cursor / Antigravity / Remote MCP):** `credence serve` mounts both transports on port `8000` — point client URLs to `http://<your-node-host>:8000/mcp` (Streamable HTTP; use `localhost` for a local node) or `http://<your-node-host>:8000/sse` (SSE). *(If connecting from another machine on your LAN/VPN with Docker Option B, use `-p 8000:8000` instead of `127.0.0.1:8000:8000`.)*
* **Volunteer Workers:** Attach local or team workers directly to your coordinator's mempool (from a cloned repo you can use `poetry run credence worker`; Docker-only users without `uv` can install `uv` or run the containerized worker shown in the [Worker Quickstart](quickstart-worker.md) — inside Docker on macOS/Windows Desktop, pass `--node http://host.docker.internal:8000` literally instead of `localhost`, or see the [Docker Guide](operations/vendor-agnostic-self-hosting-and-docker.md) for Linux host networking):

```bash
# Requires Ollama running locally with `ollama pull llama3.1:8b` (or use --model google/gemini-3.8-flash with GEMINI_API_KEY + --max-jobs 10); use localhost for a local node
uvx --from git+https://github.com/artibyrd/credence credence worker --node http://<your-node-host>:8000 --model ollama/llama3.1:8b --key-file ~/.credence/worker.key
```

---

## 🎓 The Credence Graduation Path

| Graduation Step | Why Graduate? | Next Quickstart Guide |
| :--- | :--- | :--- |
| **Point AI Assistants to Your Node** | Ready to give your entire team the in-IDE Epistemic Brake connected directly to your private node? | [Quickstart: FastMCP AI Assistant](quickstart-mcp.md) |
| **Scale Throughput with Workers** | Need to process high-volume RSS feeds without overloading your coordinator CPU? Attach volunteer workers! | [Quickstart: Volunteer Worker](quickstart-worker.md) |

---

## 🔗 Related Specifications & System Invariants

* 📖 [The Credence Graduation Path Hub](quickstart.md): Complete overview of the 3 roles and network architecture.
* 🏛️ [Node Germination Lifecycle Specification](protocols/node-germination-lifecycle.md): Zero-touch ignition, seed inoculation, and swarm bootstrapping.
* ☁️ [Google Cloud Run Deployment Blueprint](deployment-cloudrun.md): Reference GCP Terraform stack, `gcloud` setup, scale-to-zero tuning, and $15/mo GCP billing budget alert.
* 🌍 [Multi-Cloud Deployment Guide](portability/multi-cloud-deployment.md): Provider-specific configurations for AWS ECS Fargate, Azure Container Apps, Hetzner Cloud, and Kubernetes.
* 🔒 [System Invariant: Tenant Decoupling](invariants.md#inv-sovereign-config-decoupling): Zero hardcoded tenant domains across core engines.
