---
title: Topic Index & Quick Reference
description: Comprehensive concept index, cheat sheet, and fast-lookup directory for
  the Credence ecosystem.
since_version: v1.11.0
verified_version: v2.34.1
last_verified: 2026-12-20
last_edited: 2026-12-20
---

# 🧭 Topic Index & Quick Reference

> **"Finding the Marble in the Oatmeal"**: This directory provides a direct, categorized index to every major command, configuration setting, AI integration, cost profile, ethical taxonomy, and mathematical proof across Credence.

---

## ⚡ Quick Jump Navigation

| Category | Key Topics Covered |
| :--- | :--- |
| [🎮 Interactive Zero-Build Playgrounds](playground.md) | 14 in-browser simulators: 13-node mesh, SimHash, Token Governor, Forensics |
| [🚀 Getting Started & Setup](#1-getting-started-setup) | One-line install, Docker, API keys, first audit, node germination |
| [💻 CLI & Workstation Reference](#2-cli-commands-workstation-reference) | `audit`, `tui`, `digest`, `sifter`, `serve`, `quota`, `merit` |
| [🤖 AI Agents & FastMCP 2.0](#3-ai-agents-fastmcp-20-integrations) | Google Antigravity, Claude Desktop, Cursor, Cline, Epistemic Brake |
| [💰 Cost, Tokens & Gemini Profiles](#4-cost-profiles-token-economics) | `OFFLINE`, `FREE`, `ECONOMY`, `BALANCED`, `ULTRA`, 30% breaker |
| [📜 Ethics & Taxonomy Catalogs](#5-ethics-logic-taxonomy-catalogs) | SPJ Ethics, IEP Fallacies, Deceptive Patterns, Custom YAML rules |
| [🎭 Satire & Disinformation Defense](#6-satire-parody-disinformation-defense) | Poe's Law, satire neutralization, `SPJ-1.6` cloaking override |
| [🕸️ P2P Mesh Network & Consensus](#7-p2p-mesh-network-consensus) | 3-node quickstart, 13-node chaos lab, seed nodes, DNS SRV |
| [📐 Mathematical Proofs & Theory](#8-mathematical-foundations-proofs) | Weighted medians, Galileo Rule proof, SimHash-64, BitTorrent model |
| [☁️ Self-Hosting & Operations](#9-self-hosting-operations) | Raspberry Pi, GCP Cloud Run, Tailscale, SQLite WAL maintenance |
| [🏛️ The Invariant Bible](#the-invariant-bible) | Complete living canon of architectural, epistemic, and security rules |
| [🗂️ Knowledge Modal Registry](#modal-registry) | Complete index of all 31 workstation and dashboard info modals |
| [🌐 External Standards & Specifications](#12-external-standards-authoritative-specifications) | IETF RFCs, W3C WebCrypto, Model Context Protocol, SPJ Ethics |

---

## 🚀 1. Getting Started & Setup

* **🎮 Interactive Playgrounds**: Test 14 in-browser models and forensic labs → [Interactive Playgrounds](playground.md)
* **🧭 The Credence Graduation Path**: Progressive guide from MCP consumer to worker to node → [Graduation Path Hub](quickstart.md)
* **⚡ FastMCP 2.0 AI Assistant**: Connect Antigravity, Claude Desktop, Cursor, and Cline in <60s → [FastMCP Quickstart](quickstart-mcp.md)
* **🐝 Volunteer Worker Daemon**: Contribute spare compute and earn merit badges → [Volunteer Worker Quickstart](quickstart-worker.md)
* **🏛️ Sovereign Node Hosting**: Run a full coordinator node with 1-command ignition → [Sovereign Node Quickstart](quickstart-node.md)
* **One-Liner Install (POSIX)**: Run `curl -fsSL https://credence.run/install.sh | bash` → [Sovereign Node Quickstart](quickstart-node.md)
* **Docker Container**: Pre-built container with Chromium → [Sovereign Node Quickstart](quickstart-node.md)
* **API Key Setup**: Setting `CREDENCE_MODEL_API_KEY` (or provider key / Ollama) in your shell → [FastMCP Quickstart](quickstart-mcp.md)
* **Zero-Cost / Offline Mode**: Running audits with 0 API spend → [Token Governor](protocols/token-governor.md)
* **Node Germination ("Miracle-Gro" Bootstrap)**: Instant key generation, seed inoculation, and initial burst → [Node Germination Protocol](protocols/node-germination-lifecycle.md)
* **First Web Audit**: Running your very first URL audit in under 5 seconds → [Auditing Webpages & Text](walkthroughs/01-auditing-webpages-and-text.md)
* **Zero-Build Web UI**: Browsing reports in the vanilla HTML5 web app → [Zero-Build Web Architecture](frontend-architecture.md)

---

## 💻 2. CLI Commands & Workstation Reference

| Command | Action | Deep Guide |
| :--- | :--- | :--- |
| `credence audit <url>` | Live forensic evaluation of a webpage | [Auditing Webpages & Text](walkthroughs/01-auditing-webpages-and-text.md) |
| `credence audit <url> --profile offline` | Zero-cost offline structural heuristic audit | [Operational Cost Profiles](protocols/token-governor.md) |
| `credence tui` | Launch full-screen interactive terminal workstation | [Textual TUI Workstation](integrations/tui-workstation.md) |
| `credence digest --hours 24` | Print 24-hour morning epistemic briefing | [Morning Digest Briefings](walkthroughs/04-morning-digest-briefings.md) |
| `credence sifter --burst` | Run autonomous background RSS feed filter | [Zero-Trust Feed Sifting](walkthroughs/02-zero-trust-feed-sifting.md) |
| `credence serve --mcp` | Start FastMCP 2.0 server on `stdio` | [Claude & Cursor Integration](tutorials/03-claude-cursor-fastmcp.md) |
| `credence serve --transport sse` | Start FastMCP 2.0 server (`/mcp` Streamable HTTP + legacy `/sse`) | [FastMCP 2.0 Protocol](protocols/fastmcp.md) |
| `credence quota` | Inspect current token usage and headroom safety | [Token Governor Protocol](protocols/token-governor.md) |
| `credence stats` | Real-time node health, SRE vitals, and mesh telemetry | [Node & Mesh Telemetry Blueprint](blueprints/node-and-mesh-telemetry-dashboard.md) |
| `credence merit --mesh` | View domain rankings and live Byzantine quorum capacity | [Epistemic Merit & Leaderboards](protocols/epistemic-merit-and-leaderboards.md) |
| `credence rankings [best|worst|quality|uptime]` | Display domain epistemic merit leaderboard | [Epistemic Merit & Leaderboards](protocols/epistemic-merit-and-leaderboards.md) |
| `credence export-analytics <domain>` | Export machine-readable publisher analytics JSON/CSV | [Conflict of Pun-terest](../blog/conflict-of-pun-terest.md) |
| `credence benchmark` | Run the Golden 12 cross-profile evaluation suite | [Golden 12 Benchmark Suite](protocols/benchmark-suite.md) |
| `credence germinate` | Autonomous node ignition and genesis inoculation | [Tutorial 11: Swarm Ignition](tutorials/11-autonomous-node-germination-and-swarm-ignition.md) |
| `credence badge export <id>` | Export high-DPI vector SVG merit or trust badge | [Unified Merit & Attestation Badges](blueprints/unified-merit-and-attestation-badge-system.md) |

---

## 🤖 3. AI Agents & FastMCP 2.0 Integrations

* **Claude Desktop Setup**: Adding Credence to `claude_desktop_config.json` → [Claude & Cursor FastMCP Guide](tutorials/03-claude-cursor-fastmcp.md)
* **Cursor Editor Setup**: Configuring MCP tools in Cursor settings → [Claude & Cursor FastMCP Guide](tutorials/03-claude-cursor-fastmcp.md)
* **Antigravity SDK Pair-Programming**: Multi-agent coding patterns and invariant checks → [Antigravity Pair-Programming](agentic/01-antigravity-pair-programming-paradigm.md)
* **Antigravity Customizations & Skill Overlays**: Standalone 20-plugin workflow suite and platform-agnostic `.agents/overrides/` overlays → [Antigravity Customizations & Skill Overlays](agentic/08-antigravity-customizations-and-skill-overlays.md)
* **`/learn` & Continuous Invariant Synthesis**: Capturing session learnings into machine invariants → [Continuous Learning](agentic/02-continuous-learning-and-invariant-synthesis.md)
* **The Demotion Highway & Invariant Lifecycle**: 6-state lifecycle, Class $\alpha/\beta/\gamma$ ranking, and automated demotion scanning → [Demotion Highway & Lifecycle](agentic/06-the-demotion-highway-and-invariant-lifecycle.md)
* **Invariant Scalability Blueprint**: The 3-tier framework and <800 token hard budget → [Invariant Scalability Blueprint](blueprints/invariant-scalability-and-knowledge-governance.md)
* **Agentic Epistemic Brake**: Halting LangGraph / CrewAI hallucination cascades before tool execution → [Epistemic Brake Cookbook](cookbooks/agentic-epistemic-brake.md)
* **FastMCP Tools Reference**: Complete specs for `credence_check_url`, `credence_evaluate_text`, `credence_get_audit`, etc. → [FastMCP 2.0 Protocol](protocols/fastmcp.md)
* **Universal Agent Interoperability**: Connecting Windsurf, Cline, and custom agent swarms → [Universal Agent Interop](portability/universal-agent-interop.md)
* **Multi-Model Adapters**: Using Claude 3.7 Sonnet, GPT-4o, DeepSeek-R1, and local Ollama → [Multi-Model Adapters](portability/multi-model-adapters.md)

---

## 💰 4. Cost Profiles & Token Economics

* **Profile Overview**: Compare latency, token limits, thinking tokens, and spend limits → [Cost Profiles Guide](protocols/token-governor.md)
* **`OFFLINE` Profile ($0.00 / Zero Spend)**: Strict zero-cost offline structural heuristics (`offline-heuristic`) → [Token Governor](protocols/token-governor.md)
* **`FREE` Profile ($0.00 / Gemini Free Tier)**: `gemini-4-hydrogen` with minimal thinking (250k tokens/day cap) → [Token Governor](protocols/token-governor.md)
* **`ECONOMY` Profile (Default)**: `gemini-4-hydrogen` with low `thinkingLevel` ($0.15/day cap) → [Token Governor](protocols/token-governor.md)
* **`BALANCED` Profile**: `gemini-4-hydrogen` (medium `thinkingLevel`) with `gemini-4-neon` escalation ($0.50/day cap) → [Token Governor](protocols/token-governor.md)
* **`ULTRA` Profile (Investigative)**: `gemini-4-neon` (high `thinkingLevel`), `gemini-4-carbon` escalation, and `gemini-4-hydrogen` triage ($5.00/day cap) → [Financial 10-K Cookbook](cookbooks/financial-disclosures.md)
* **30% Headroom Circuit Breaker**: Automatic offline fallback to prevent unexpected cloud API bills → [Token Safety Governor](protocols/token-governor.md)
* **BitTorrent Work-Sharing Economics**: How peer nodes share up to 92.3% theoretical (N=13) compute work at $0.00 peer token cost → [Economics of Truth](mathematics/economics-of-truth.md)

---

## 📜 5. Ethics, Logic & Taxonomy Catalogs

* **Society of Professional Journalists (SPJ) Ethics**: Rules on unnamed sources, unverified claims, conflict of interest → [Taxonomy Engineering 101](cookbooks/taxonomy-engineering.md)
* **Internet Encyclopedia of Philosophy (IEP) Fallacies**: Ad Hominem, Straw Man, False Dilemma, Circular Logic → [Taxonomy Engineering 101](cookbooks/taxonomy-engineering.md)
* **Deceptive UI Patterns Catalog**: Sneak into Basket, Confirmshaming, Hidden Costs, Forced Continuity → [Taxonomy Engineering 101](cookbooks/taxonomy-engineering.md)
* **Authoring Custom Taxonomies**: How to write namespaced YAML rule catalogs → [Taxonomy Engineering 101](cookbooks/taxonomy-engineering.md)
* **Medical & Health Claims Blueprint**: In vitro extrapolation, unproven miracle cures, clinical trials → [Health & Medical Claims Blueprint](blueprints/health-medical-claims.md)
* **Election & Civic Integrity Blueprint**: Polling methodology, voting locations, candidate claims → [Election Integrity Blueprint](blueprints/election-civic-integrity.md)
* **Synthetic AI & Deepfake Provenance**: C2PA metadata, pink slime news farms → [Synthetic Media Provenance](blueprints/synthetic-media-provenance.md)

---

## 🎭 6. Satire, Parody & Disinformation Defense

* **Poe's Law Principle**: Distinguishing parody (*The Onion*) from genuine disinformation → [Satire vs Disinformation Tutorial](tutorials/02-satire-vs-disinformation.md)
* **Satire Neutralization ($0.00 Score)**: Ensuring humor is tagged but not penalized → [Satire Cloaking Defense](security/satire-cloaking-defense.md)
* **`SPJ-1.6` Cloaking Override**: Disabling satire protections when bad-faith actors cloak defamatory factual claims as "humor" → [Satire Cloaking Defense](security/satire-cloaking-defense.md)
* **Verbatim Grounding ($G = 1.0$)**: Requiring exact character substring matches for all cited evidence → [Grounding Mechanics](security/grounding-mechanics.md)
* **50% Hallucination Slashing**: Autonomous reputation slashing for fabricated citations → [Grounding Mechanics](security/grounding-mechanics.md)
* **Indirect Prompt Injection Defense**: XML untrusted boundary encapsulation & Billion Laughs XML parser guards → [Adversarial Attack Surface](security/adversarial-attack-surface.md)

---

## 🕸️ 7. P2P Mesh Network & Consensus

* **3-Node Mesh Quickstart**: Run a local 3-node P2P mesh cluster → [3-Node Mesh Tutorial](tutorials/05-mesh-quickstart.md)
* **13-Node Chaos Lab**: Test Byzantine cartels ($f=4$) and network partition resilience → [13-Node Chaos Lab](tutorials/06-thirteen-node-chaos-lab.md)
* **Zero-Coordination Swarm Rendezvous Hashing**: Highest Random Weight (HRW) feed partitioning without central locks → [Swarm Rendezvous Hashing](mesh-engineering/rendezvous-hashing-feed-partitioning.md)
* **Zero-Touch Node Germination**: Autonomous cryptographic identity minting and genesis inoculation in <5s → [Zero-Touch Node Germination](protocols/zero-touch-germination-and-swarm-ignition.md)
* **P2P Gossip Protocol**: Watts-Strogatz small-world lattice ($N=13, k=4, \beta=0.20$) → [Mesh Protocol Spec](protocols/mesh-protocol.md)
* **Seed Node Governance**: Genesis bootstrap seeds (`seeds.credence.nexus`) and Ed25519 verification → [Bootstrap Seed Governance](bootstrap-seeds.md)
* **Dynamic DNS SRV Discovery**: Decentralized peer autodiscovery via RFC 2782 DNS records → [DNS SRV Discovery](mesh-engineering/dns-srv-discovery.md)
* **Air-Gapped Sneakernets**: Sharing signed `.credence.json` bundles over USB / offline networks → [Air-Gapped Truth Bundles](mesh-engineering/airgapped-sneakernets.md)
* **Sybil Cartel Demolition**: How robust weighted medians isolate coordinated malicious swarms → [Sybil Cartel Demolition](tutorials/08-sybil-cartel-demolition.md)

---

## 📐 8. Mathematical Foundations & Proofs

* **Domain Authority Weighted Medians**: Mathematical proofs for outlier rejection → [Robust Consensus Proofs](mathematics/robust-consensus-proofs.md)
* **The Galileo Rule**: Formal proof of why 100% grounded citations override ungrounded majorities → [Robust Consensus Proofs](mathematics/robust-consensus-proofs.md)
* **SimHash-64 & Mirror Detection**: 64-bit Hamming distance calculation for duplicate articles → [SimHash Mirror Detection](mathematics/simhash-mirror-detection.md)
* **Exponential Saturation Curves**: Suspicion score scaling math & density index → [Scoring Calibration Spec](protocols/scoring.md)
* **Topic Diversity Entropy ($H_{\text{topic}}$)**: Shannon entropy and top-token concentration against promotional astroturfing → [Feed Sifting Walkthrough](walkthroughs/02-zero-trust-feed-sifting.md)
* **Domain Credence Index ($DCI$) & Sourcing Forensics**: Longitudinal publisher scoring, byline ratios, and advertorial separation → [DCI & Sourcing Forensics](blueprints/domain-epistemic-index-and-sourcing-forensics.md)

---

## ☁️ 9. Self-Hosting & Operations

* **Master Deployment Prerequisites**: Complete checklists, credential matrices, and CLI setup guides across all topologies → [Master Deployment Prerequisites](operations/deployment-prerequisites.md)
* **Single-Project vs Dual-Project GCP**: Comparison and CLI runbooks for partitioned vs hard-isolated GCP topologies → [Single vs Dual-Project GCP](operations/single-vs-dual-project-gcp.md)
* **Multi-Environment Boundaries & Parity**: Project, domain, and data boundary isolation with launch parity → [Multi-Environment Boundaries](operations/multi-environment-boundaries-and-deployments.md)
* **Vendor-Agnostic Self-Hosting**: Bare-metal Linux, Hetzner/OVH VPS, systemd, and Caddy reverse proxy → [Vendor-Agnostic Self-Hosting](operations/vendor-agnostic-self-hosting-and-docker.md)
* **Docker Compose 5-Minute Quickstart**: Launch Basic ($0 SQLite) and Planetary (Postgres + MinIO + Valkey) clusters → [Docker Compose Quickstart](operations/docker-compose-quickstart.md)
* **Kubernetes & Container Orchestration**: Declarative Kubernetes manifests, PVC storage, ingress, and HPA → [Kubernetes & Helm Deployment](operations/kubernetes-and-helm-deployment.md)
* **Cloudflare R2 Blob Storage**: S3-compatible zero-egress CAS storage for forensic snapshots → [Cloudflare R2 Blob Storage](operations/blob-storage-r2.md)
* **Multi-Plane Pipeline & Build Optimization**: Sub-40s pre-commit QA gates, pytest-xdist parallelization, and build context exclusions → [Pipeline & Build Optimization Handbook](operations/pipeline-and-build-optimization.md)
* **The 3-Plane Sovereign Architecture**: Decoupling zero-npm Cloudflare edge, scale-to-zero Cloud Run compute, and Terraform infra → [The 3-Plane Architecture](../blog/the-three-plane-architecture.md)
* **CI/CD Acceleration Post-Mortem**: Slashing build context upload bloat from 860MB to 2MB → [From 860MB to 2MB](../blog/from-860mb-to-2mb-sub-40s-cicd-pipeline.md)
* **Raspberry Pi Homelab Node**: Low-power $0.00/mo self-hosting guide → [Raspberry Pi Homelab Guide](operations/raspberry-pi-homelab.md)
* **GCP Cloud Run Deployment**: Production Terraform templates with $15/mo budget cap and scale-to-zero → [GCP Cloud Run Deployment](deployment-cloudrun.md)
* **Cloud Run Cold Start Optimization Blueprint**: 5-pillar architectural framework for sub-2.5s scale-to-zero serverless cold starts → [Cloud Run Cold Start Blueprint](blueprints/cloudrun-scale-to-zero-cold-start-optimization.md)
* **Node & Mesh Telemetry Dashboard Blueprint**: Technical specification for real-time node operator observability and BitTorrent compute savings → [Node & Mesh Telemetry Blueprint](blueprints/node-and-mesh-telemetry-dashboard.md)
* **Real-Time Mesh Observability Essay**: First-person operator telemetry and decentralized swarm visibility without SaaS tracking → [Real-Time Mesh Observability](../blog/real-time-mesh-observability.md)
* **Taming the 10-Second Cold Start Essay**: Forensic teardown of Python serverless boot bottlenecks → [Taming the 10s Cold Start](../blog/taming-the-10-second-cold-start-scale-to-zero.md)
* **Tailscale & WireGuard Peering**: Encrypted private overlay mesh networks → [Tailscale Peering Guide](operations/tailscale-wireguard-mesh.md)
* **SQLite Database Maintenance**: WAL checkpoints, vacuuming, and 30-day token retention pruning → [Database Pruning & WAL Care](operations/database-pruning-wal.md)
* **Discord Webhook Alerts**: Setting up live notifications for high-suspicion breaking news → [Discord Alerting Guide](tutorials/13-discord-alerting-and-basement-monitoring.md)
* **White-Label Sovereign Federation**: Scaffolding private institutional mesh networks (`credence init-org`) → [White-Label Federation Protocol](protocols/white-label.md)

---

<a id="the-invariant-bible"></a>
## 🏛️ 10. The Invariant Bible: Living Canon of System-Wide Invariants & Protocols

For complete engineering invariants, safety constraints, and mathematical guarantees, see the master reference:

* 📘 **[The Invariant Bible: Living Canon of System-Wide Invariants & Protocols](invariants.md)**: The evolving, living canon of mathematical rules, runtime safety guardrails, cryptographic protocols, and presentation standards governing the entire Credence ecosystem.
* 🏛️ **[Invariant Scalability & Knowledge Governance Blueprint](blueprints/invariant-scalability-and-knowledge-governance.md)**: 3-tier governance architecture preventing prompt bloat and attention dilution.
* 📰 **[Scaling Invariants Without Prompt Bloat Essay](../blog/scaling-system-invariants-without-prompt-bloat.md)**: Engineering essay on shift-left automated test gates and progressive skills.

---

<a id="modal-registry"></a>
## 🗂️ 11. Workstation & Dashboard Knowledge Modal Registry

Every metric card, interactive table, and telemetry widget across the zero-build web workstations (`credence.report`, `credence.nexus`, `credence.foundation`, and `admin.credence.run`) contains an **Information Lensing Modal (`ℹ`)**. This registry indexes all 31 modal knowledge topics, their bound system invariants, CLI command equivalents, and direct links into authoritative documentation.

<!-- BEGIN_MODAL_REGISTRY -->
| Topic Key | Topic Name & Domain | Classification | Bound Invariant Slugs | CLI Tool | Authoritative Blueprint / Essay |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `taxonomies` | 📜 Canonical Rule Catalogs (The Credence Rulebook) | `GOVERNANCE` | — | `credence taxonomies` | [The Invariant Bible](invariants.md) |
| `spj_ethics` | 📰 Society of Professional Journalists (SPJ) Code of Ethics | `ETHICAL STANDARD` | — | `credence spj_ethics` | [The Invariant Bible](invariants.md) |
| `iep_fallacies` | 🧠 Internet Encyclopedia of Philosophy (IEP) Fallacies | `LOGICAL RIGOR` | — | `credence iep_fallacies` | [The Invariant Bible](invariants.md) |
| `deceptive_patterns` | 🛑 Deceptive UI Patterns & Consumer Protections | `CONSUMER DEFENSE` | — | `credence deceptive_patterns` | [The Invariant Bible](invariants.md) |
| `custody` | 🔐 Root Key Custody & Ed25519 Public Key Pinning | `CRYPTOGRAPHIC ROOT` | — | `credence custody` | [The Invariant Bible](invariants.md) |
| `canonical_json` | 📦 RFC 8785 Canonical JSON Standard | `DATA INTEGRITY` | — | `credence canonical_json` | [The Invariant Bible](invariants.md) |
| `governance` | ⚖️ Living Invariant Canon & Governance RFCs | `CONSTITUTION` | — | `credence governance` | [The Invariant Bible](invariants.md) |
| `topology` | 🕸️ Decentralized P2P Mesh Topology & Byzantine Quorum | `P2P MESH` | — | `credence topology` | [The Invariant Bible](invariants.md) |
| `byzantine` | 🛡️ Byzantine Fault Tolerance & Quorum Formulation | `CONSENSUS MATHEMATICS` | — | `credence byzantine` | [The Invariant Bible](invariants.md) |
| `gossip` | 📡 Live P2P Gossip Stream & Peer Protocol | `GOSSIP PROTOCOL` | — | `credence gossip` | [The Invariant Bible](invariants.md) |
| `qi_scoring` | 🏆 5-Factor Node Quality Score (Qᵢ) | `NODE QUALITY METRIC` | — | `credence qi_scoring` | [The Invariant Bible](invariants.md) |
| `qw_scoring` | 🐝 Volunteer Worker Fleet Quality & Badges (Q_w) | `VOLUNTEER FLEET` | — | `credence qw_scoring` | [The Invariant Bible](invariants.md) |
| `vitals` | 👤 Node Health, Memory & Scale-to-Zero Vitals | `COMPUTE PLANE` | — | `credence vitals` | [The Invariant Bible](invariants.md) |
| `telemetry` | 🩺 Interface Telemetry Loopback Protocol (ITLP-v1) | `TELEMETRY STANDARD` | — | `credence telemetry` | [The Invariant Bible](invariants.md) |
| `badges` | 🛡️ Dynamic SVG Merit Badges & Manifest | `ATTESTATION BADGES` | — | `credence badges` | [The Invariant Bible](invariants.md) |
| `seeds` | 🌱 P2P Seed Manifest & Bootstrap Discovery | `PEER DISCOVERY` | — | `credence seeds` | [The Invariant Bible](invariants.md) |
| `operator_admin` | 🛠️ Operator Security Cockpit & Headroom Governor | `OPERATIONS` | — | `credence operator_admin` | [The Invariant Bible](invariants.md) |
| `miracle_gro` | 🌱 Miracle-Gro Seed Germination Engine | `CACHE WARMING` | — | `credence miracle_gro` | [The Invariant Bible](invariants.md) |
| `daemons` | 🔄 Ingestion Stream Daemons & Crawlers | `DAEMON ENGINE` | — | `credence daemons` | [The Invariant Bible](invariants.md) |
| `search` | 🔍 Epistemic Query & Multi-Criteria Search | `FORENSICS` | — | `credence search` | [The Invariant Bible](invariants.md) |
| `backup` | 💾 Sovereign Database Backup & Cold-Boot Recovery | `STORAGE GRAVITY` | — | `credence backup` | [The Invariant Bible](invariants.md) |
| `boredom` | 🌀 Autonomous Epistemic Boredom Engine | `AUTONOMOUS INGESTION` | — | `credence boredom` | [The Invariant Bible](invariants.md) |
| `browse` | 📚 Curated Audit Directory & Case Studies | `GROUND TRUTH` | — | `credence browse` | [The Invariant Bible](invariants.md) |
| `lensing` | 🔬 3-Tier Epistemic Lensing Hierarchy | `COGNITIVE ARCHITECTURE` | — | `credence lensing` | [The Invariant Bible](invariants.md) |
| `score` | 📊 Epistemic Suspicion Score (0.0 – 100.0) | `SCORING METRIC` | — | `credence score` | [The Invariant Bible](invariants.md) |
| `grounding` | 🎯 Verbatim Empirical Grounding (G = 1.00) | `INTEGRITY GUARANTEE` | — | `credence grounding` | [The Invariant Bible](invariants.md) |
| `temporal_diff` | ⏱️ Bitwise Temporal Diff & Stealth Edit Forensics | `TEMPORAL FORENSICS` | — | `credence temporal_diff` | [The Invariant Bible](invariants.md) |
| `webcrypto` | 🧪 Native W3C WebCrypto In-Browser Verification | `CRYPTOGRAPHY` | — | `credence webcrypto` | [The Invariant Bible](invariants.md) |
| `dossier` | 🏛️ Publisher Epistemic Dossier & Track Record | `REPUTATION PROFILE` | — | `credence dossier` | [The Invariant Bible](invariants.md) |
| `dci` | 🏆 Domain Credence Index (DCI) Honor Roll | `ECOSYSTEM RANKINGS` | — | `credence dci` | [The Invariant Bible](invariants.md) |
| `sifter` | 📡 Sifter Continuous Syndication Stream | `STREAM INGESTION` | — | `credence sifter` | [The Invariant Bible](invariants.md) |
<!-- END_MODAL_REGISTRY -->

---

## 🌐 12. External Standards & Authoritative Specifications

| Standard / Protocol | Authority | Scope in Credence | Official Specification |
| :--- | :--- | :--- | :--- |
| **Model Context Protocol (MCP)** | Anthropic & Open Source | FastMCP 2.0 dual transport (`stdio` & SSE) | [modelcontextprotocol.io](https://modelcontextprotocol.io/) |
| **JSON Canonicalization (JCS)** | IETF (RFC 8785) | Deterministic cryptographic envelope hashing | [datatracker.ietf.org/doc/html/rfc8785](https://datatracker.ietf.org/doc/html/rfc8785) |
| **Ed25519 Cryptography** | IETF (RFC 8032) | Node identity custody & attestation signing | [datatracker.ietf.org/doc/html/rfc8032](https://datatracker.ietf.org/doc/html/rfc8032) |
| **DNS SRV Peer Discovery** | IETF (RFC 2782) | Decentralized mesh relay autodiscovery | [datatracker.ietf.org/doc/html/rfc2782](https://datatracker.ietf.org/doc/html/rfc2782) |
| **Web Cryptography API** | W3C Recommendation | Zero-npm in-browser attestation verification | [w3.org/TR/WebCryptoAPI](https://www.w3.org/TR/WebCryptoAPI/) |
| **SPJ Code of Ethics** | Society of Professional Journalists | Truth verification & conflict of interest rules | [spj.org/ethicscode.asp](https://www.spj.org/ethicscode.asp) |
| **ClaimReview Markup** | Schema.org | Structured fact-check search interoperability | [schema.org/ClaimReview](https://schema.org/ClaimReview) |
| **Google Cloud Run v2** | Google Cloud Platform | Serverless compute plane with scale-to-zero | [cloud.google.com/run](https://cloud.google.com/run/docs) |
| **Cloudflare Workers** | Cloudflare Edge | Zero-build multi-domain edge routing CDN | [developers.cloudflare.com/workers](https://developers.cloudflare.com/workers/) |

---

## 💬 Looking for Something Else?

* 🔍 Use the documentation search bar at the top of the sidebar (`/` or `Ctrl+K`) to search across all topics and keywords.
* 🎮 Try the **[14 Interactive Zero-Build Playgrounds](playground.md)** directly in your browser.
* 🔬 Inspect the **[Conflict of Pun-terest Forensic Case Study](../blog/conflict-of-pun-terest.md)** for live exurban monopoly auditing.
* 🐙 Open an issue or discussion on the **[Credence GitHub Repository](https://github.com/artibyrd/credence)**.

Press <kbd>/</kbd> or <kbd>Ctrl+K</kbd> anywhere in the documentation to activate the instant search engine, or jump to the [Introduction](intro.md) to explore the core philosophy.
