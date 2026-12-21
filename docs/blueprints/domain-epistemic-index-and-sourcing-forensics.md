---
title: 'Technical Blueprint: Domain Epistemic Index & Sourcing Forensics'
description: Rolling Domain Credence Index (DCI), 30-day Bayesian decay, source network graphs, and conflict-of-interest detection.
since_version: v1.12.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 15
last_edited: 2026-12-21
---

# Technical Blueprint: Domain Epistemic Index & Sourcing Forensics

This technical blueprint details the mathematical formulation, rolling decay windows, and source network graph forensics used by Credence to compute the **Domain Credence Index (DCI)**.

---

## 1. Mathematical Formulation of the DCI

The **[Domain Credence Index (DCI)](/docs/mathematics/formula-reference#formula-dci)** is a calibrated trust metric (0.0–100.0) assigned to publisher Fully Qualified Domain Names (FQDNs):

$$\text{DCI}(d) = 100 \times \left(1.0 - \bar{S}_d\right) \times \left(1.0 - P_{\text{astro}}\right) \times G_d$$

Where:
- Mean suspicion score (0.0 to 1.0): Rolling 30-day exponential decay mean suspicion score for domain d.
- Astroturfing penalty (0.0 to 1.0): Triggered at 0.40 when [Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy) drops below 0.30.
- Domain grounding ratio (0.0 to 1.0): Aggregate [Verbatim Grounding Ratio](/docs/mathematics/formula-reference#formula-grounding-ratio) across all audited articles from domain d.

---

## 2. Exponential 30-Day Rolling Window Decay

To ensure that recent journalistic behavior carries higher weight while preventing historical violations from permanently condemning a reformed newsroom, individual article scores decay with an exponential half-life of 30 days:

$$w_i(t) = e^{-\lambda \cdot (t_{\text{now}} - t_i)}, \quad \lambda = \frac{\ln 2}{30\text{ days}}$$

$$\bar{S}_d = \frac{\sum_{i=1}^{M} w_i(t) \cdot S_i}{\sum_{i=1}^{M} w_i(t)}$$

---

## 3. Publisher Conflict-of-Interest Network Graph

Credence constructs a directed citation graph linking publisher domains to cited sources:

[Investigative Article (Domain A)]
| Sourcing Attribution Layer | Forensic Citation Target | Grounding Level | Epistemic Assessment |
| :--- | :--- | :---: | :--- |
| **Tier 1: Primary Record** | Official court docket (PACER) | [G = 1.00](/docs/mathematics/formula-reference#formula-grounding-ratio) | High Integrity Standard |
| **Tier 2: News Wire** | Direct Reuters / AP wire dispatch | [G = 0.95](/docs/mathematics/formula-reference#formula-grounding-ratio) | Verified Attribution |
| **Tier 3: Commercial Link** | Undisclosed affiliate sponsor | [G = 0.00](/docs/mathematics/formula-reference#formula-grounding-ratio) | IEP-COMM-1 Conflict Flagged |

If >40% of citations on a domain resolve to commercial affiliate links or parent company subsidiaries without transparent disclosure, the system logs an automated `CONFLICT_OF_INTEREST` violation.

---

## 4. Querying Domain Intelligence via API

```bash
# Query domain dossier via CLI
$ credence domain intel reuters.com

# Inspect rolling 30-day DCI history
$ credence domain history reuters.com --window 30d
```

### JSON Response Schema

```json
{
  "domain": "reuters.com",
  "dci_score": 94.6,
  "classification": "HIGH_INTEGRITY",
  "evaluations_count": 1420,
  "grounding_ratio": 0.984,
  "topic_entropy": 0.84,
  "status": "PRISTINE",
  "last_audited": "2026-08-24T02:00:00Z"
}
```

---

## 5. Related Protocols & Blueprints

* 🌐 [Global Web Intelligence Protocol (WEIP-v1)](../protocols/web-epistemic-intelligence.md)
* 📘 [The Invariant Bible](../invariants.md) — Namespaced Fixed Taxonomies
* 📰 [The Domain Credence Index (DCI) Overview](../../blog/the-domain-epistemic-index.md)

---
## Domain Credence Index (DCI) Formulation & Sourcing Decay

The Domain Credence Index represents the rolling Bayesian credibility reputation score of an entire publishing namespace:

$$\text{DCI}(\text{domain}) = \frac{\sum_{i=1}^{N} w_i \cdot (100 - S_i) \cdot \exp\left(-\frac{\Delta t_i}{\tau}\right)}{\sum_{i=1}^{N} w_i \cdot \exp\left(-\frac{\Delta t_i}{\tau}\right)}$$

Where:
- Article suspicion score (0 to 100) is the historical [Calibrated Suspicion Score](/docs/mathematics/formula-reference#formula-calibrated-suspicion) of the i-th audited article.
- Evidence weight combines each receipt's [Verbatim Grounding Ratio](/docs/mathematics/formula-reference#formula-grounding-ratio) and reviewer [Empirical Bayes Domain Expertise](/docs/mathematics/formula-reference#formula-empirical-bayes-expertise).
- Receipt age in days decays exponentially over a 30-day half-life.

| DCI Score Tier | Reputation Classification | Editorial Characterization | Sifter Action |
| :--- | :--- | :--- | :--- |
| **90.0 – 100.0** | **Tier A: Pristine Standard** | Verifiable sourcing, primary citations ([G = 1.00](/docs/mathematics/formula-reference#formula-grounding-ratio)), transparent corrections | Pass-through with zero delay |
| **80.0 – 89.9** | **Tier B: Reliable / Certified** | High-standard reporting with occasional ungrounded assertions | Normal queue evaluation |
| **65.0 – 79.9** | **Tier C: Monitored / Mixed** | Active local news with mixed commercial advertorials or single-source PR | Mandatory heuristic audit |
| **45.0 – 64.9** | **Tier D: Watchlist** | Frequent clickbait headers, ungrounded opinion cloaked as news | Priority heuristic audit |
| **0.0 – 44.9** | **Tier E: Quarantine** | Coordinated astroturfing, scam lures, ungrounded deception | Flagged in morning briefing & Wall of Shame |

In live scoring, `compute_domain_dci()` in `credence/pipeline/scoring.py` calculates the [Domain Credence Index (DCI)](/docs/mathematics/formula-reference#formula-dci):

$$\text{DCI} = \text{clamp}_{[0,100]}\!\left(100 - \left(0.50 \cdot \bar{S}_{\text{recency}} + 0.30 \cdot \min(50.0, \bar{D}) + 0.20 \cdot (1 - \bar{R}_{\text{byline}}) \cdot 100\right)\right)$$

using mean [Suspicion Density](/docs/mathematics/formula-reference#formula-suspicion-density) and the domain's average [byline attribution ratio](/docs/mathematics/formula-reference#formula-asi).
