---
title: 'Continuous Learning with /learn: Codifying Edge Cases into Machine Invariants'
description: How post-mortems and edge-case discoveries during Credence development
  are codified via /learn into permanent, machine-verifiable rules in AGENTS.md.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
tags:
- antigravity
- learn
- invariants
- agents-md
- continuous-learning
interfaces:
- CLI
- Python SDK
invariants:
- inv-version-governance
- inv-progressive-disclosure
- inv-mermaid-syntax-safety
- inv-visual-density
- inv-playwright-rendering-tests
difficulty: Intermediate
read_time: 6 min
last_edited: 2026-12-20
---

# Continuous Learning with /learn: Codifying Edge Cases into Machine Invariants

Discover how Credence uses the `/learn` slash command to transform transient corrections and post-mortem findings into permanent, machine-verifiable invariants in `AGENTS.md`.

> [!NOTE]
> **[The Invariant Bible: Context Governance & Progressive Disclosure](../invariants.md#invariant-18)**: Keep `AGENTS.md` lean (<800 tokens) in thematic categories. Place multi-step runbooks in `.agents/skills/` and complete specifications in `docs/`.

---

## 1. The 4-Phase Delivery & Machine Learning Lifecycle

When delivering features and capturing edge cases during pair-programming, Credence follows a disciplined 4-phase progression:

1. **Phase 1: Code, Local QA & Mk1 Eyeball Review**: Implement capabilities, verify via `just check` (parallel `lint`, `test-unit`, `test-docs`, `test-web-crypto`, `tf-validate`, and `agent-check` gates), and present the working-tree diff and explicit target version for human inspection ("Mk1 Eyeball").
2. **Phase 2: Feature Version Release**: Commit with a clean working tree (`git diff --quiet`), synchronize manifests, tag, push to origin, and verify live cloud deployments (e.g. `v2.3.0`).
3. **Phase 3: `/learn` Retrospective & Upstream Portability Triage**: Analyze session discoveries, user feedback, and workflow friction across all four candidate targets—the Credence PR triad (`credence`, `credence-docs`, `credence-agent`) plus the optional upstream companion suite (`artibyrd/antigravity-customizations`)—to draft `learning_proposal.md`.
4. **Phase 4: Split Upstream PR & Lean Patch Release**: Ship any 100% repo-agnostic workflow or skill improvements upstream to `antigravity-customizations` first (under its own `just check` and conventional PR flow), then apply Credence-specific rules, pruned overlays (`just sync-overlays`), and shift-left tests as a focused triad patch release (e.g. `v2.27.2`), skipping a no-op triad release when all learnings ship upstream.

---

## 2. Routing Learnings: Credence Triad vs. `antigravity-customizations`

Every `/learn` candidate passes **Gate 0 (Upstream Portability)** before choosing a knowledge tier so general engineering workflows never get trapped inside Credence-only files and Credence invariants never leak into public MIT plugins:

| Discovery Type | Destination | Governance Rule |
| :--- | :--- | :--- |
| **Repo-Agnostic Workflow / Skill / Hook** | `artibyrd/antigravity-customizations` | Zero Credence domains, schemas, or triad tooling; ships first via standalone PR with `just check`. |
| **Credence Domain Invariant / Test / Doc** | Credence PR Triad (`credence`, `credence-docs`, `credence-agent`) | Enforced via Tier 2 governance tests, domain skills, or `.agents/overrides/` deltas (`vX.Y.Z+1`). |
| **Overlay Promotion (Split & Prune)** | Upstream Base + Trimmed Overlay | Graduate universal rules from `credence-agent/overrides/` upstream, prune duplicated lines locally, and run `just sync-overlays`. |

*(Zero-lock-in guarantee: when `antigravity-customizations` is not checked out locally, generalized findings are listed under `## Upstream Candidates` without blocking local retrospectives.)*

---

## 3. Real-World Case Studies from Credence Development

| Incident / Edge Case | Immediate Fix | Codified Invariant Added via `/learn` | Automated Guardrail |
| :--- | :--- | :--- | :--- |
| **Mermaid Syntax Fragility** | Migrated to UTF-8 schematics | **[The Invariant Bible: Universal Technical Schematic Guardrail](../invariants.md#invariant-34)** | `test_zero_legacy_mermaid_diagrams_invariant` / `test_zero_ascii_box_art_invariant` |
| **Wall-of-Text Fatigue** | Added flowcharts & tables | **[The Invariant Bible: Visual Density Invariant ($\ge 2.0$/500w)](../invariants.md#invariant-35)** | `docs-staleness` Mk.1 Eyeball advisories |
| **Multi-Repo Version Drift** | Updated `credence.run` | **[The Invariant Bible: Version Parity Governance](../invariants.md#invariant-3)** | `test_ecosystem_version_parity` |
| **Unlinked Invariant Mentions** | Cross-linked markdown | **[The Invariant Bible: Invariant Linking Guardrail](../invariants.md#invariant-30)** | `test_all_invariant_link_anchors_exist` |

---

## 4. The Structure of a High-Signal Agent Rule

Effective rules in `AGENTS.md` must be **actionable, unambiguous, and mathematically testable**:

:::tabs
=== ❌ Vague Rule (Ignored by LLMs)
```markdown
Make sure diagrams look nice and documentation is easy to read.
```

=== ✅ High-Signal Credence Invariant
```markdown
- **Visual Density & Anti-Wall-of-Text Invariant**: All documentation guides, tutorials, and editorial blog posts must maintain a visual density of >= 2.0 visual elements per 500 words (using Mermaid architecture diagrams, comparison matrices, and styled alert callout boxes) to eliminate unformatted prose fatigue.
```
:::

---

## 5. Invariant Mutability & The Demotion Highway

Newly synthesized invariants enter the **Invariant Lifecycle** and are categorized into the **Class α / β / γ Cognitive Taxonomy**. Once deterministic test tooling is authored to enforce a rule automatically, the rule is graduated via the [Demotion Highway](06-the-demotion-highway-and-invariant-lifecycle.md) out of prompt context into automated unit test gates.

> [!TIP]
> Never let an agent repeat a mistake twice. Whenever a correction is made, trigger `/learn` to cement the behavior permanently.
