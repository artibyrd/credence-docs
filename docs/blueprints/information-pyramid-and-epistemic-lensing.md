---
title: 'Architectural Blueprint: The Information Pyramid & Epistemic Lensing'
description: The 3-Tier Cognitive Hierarchy, Surface/Focus/Deep Spectrum Lenses, and progressive disclosure UI architecture.
since_version: v1.12.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 10
last_edited: 2026-12-21
---

# Architectural Blueprint: The Information Pyramid & Epistemic Lensing

The **Information Pyramid & Epistemic Lensing Invariant ([inv-epistemic-lensing](/docs/invariants#inv-epistemic-lensing))** governs how complex forensic evidence, mathematical scores, and cryptographic attestations are presented across human and machine interfaces.

---

## 1. The 3-Tier Cognitive Hierarchy

Digital prose auditing produces vast quantities of forensic data (DOM trees, token distributions, SimHash matrices, Ed25519 bytes). Dumping this data in a wall-of-text creates cognitive fatigue. Credence organizes presentation into **3 Decoupled Cognitive Lenses**:

| Epistemic Lens Tier | Information Granularity | Target Persona & Horizon | Cryptographic Proof Depth |
| :--- | :--- | :--- | :--- |
| **Tier 1: Surface (Glance)** | Suspicion Score (0–100), DCI rating, status pill | General readers (<1s) | Color-coded visual status |
| **Tier 2: Focus (Explore)** | Violated rules, verbatim quotes, claim cards | Journalists & researchers (<10s) | Quote exactness ([G = 1.00](/docs/mathematics/formula-reference#formula-grounding-ratio)) |
| **Tier 3: Deep Spectrum (Forensic)** | Canonical RFC 8785 JSON, SimHash, Ed25519 bytes | Forensic auditors & agents (<60s) | Full mathematical proof |

---

## 2. Lens Specifications & Interface Mapping

### 2.1 Surface Lens (Glance: <1 Second)
- **Objective**: Immediate trust comprehension for general readers.
- **Components**: Color-coded SVG pill badge (#10b981 PRISTINE), calibrated numeric score (14.2 / 100), and one-sentence executive summary.
- **Interfaces**: `<credence-badge>` embed, CLI default output, TUI Top Summary bar.

### 2.2 Focus Lens (Explore: <10 Seconds)
- **Objective**: Editorial understanding of specific journalistic defects.
- **Components**: Grouped violation cards, verbatim DOM quotes highlighting extracted assertions, confidence ratings, and taxonomy citations (SPJ, IEP).
- **Interfaces**: Web Report Inspector tab, CLI `history` / `audit-docs --lens focus`, TUI Finding Browser.

### 2.3 Deep Spectrum Lens (Forensic: Deep Analysis)
- **Objective**: Full cryptographic and reproducible verification for researchers, legal counsel, and autonomous agents.
- **Components**: Complete RFC 8785 canonical JSON bytes, SHA-256 hashes, 64-tile SimHash differential grids, and Ed25519 signature hex strings.
- **Interfaces**: Web ClaimReview / RFC 8785 tab, CLI JSON format (on check) or forensic lens (on history and audit-docs), MCP tool responses.

---

## 3. CLI Command Options

```bash
# Default human summary for URL checks
$ credence check https://example.com/article

# Machine-readable JSON envelope for URL checks
$ credence check https://example.com/article --format json

# Focus and Forensic lenses on revision history and docs auditing
$ credence history https://example.com/article --lens focus
$ credence audit-docs --staleness --lens forensic
```

---

## 4. Related Protocols & Blueprints

* 📘 [The Invariant Bible](../invariants.md) — Epistemic Lensing & Information Pyramid
* 📊 [Unified Merit & Attestation Badge System](unified-merit-and-attestation-badge-system.md)
* 🎮 [Interactive Report Viewer](https://credence.report/viewer.html)
