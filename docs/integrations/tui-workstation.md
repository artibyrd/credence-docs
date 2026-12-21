---
title: Textual TUI Terminal Workstation Deep Dive
description: Mastering the interactive terminal user interface, keybindings, 9 core
  panes, 3 epistemic lens modes, and real-time inspection.
since_version: v1.7.0
verified_version: v2.34.3
last_verified: 2026-12-21
last_edited: 2026-12-21
---

# Textual TUI Terminal Workstation Deep Dive

Credence includes an interactive terminal workstation powered by **Textual** (`credence tui`).

It provides real-time audit monitoring, grounded citation inspection across 3-tier epistemic lenses, publisher dossiers, token headroom governance, live SRE telemetry, and decentralized P2P mesh consensus directly inside your terminal emulator.

```bash
credence tui
```

![Credence TUI Workstation](../../assets/tui/01-inspector-rich.svg)

---

## 1. Global Keyboard Navigation Reference

The workstation is entirely keyboard-driven with single-key shortcuts:

| Keybinding | Action | Description |
|:---|:---|:---|
| `/` | **Audit URL** | Open modal dialog to submit a live URL for multi-agent evaluation. |
| `1` | **🛡️ Inspector** | Switch to the active epistemic audit & 3-tier violation inspector. |
| `2` | **📚 Taxonomies** | Switch to the registered taxonomy catalog tree (42 active rules; UI header still reads 36). |
| `3` | **🧠 Subjects** | Switch to the hierarchical subject classification registry (alias: `s`). |
| `4` | **📡 Feeds** | Switch to syndicated feeds table with dynamic quality scores (F_j; alias: `f`). |
| `5` | **🏛️ Dossiers** | Switch to domain leaderboards and longitudinal publisher dossiers. |
| `6` | **⚡ Quota** | Switch to real-time token governor and 30% headroom circuit breaker monitor. |
| `7` | **🔑 Identity** | Switch to local cryptographic Ed25519 node identity and public keys. |
| `8` | **🛠️ Ops** | Switch to SRE telemetry, scale-to-zero vitals, and container health (alias: `o`). |
| `9` | **🕸️ Mesh** | Switch to P2P mesh cluster reality and [Byzantine Quorum](/docs/mathematics/formula-reference#formula-byzantine-quorum) (alias: `m`). |
| `v` | **Cycle Lens** | Cycle 3-tier epistemic lenses: **Surface** → **Focus** → **Deep Forensic**. |
| `t` | **Toggle Sentinel** | Toggle Sentinel Mode on the selected feed row in Tab 4. |
| `r` | **Surprise Me** | Select and inspect a random audit from local history. |
| `i` / `?` | **Info Modal** | Open the Invariant Bible and Epistemic Lexicon modal dialog. |
| `e` | **Evaluator** | Jump back to Tab 1 Inspector. |
| `q` | **Quit** | Exit the workstation cleanly. |

---

## 2. Workstation Layout Anatomy

| Layout Region | Contents |
| :--- | :--- |
| **Header & Status Pill** | UTC clock, model profile, headroom %, [Grounding 1.00](/docs/mathematics/formula-reference#formula-grounding-ratio) |
| **9-Tab Bar** | `[1] Inspector` through `[9] Mesh` |
| **Dual-Pane View** | Left: audit/feed/dossier table; Right: evidence, lens, or telemetry detail |
| **Footer** | Active single-key binding bar (`/` Audit, `v` Lens, `t` Sentinel, `q` Quit) |

---

## 3. The 9 Core Workstation Panes

### Tab 1 (`1`): 🛡️ Epistemic Inspector & 3-Tier Lensing
The primary analytical surface for inspecting multi-specialist findings. Select any audit from the sidebar to inspect the calibrated suspicion score, density per 1,000 words, and itemized violations.
* **Surface Lens (1)**: High-level score gauge, trust band, and executive takeaway.
* **Focus Lens (2)**: Grounded violation table and verbatim quote inspections.
* **Deep Forensic Lens (3)**: Ed25519 envelope signature, canonical SHA-256 digest, and timestamp.

---

### Tab 2 (`2`): 📚 Registered Taxonomy Catalogs
Browse all loaded taxonomy rulebooks (SPJ Journalistic Ethics, Informal Logical Fallacies, Deceptive UI Patterns).
* Collapsible tree hierarchy showing catalogs, thematic clusters, rule IDs, and baseline severity ratings.
* Pinned by SHA-256 catalog hashes in accordance with **[The Invariant Bible](../invariants.md#invariant-5)** (Namespaced Fixed Taxonomies).

---

### Tab 3 (`3`): 🧠 Hierarchical Domain Subject Registry
Explore the subject taxonomy used for domain-weighted consensus and specialist routing.
* Multi-tier hierarchy spanning journalism, computing, science, biology, and satire.
* Used to calculate [Empirical Bayes Domain Expertise](/docs/mathematics/formula-reference#formula-empirical-bayes-expertise) and enforce the **[Anti-Diploma Invariant](../invariants.md#invariant-17)**.

---

### Tab 4 (`4`): 📡 Syndicated Feeds Stream
Monitor RSS, Atom, and JSON syndicated feeds partitioned across the swarm via Highest Random Weight (HRW) Rendezvous Hashing. Press `t` on a selected feed row to toggle Sentinel Mode.

![Morning Digest](../../assets/tui/08-morning-digest.svg)

---

### Tab 5 (`5`): 🏛️ Dossiers & Domain Leaderboards
Inspect longitudinal reputation records, Bayesian DCI scores, and trust band transitions for news publishers.

---

### Tab 6 (`6`): ⚡ Quota & Headroom Governor
Real-time token spend gauges, cost ceiling alerts, and 30% headroom circuit breakers across configured LLM adapters.

![Token Quota](../../assets/tui/09-token-quota.svg)

* **Hourly & Daily Headroom**: Remaining percentage and token counts against configured ceilings.
* **Circuit Breaker Status**: Falls back to offline heuristics when limits are approached.

---

### Tab 7 (`7`): 🔑 Cryptographic Node Identity
Inspect local Ed25519 public key pinning, RFC 8785 envelope signing status, and root key provenance.

![Node Identity](../../assets/tui/10-node-identity.svg)

---

### Tab 8 (`8`): 🛠️ SRE Ops Telemetry
Real-time node performance, scale-to-zero idle optimization ($0.00 cost), and container health.

---

### Tab 9 (`9`): 🕸️ P2P Mesh Consensus & Byzantine Quorum
Live network topology reporting active node count (N >= 1), [Byzantine fault tolerance](/docs/mathematics/formula-reference#formula-byzantine-quorum), and peer gossip health. In standalone mode, explicitly reports `STANDALONE` in adherence with the **[Production Telemetry Boundary Invariant](../invariants.md#invariant-25)**.
* Feed quality metric (F_j): weights 35% inverse mean suspicion, 25% [verbatim grounding](/docs/mathematics/formula-reference#formula-grounding-ratio), 20% [topic entropy](/docs/mathematics/formula-reference#formula-penalized-entropy), and 20% freshness.

---

## 4. Multi-Display View Modes

In accordance with **[The Invariant Bible](../invariants.md#invariant-25)**, the TUI supports 3 distinct presentation modes toggled via `v`:

| Mode | Key | Primary Use Case | Output Format |
|:---|:---|:---|:---|
| **Rich Takeaway** | `v` | Human-first executive briefing | Plain-English summary + split-screen evidence |
| **Compact Digest** | `v` | Rapid single-screen triage | Single-line summary + metric badges |
| **Raw JSON** | `v` | Machine ingestion & debugging | Canonical RFC 8785 JSON schema |

:::tabs
=== Rich Executive View
![Rich View](../../assets/tui/01-inspector-rich.svg)

=== Compact Digest View
![Compact View](../../assets/tui/02-inspector-compact.svg)

=== Raw RFC 8785 Schema
![Raw JSON](../../assets/tui/03-inspector-raw-json.svg)

=== Satire Neutralization
![Satire View](../../assets/tui/04-inspector-satire.svg)
:::

---

## 5. Interactive Modals & Real-Time Finding Search

### URL Audit Modal (`/`)
Pressing `/` opens an interactive modal to submit any public URL or local fixture for instant multi-agent evaluation without leaving the terminal:

![Audit URL Modal](../../assets/tui/11-audit-modal.svg)

### Finding Filter Input (Tab 1)
Click the filter input bar above the violations table in Tab 1 (pressing `f` jumps directly to Tab 4 Feeds). As you type, the table filters findings across rule IDs, taxonomy domains, reasoning, and quoted excerpts:

```text
🔍 Filter: MED
-> Filters table to show only MEDICAL_HEALTH (e.g. MED-1.2 Unsubstantiated Cure)
```
