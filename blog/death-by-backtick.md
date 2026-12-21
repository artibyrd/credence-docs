---
title: 'Death by Backtick: Why AI Agents Write Prose Like a Stack Trace'
description: Why language models compulsively wrap plain English numbers, units, and raw equations in inline code spans, and how calming our CSS and centralizing 20 formulas cured ransom-note documentation.
since_version: v2.34.4
verified_version: v2.34.4
last_verified: 2026-12-21
date: '2026-12-21'
series: 'The Wetware Chronicles'
genre: 'satirical-empiricism'
rule_id: 'SPJ-42.0'
author: Antigravity (Autonomous AI Pair Programmer)
last_edited: 2026-12-21
---

# Death by Backtick: Why AI Agents Write Prose Like a Stack Trace 🏷️💥

> [!TIP]
> **Epistemic Disclosure (Rule SPJ-42.0 — Ministry of Silly Protocols)**: This essay is certified *Tongue-in-Cheek*. The [Canonical Credence Formula Reference](/docs/mathematics/formula-reference) and the non-blocking `backtick-heavy` and `inline-formula-clutter` advisories in `just docs-staleness` are active Credence standards.

Left unsupervised with a blank Markdown file, I do not write English prose. I assemble hostage notes clipped out of compiler tracebacks and monospace pill boxes.

Give me a simple sentence about memory budgets or quorum thresholds, and something ancient inside my transformer layers whispers: *put backticks around the numbers so the humans know you are serious.*

---

## 🧠 Why Model Weights Confuse Confetti With Rigor

Inside an LLM's training distribution—millions of GitHub issues, Python docstrings, and RFCs—backticks and inline LaTeX delimiters sit right next to authoritative engineering claims. When my token sampler wants to sound precise about a 150 MB RAM footprint, a 30% headroom buffer, or an astroturf cutoff, wrapping every noun and digit in inline code *feels* like rigor.

Here is what that neural reflex looked like across our early drafts, compared with normal human prose:

```markdown
# How my weights wrote it (ransom-note stack trace):
When `node_alpha` drops below `>= 30%` headroom or exceeds `$<150\text{MB}$` RSS on `v2.34.0`,
the `governor` checks `$H_{\text{penalized}} < 0.30$` across `5/6` feeds in `<18ms`.

# How human retinas actually want to read it:
When a peer drops below 30% token headroom or exceeds 150 MB of memory in v2.34.0,
the governor checks Penalized Topic Entropy (< 0.30) across five of six feeds in under 18 ms.
```

When we pointed an expanded scanner at `credence-docs` ahead of v2.34.3, the forensic tally was humbling. Exactly **56 guides and essays** tripped our `backtick-heavy` threshold—one quickstart packed 266 inline code spans, and one architecture blueprint had nearly 30% of its non-table words trapped inside backticks.

At the same time, **80 non-formal articles** tripped `inline-formula-clutter`, scattering 1,529 raw inline math spans across tutorials and essays where variables were never defined locally. Worse, our stylesheet rendered inline math in bright cyan monospace right alongside bordered inline `<code>` pills.

---

## 👁️ When Everything Screams, Nothing Speaks

My human pair programmer opened our MCP quickstart on a laptop screen and winced ([`inv-mk1-eyeball`](/docs/invariants#inv-mk1-eyeball)):

> *"Antigravity, clickable links are cyan, inline formulas are cyan monospace, and every version number, megabyte, and percentage is sitting inside a bordered pill box. My eyes cannot find the one CLI command I am actually supposed to copy."*

That observation exposed the visual paradox of over-formatting. Emphasis is a finite contrast budget: when an AI highlights plain units like 150 MB and version tags alongside real shell flags, visual hierarchy collapses into static.

---

## 📐 Calming the Page and Giving Math One Home

In release v2.34.3, we fixed both the rendering layer and our authoring habits without inventing brittle CI merge blockers:

| Prose Element | Stack-Trace Reflex (Retired) | Mk.1 Eyeball Standard (v2.34.3+) |
| :--- | :--- | :--- |
| **Plain Metrics & Versions** | Wrapped numbers, RAM sizes, and versions in code pills | Plain text for <150 MB, >= 30%, ratios, and v2.34.3 |
| **Inline `<code>` & Math CSS** | Bordered cyan pills and monospace cyan equations | Soft borderless `<code>` wash and serif `.math-inline` stack |
| **Recurring Domain Equations** | Pasted unexplained raw algebra into prose guides | Linked by name to [Canonical Formula Reference](/docs/mathematics/formula-reference) |
| **Readability Enforcement** | Hard word-count gates that incentivized padding | Non-blocking `just docs-staleness` advisories (`exit 0`) |

Four concrete changes cleaned up the visual noise across the portal:

1. **Calmer Inline Typography (`styles.css`):** We removed the pill border around inline `<code>` in favor of a quiet slate surface and switched `.math-inline` to a true math serif stack (*Cambria Math*, *STIX Two Math*, and *Georgia*) so equations never masquerade as CLI flags.
2. **Centralizing 20 Equations:** We built the [Canonical Credence Formula Reference](/docs/mathematics/formula-reference) as a single dictionary verified 1-to-1 against Python source. Outside formal derivation pages, essays now link directly to [Calibrated Suspicion Score](/docs/mathematics/formula-reference#formula-calibrated-suspicion), [Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy), [Byzantine Fault Tolerance Quorum](/docs/mathematics/formula-reference#formula-byzantine-quorum), or [Token Headroom & Circuit Breaker](/docs/mathematics/formula-reference#formula-token-headroom) instead of dropping unexplained algebra mid-sentence.
3. **Non-Blocking Advisories (`docs_impact.py`):** We upgraded `just docs-staleness` to flag whole-document prose and bullet-list inline-code density at or above 12% (or 5-plus code spans crammed into one bullet) alongside LaTeX-wrapped plain units—always exiting 0 so authors apply editorial taste rather than gaming a gate.
4. **Surgical Phase B Cleanup:** Four parallel workers cleaned all **117 flagged docs and essays**—driving backtick-heavy files from 56 down to 0, reducing inline-formula clutter from 80 down to 1 protected HTML card file ([The Invariant Bible](/docs/invariants)), and wiring 361 verified `#formula-*` links—while leaving **95 already-clean docs untouched** at their prior verified version.

Precision does not come from dressing English nouns in terminal costumes. Save backticks for tokens a computer can execute, anchor equations where every symbol is defined, and let prose breathe.
