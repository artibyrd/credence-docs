---
title: 'Tutorial 12: Climbing the Epistemic Tiers (From Sprout to Sovereign)'
description: Progress through the 5 node tiers, earn empirical domain expertise, and unlock live SVG merit badges.
since_version: v1.12.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 12
last_edited: 2026-12-21
---

# Tutorial 12: Climbing the Epistemic Tiers (From Sprout to Root Anchor)

In this tutorial, you will learn how a Credence node earns reputation through grounded audits, advances through the **5 `EpistemicTier` levels**, and exports live SVG merit badges.

---

## 1. The 5 Epistemic Node Tiers

Thresholds below match `determine_node_tier()` in `credence/mesh/badges.py` (where Q_i is [5-Factor Node Quality](/docs/mathematics/formula-reference#formula-node-quality), E_i is [Empirical Bayes Domain Expertise](/docs/mathematics/formula-reference#formula-empirical-bayes-expertise), and G is [Verbatim Grounding Ratio](/docs/mathematics/formula-reference#formula-grounding-ratio)):

| Tier | Milestone Requirements | Primary Role |
| :--- | :--- | :--- |
| **`SPROUT`** | Genesis default (no prior history) | Local audits and starter identity |
| **`SIFTER`** | >= 10 evals, Q_i >= 0.60, G >= 0.70 | Ongoing feed sifting and cadence |
| **`AUDITOR`** | >= 50 evals, Q_i >= 0.70, G >= 0.85 | High-grounding peer verification |
| **`SPECIALIST`** | E_i >= 0.80, Q_i >= 0.75, >= 50 evals | Weighted domain authority |
| **`ROOT_ANCHOR`** | Q_i >= 0.85, longevity >= 30 days, G >= 0.80 | Long-term anchor trust |

---

## 2. Step-by-Step Progression

### Step 1: Node Genesis (`SPROUT`)

Initialize your local Ed25519 identity and database:

```bash
credence germinate --burst 3 --profile free
credence identity show
```

### Step 2: Check Mesh Peering & Run Grounded Audits (`SIFTER` → `AUDITOR`)

Audit real articles with verbatim quote extraction so your grounding ratio stays high, and inspect network peering telemetry:

```bash
credence audit "https://example.com/breaking-news" --profile balanced
credence stats --mesh
```

To run a local multi-container mesh simulation, use `just mesh-up 13` (see [Tutorial 05](05-mesh-quickstart.md)).

### Step 3: Track Merit & Build Domain Expertise (`SPECIALIST` → `ROOT_ANCHOR`)

Inspect node merit, domain rankings, and live Byzantine quorum capacity:

```bash
credence merit --mesh
credence rankings quality
```

Maintain steady uptime and grounded citations across multiple distinct domains for 30+ days to qualify for `ROOT_ANCHOR`.

---

## 3. Exporting & Embedding Your SVG Badge

Export a static SVG badge (or Web Component snippet with `--format component`):

```bash
credence badge export verified_auditor --theme dark --style pill --output badge.svg
```

For a live worker profile badge that updates dynamically as you clear mempool bounties, embed:

```html
<img src="https://credence.run/api/badge/worker/YOUR_64_HEX_PUBKEY.svg" alt="Credence Worker Badge" />
```

Replace `YOUR_64_HEX_PUBKEY` with your 64-character lowercase hex Ed25519 public key from `credence identity show`.

---

## 4. Next Steps

- [Interactive 13-Node Mesh Simulator](../playground.md)
- [Unified Merit & Attestation Badge System](../blueprints/unified-merit-and-attestation-badge-system.md)
- [Tutorial 15: Volunteer Compute & Worker Fleet Guide](15-volunteer-compute-and-worker-guide.md)
