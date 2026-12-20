---
title: Introduction & Overview
description: 'Welcome to Credence: the open epistemic trust engine for AI and the
  web.'
since_version: v1.0.0
verified_version: v2.33.0
last_verified: 2026-12-20
---

# Welcome to Credence 🛡️

AI assistants can accidentally trust clickbait articles, repeat promotional hype, or invent fake citations. **Credence** is an open-source **epistemic** (truth-verification) engine that plugs directly into your AI assistant (like Google Antigravity, Claude Desktop, Cursor, or Cline) — auditing web articles, news stories, and research claims for **clickbait, logical fallacies, and deceptive tactics**, and backing every warning with **100% exact verbatim quotes from the original text** so there are zero fabricated citations.

*How it feels in practice:* Paste a news link into Google Antigravity and ask *"Is this article trustworthy?"* — Credence returns a `0–100` suspicion score along with the exact quoted sentences showing any unnamed sources, logical fallacies, or clickbait tactics.

Credence produces **transparent, verifiable receipts** anyone can inspect and connects via **MCP** (Model Context Protocol — an open plugin standard letting AI assistants call external tools). It starts completely free with no account or paid AI **API key** (a developer key for cloud models like Gemini or Claude): connect to our free hosted cloud server, run `$0.00` offline built-in pattern-matching rules (**heuristics**), or optionally plug in your own cloud AI model (**LLM**) or local [Ollama](https://ollama.com/) (free software for running AI models on your computer).

> [!NOTE]
> 🎮 **New here? Start in 60 seconds (no coding required):** Connect your AI assistant with one link in the **[MCP Quickstart](quickstart-mcp.md)** *(zero downloads in Google Antigravity, Cursor, Cline, and paid Claude Desktop plans; free Claude Desktop plans need a quick free Node.js helper install)*, or try Credence right in your web browser with our **[12 Interactive Playgrounds](playground.md)** (visual demos showing how Credence spots copied articles, caps AI spending, and coordinates a shared network of independent computers) and the **[Conflict of Pun-terest Forensic Case Study Workbench](../blog/conflict-of-pun-terest.md)** — a real local-news audit of *InMaricopa* with live clickable quote evidence and policy reform simulation.

---

## 🎯 Choose Your Path

### Start Using Credence

| Your Goal | Recommended Starting Point | Time Needed |
| :--- | :--- | :--- |
| **⚡ Connect Google Antigravity, Claude, Cursor, or Cline (No coding needed)** | [Quickstart: MCP AI Assistant](quickstart-mcp.md) | **< 60 seconds** |
| **💻 Run a quick command-line (CLI) audit in a terminal window** | [Auditing Webpages & Text Walkthrough](walkthroughs/01-auditing-webpages-and-text.md) | **< 60 seconds** |
| **🐝 Let your computer help check articles & earn merit badges (Volunteer Worker)** | [Quickstart: Volunteer Worker](quickstart-worker.md) | **2 minutes** |
| **🏛️ Host a sovereign (self-hosted) team coordinator** | [Quickstart: Sovereign Node](quickstart-node.md) | **5 minutes** |
| **🧭 Compare all roles & graduation path** | [The Credence Graduation Path Hub](quickstart.md) | **1 minute** |

### Explore, Learn & Reference

| Your Goal | Recommended Starting Point | Time Needed |
| :--- | :--- | :--- |
| **🎮 Try interactive browser playgrounds** | [Interactive Browser Playgrounds](playground.md) | **Instant (Zero Install)** |
| **🔬 Inspect live local-news forensic case study** | [Conflict of Pun-terest: InMaricopa Case Study](../blog/conflict-of-pun-terest.md) | **2 minutes** |
| **🧭 Find a specific command or topic** | [Topic Index & Concept Directory](topic-index.md) | **Instant** |
| **📰 Get an automated morning news brief** | [Morning Digest Walkthrough](walkthroughs/04-morning-digest-briefings.md) | **3 minutes** |
| **🌐 Explore reports in your browser** | [Web Report Viewer](https://credence.report/viewer.html) | **Instant** |
| **🕸️ See how independent nodes share audits & vote on scores (peer-to-peer mesh)** | [3-Node Mesh Quickstart](tutorials/05-mesh-quickstart.md) | **5 minutes** |
| **🧩 Optional (Contributors): AI coding app (IDE) plugins & custom instructions** | [Antigravity Customizations & Skill Overlays](agentic/08-antigravity-customizations-and-skill-overlays.md) | **2 minutes** |

---

## 🌐 Public Websites & Server Links (Endpoints & Domains)

| Website / Server Link | Role |
| :--- | :--- |
| **[`credence.run`](https://credence.run)** | Main project hub and public server that shares past fact-checks and coordinates volunteer audits |
| **`https://mcp.credence.run/mcp`** | Hosted MCP server link you paste into your AI app's settings — don't open in a web browser (only try `https://mcp.credence.run/sse` if an older AI app shows an error) |
| **[`credence.nexus`](https://credence.nexus)** | Public peer-to-peer mesh map, contributor leaderboard, and admin-only (access-key protected) hosted Admin Deck |
| **[`credence.report`](https://credence.report/viewer.html)** | Browser receipt viewer for inspecting and verifying signed receipts |
| **[`docs.credence.run`](https://docs.credence.run)** | This interactive documentation portal and live playgrounds |

---

## 💡 The 4 Pillars of Grounded Truth

Credence is built around four fundamental design principles:

### 1. 🔍 Verbatim Evidence (Zero Hallucinations)
Every flagged violation requires an exact, word-for-word quote from the original source text (100% verbatim grounding ratio, $G=1.00$). If an AI model flags a claim but cannot quote the exact sentence from the page, the finding is discarded.

### 2. 📜 Established Ethical & Logical Standards
Audits are evaluated against established, public **taxonomy** (categorized rulebook) catalogs:
* **SPJ (Society of Professional Journalists) Ethics**: Unnamed sources, unverified allegations, conflicts of interest.
* **IEP (Internet Encyclopedia of Philosophy) Logical Fallacies**: Ad Hominem, Straw Man, False Dilemma, Circular Reasoning.
* **Deceptive UI Patterns**: Fake countdown urgency, confirmshaming (guilt-tripping opt-out buttons), hidden costs.

### 3. 🎭 Smart Satire Awareness (Poe's Law)
Under *Poe's Law* (the internet rule that parody is easily mistaken for sincerity), suspicion scores run on a `0.0` (Clean) to `100.0` (Deceptive) scale (`0.0–15.0` `CLEAN`, `>15.0–40.0` `LOW_SUSPICION`, `>40.0–70.0` `SUSPICIOUS`, `>70.0–100.0` `DECEPTIVE`). Legitimate humor and parody (*The Onion, The Babylon Bee*) are tagged with the explicit `SATIRE_PARODY` classification and scored neutrally (`0.0 / 100.0`), preventing false alarms while signaling downstream AI agents not to treat hyperbole as literal fact. However, bad-faith disinformation attempting to cloak defamatory allegations as "humor" is strictly intercepted.

### 4. 🔏 Tamper-Proof Cryptographic Receipts
Every evaluation produces a cryptographically signed receipt (also called an **attestation** across these docs), saved in your local database — or in the hosted coordinator's shared **cache** (saved past results) when using our free cloud server — and exportable (via CLI or local mode) as a downloadable `.credence.json` data file signed with **Ed25519** (a digital signature algorithm). Browse public catalog receipts or drag-and-drop your own exported files into [`credence.report/viewer.html`](https://credence.report/viewer.html) (see the [Auditing Walkthrough](walkthroughs/01-auditing-webpages-and-text.md)). Anyone can verify that the score and quoted evidence haven't been altered by anyone who shares it.

---

## 🏛️ How Credence Works

When connected to the shared network, three roles cooperate (or you can run standalone CLI / local MCP strictly on your laptop with no server or peer network):
* **Consumers (AI Assistants / CLI):** Request credibility checks on URLs or text.
* **Coordinator Nodes (Hosted or Self-Hosted):** Serve cached results instantly, place uncached URLs onto a shared volunteer job queue (**mempool**), and combine signed results into a consensus score.
* **Volunteer Workers:** Claim queued jobs, run their own cloud or local Ollama AI model (LLM) to verify verbatim quotes, and submit cryptographically signed receipts.

Under the hood, those workflows sit across three independent technical layers *(optional technical architecture — safe to skip if you just want to use Credence)*:
1. **Browser UI Layer**: Static HTML/JS dashboards and in-browser signature verification (`WebCrypto`, the browser's built-in cryptography API) — no npm build step required even if you self-host.
2. **Auditing Engine (Compute Layer)**: Runs locally for CLI/MCP audits (fetching articles and running offline heuristics or AI model checks), or as a FastAPI (Python web framework) / MCP coordinator server that manages queues and consensus.
3. **Optional Peer-to-Peer Mesh Layer**: Self-hosted nodes can optionally connect in a sparse peer network using a **gossip protocol** (each node links to a few neighbors and forwards new signed receipts until the network syncs) to share verified audits across organizations.

---

## 🖥️ The 4 Universal Interfaces

You can audit links and inspect receipts through 4 interfaces (your AI assistant [MCP], the terminal [CLI], and the Interactive Terminal Dashboard [TUI] all run full fact-checks; the Browser Web UI is a read-only viewer that verifies signed receipts):

* **⚡ AI Assistant Integration (MCP — No coding required)**: Equip Google Antigravity, Claude Desktop, Cursor, and Cline with fact-checking tools via our free hosted cloud server (`https://mcp.credence.run/mcp`, or `https://mcp.credence.run/sse` for older apps — built on FastMCP 2.0, no extra FastMCP plugin needed; zero downloads except a quick free Node.js helper on free Claude Desktop plans) or privately on your own computer (`local stdio` — direct local background connection) — see [MCP Quickstart](quickstart-mcp.md).
* **🌐 Browser Web UI ([`credence.report`](https://credence.report/viewer.html) — No coding required)**: High-contrast browser report viewer that verifies digital signatures right inside your web browser (no server needed).
* **🖥️ Command Line (CLI — For terminal users)**: Fast audits, machine-readable data output (JSON) for custom scripts, and automated code-pipeline checks (CI/CD) — see [Auditing Webpages & Text Walkthrough](walkthroughs/01-auditing-webpages-and-text.md).
* **📟 Interactive Terminal Dashboard (TUI — For terminal users, built with Textual)**: Full-screen 9-tab keyboard-driven terminal dashboard with live citation highlighting and taxonomy explorer — see [TUI Workstation Guide](integrations/tui-workstation.md).

---

## 📚 Deep Dives & Advanced References

When you're ready to explore under the hood:

* 🧭 **[Topic Index & Concept Directory](topic-index.md)**: Searchable directory of all commands, settings, and core safety guarantees (invariants).
* 🧩 **[Optional Contributor Workflow Suite: Antigravity Customizations & Skill Overlays](agentic/08-antigravity-customizations-and-skill-overlays.md)**: Optional developer workflow plugins and repo-specific AI coding agent instructions (not required to use Credence), compatible with Antigravity, Claude Code, Cursor, and Codex via `.agents/overrides/`.
* 🎓 **[Hands-On Tutorials](tutorials/01-clickbait-teardown.md)**: Step-by-step forensic teardowns and fault-injection chaos labs (simulating broken or malicious nodes to test network recovery).
* 🏛️ **[The Invariant Bible](invariants.md)**: Master architectural, mathematical, and safety guarantees.
* 🗺️ **[Roadmap & Horizons](roadmap.md)**: Current development roadmap, completed milestones, and upcoming horizons.
* 📜 **[Release Changelog](changelog.md)**: Version history, updates, and release notes across releases.
* 📐 **[Mathematics of Robust Consensus](mathematics/robust-consensus-proofs.md)**: Formal proofs for weighted medians (outlier-resistant consensus scores) and The Galileo Rule (protecting lone grounded dissenters).
* ☁️ **[GCP Cloud Run Deployment](deployment-cloudrun.md)**: Production Google Cloud Platform (GCP) Terraform (automated cloud-server setup templates) with $15/mo billing budget alert.
