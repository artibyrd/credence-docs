---
title: Token Safety Governor
description: In-database token buckets, spending ceilings, thinking token accounting, and automated circuit breakers.
since_version: v1.0.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 1
last_edited: 2026-12-21
---

# Token Safety Governor Specification

The **TokenBudgetGovernor** manages LLM token consumption, cost caps, and reasoning quality to ensure autonomous audits never exhaust shared API quotas or starve interactive developer pairing sessions.

---

## 1. The Token Coexistence Challenge

When developing autonomous AI pipelines that make repeated LLM calls, sharing a single `GEMINI_API_KEY` across background workers and interactive developer pairing creates high operational risk:
- A large feed-sifting or background scraping run could rapidly consume all **TPM (Tokens Per Minute)** or **RPD (Requests Per Day)** quota.
- Interactive pairing with Antigravity encounters unexpected `429 ResourceExhausted` errors, grinding development to a halt.
- Runaway recursive agent loops can incur uncontrolled cloud API billing spikes.

Credence solves this with the **Token Safety Governor Subsystem**, enforcing strict local financial ceilings and offline fallback buffers.

---

## 2. 5-Layer Token Safety Architecture

The Token Safety Governor operates as a hierarchical 5-layer defensive funnel:

| Governor Layer | Subsystem Mechanism | Spend Impact | Headroom Action |
| :--- | :--- | :--- | :--- |
| **Layer 1: P2P Attestation** | Adopts cached Ed25519 receipt from mesh peers | 0 tokens ($0.00) | Instant cache hit |
| **Layer 2: FREE Heuristics** | Regex patterns & Shannon entropy check | 0 tokens ($0.00) | Filters obvious spam |
| **Layer 3: ECONOMY / BALANCED** | `gemini-4-hydrogen` (`low` / `medium`) + `gemini-4-neon` escalation | $0.15–$0.50/day cap | Normal audit execution |
| **Layer 4: Circuit Breaker** | `QUOTA_PRESERVED` trips below 30% headroom | Blocks background spend | Preserves interactive quota |

1. **Layer 1 (P2P Work-Sharing)**: When an article URL or content SHA-256 is received, the node checks its local cache and queries peer nodes. If a valid Ed25519 attestation exists from a peer with [5-Factor Node Quality](/docs/mathematics/formula-reference#formula-node-quality) >= 0.70, it adopts the signed result directly—**saving 100% of LLM inference tokens**.
2. **Layer 2 (Offline Heuristic Pre-Filter)**: If no attestation exists, the document is evaluated against offline structural heuristic rules (clickbait, superlative density, promotional links). If clearly clean or spam, it terminates without calling frontier models (confidence capped at 0.25 per `HEURISTIC_MAX_CONFIDENCE_CEILING`).
3. **Layer 3 (30% Headroom Tripwire)**: Before invoking external inference, the governor checks the rolling token bucket ([Token Headroom](/docs/mathematics/formula-reference#formula-token-headroom)). If current usage exceeds 70% of the hourly ceiling (QUOTA_PRESERVED state), background batch jobs pause and yield to interactive requests.
4. **Layer 4 (DOM Scrubber)**: HTML boilerplate, navbars, ads, and tracking scripts are stripped before LLM ingestion, reducing raw context size.
5. **Layer 5 (Calibrated Thinking Engine)**: Active Gemini 4 models use discrete `thinkingLevel` calibration (minimal, low, medium, or high), mutually exclusive with legacy `thinkingBudget` parameters (see [inv-4k-thinking-budget](../invariants.md#inv-4k-thinking-budget)).

---

## 3. Configuration Parameters (`.env`)

Defaults below match `credence/config.py` (`Settings` and `COST_PROFILES`):

| Variable | Default | Description |
| :--- | :--- | :--- |
| `CREDENCE_PROFILE` | `economy` | Active preset (`offline`, `free`, `economy`, `balanced`, `ultra`). |
| `CREDENCE_GEMINI_API_KEY` | `None` | Isolated API key prioritized over `GEMINI_API_KEY` to separate project quota. |
| `MAX_TOKENS_PER_HOUR` | 50,000 | Hourly safety ceiling; exceeding trips offline fallback. |
| `MAX_TOKENS_PER_DAY` | 300,000 | Rolling 24-hour token consumption cap. |
| `MAX_DAILY_BUDGET_USD` | $0.15 | Maximum estimated USD spend in a 24-hour window. |
| `ENABLE_CIRCUIT_BREAKER` | `True` | Enables graceful offline heuristic fallback when limits are reached. |
| `DEFAULT_SPECIALIST_MODEL` | `gemini-4-hydrogen` | Primary workhorse model for specialist auditors. |
| `DEFAULT_THINKING_LEVEL` | `low` | Qualitative reasoning tier for Gemini 4 / 3.8 (`minimal`, `low`, `medium`, `high`). |
| `DEFAULT_THINKING_BUDGET` | 512 | Legacy budget-mode token count (superseded by `thinkingLevel` on Gemini 4). |
| `ESCALATION_THINKING_BUDGET` | 1,024 | Legacy escalation budget for ambiguous scores on budget-mode models. |

---

## 4. Active Cost Profiles & `thinkingLevel` Allocation

Active profiles in `credence/config.py` standardize on the **Gemini 4 lineup** (prior `gemini-3.7-flash` references are deprecated and retained strictly for historical replay):

| Profile | Primary / Escalation Model | Thinking Level | Daily Cap |
| :--- | :--- | :--- | :--- |
| **`OFFLINE`** | `offline-heuristic` (experimental) | `minimal` (no LLM) | $0.00 |
| **`FREE`** | `gemini-4-hydrogen` | `minimal` | $0.00 (250k tok) |
| **`ECONOMY`** *(default)* | `gemini-4-hydrogen` | `low` (`minimal` triage) | $0.15 (300k tok) |
| **`BALANCED`** | `gemini-4-hydrogen` / `gemini-4-neon` | `medium` (`minimal` triage) | $0.50 (1M tok) |
| **`ULTRA`** | `gemini-4-neon` / `gemini-4-carbon` | `high` (`low` triage, `gemini-4-hydrogen`) | $5.00 (10M tok) |

### Real-Time Governor CLI Commands

Operators can monitor spending and configure limits dynamically:

```bash
# Inspect current token usage, spend, and active headroom
$ credence quota status

# Apply cost optimization and dynamic headroom limits
$ credence quota optimize --apply

# Trip emergency manual circuit breaker
$ credence quota stop --reason "High interactive workload"

# Resume normal autonomous execution
$ credence quota resume
```

---

## 5. Architectural References & Related Documentation

* 📘 [The Invariant Bible](../invariants.md) — Multi-Model Sovereignty & Token Budget Invariants
* 🎮 [Interactive Token Governor Playground](../playground.md)
* 💰 [Mathematical Economics of Truth](../mathematics/economics-of-truth.md)
* 🛠️ [Cost Governance & Dashboard Runbook](../operations/cost-governance-and-dashboard.md)
