---
title: 'The Domain Credence Index (DCI): The Web''s Honor Roll & Wall of Shame'
description: How decentralized peer observation audits create transparent, unforgeable
  accountability for digital publishers and newsrooms.
since_version: v1.0.0
verified_version: v2.34.3
last_verified: 2026-12-21
last_edited: 2026-12-21
---

# The Domain Credence Index (DCI): The Web's Honor Roll & Wall of Shame

The modern open web suffers from an asymmetrical incentive structure.

Creating sensationalized clickbait, partisan outrage bait, and unverified allegations takes seconds and yields millions of algorithmic impressions. Conversely, rigorous journalistic fact-checking, primary source citation, and byline attribution require immense editorial discipline with virtually zero distribution advantage.

To restore epistemic balance, the Credence network introduces the **[Domain Credence Index (DCI)](/docs/mathematics/formula-reference#formula-dci)**: a decentralized, unforgeable reputation metric computed through mutual peer observation across thousands of independent verification audits.

---

## What is the Domain Credence Index (DCI)?

The **Domain Credence Index (DCI)** is a 0.0 to 100.0% composite score reflecting a publisher's historical fidelity to verifiable fact, transparent attribution, and logical consistency.

Unlike proprietary ratings provided by opaque centralized rating agencies, the DCI is calculated deterministically from publicly verifiable, signed audit records:

$$\text{DCI} = 100 - \left( 0.50 \cdot \overline{S} + 0.30 \cdot \min(50, \overline{D}) + 0.20 \cdot (1 - R_{\text{byline}}) \cdot 100 \right)$$

Where:
- **Mean calibrated suspicion (0 to 100)**: Average [Calibrated Suspicion Score](/docs/mathematics/formula-reference#formula-calibrated-suspicion) across all audited snapshots for the domain.
- **Mean suspicion density (≥ 0)**: Average [Suspicion Density Index](/docs/mathematics/formula-reference#formula-suspicion-density) (verified rule violations per 1,000 words).
- **Byline transparency ratio (0 to 1)**: Proportion of articles featuring verified author attributions ([Sourcing Ratios](/docs/mathematics/formula-reference#formula-asi)).

---

## The 5 Trust Bands

A domain's DCI maps directly into five standardized **Trust Bands**:

| Trust Band | DCI Range | Characteristic Behavior | Public Verification Badge |
| :--- | :---: | :--- | :---: |
| **Tier A (Pristine / High Integrity)** | 90.0 – 100.0% | Verbatim primary sourcing, strict bylines (grounding 1.00), clean corrections | `🛡️ 98% HIGH_INTEGRITY` |
| **Tier B (Reliable / Certified)** | 80.0 – 89.9% | High-standard journalism with minor ungrounded claims or occasional single-source PR | `✅ 84% RELIABLE` |
| **Tier C (Monitored / Mixed)** | 65.0 – 79.9% | Active local journalism mixed with commercial advertorials or single-source police blotters | `⚠️ 76% MONITORED` |
| **Tier D (Watchlist / Low Integrity)** | 45.0 – 64.9% | Frequent emotional framing, unsourced claims, opinion cloaked as news | `🛑 52% WATCHLIST` |
| **Tier E (Deceptive / Quarantine)** | 0.0 – 44.9% | Coordinated inauthentic behavior, health scams, cloaked propaganda, phishing | `🚨 12% DECEPTIVE` |

---

## The Epistemic Honor Roll vs. The Wall of Shame

Credence publishes real-time domain rankings across two primary views:

### 1. Epistemic Honor Roll (Most Trusted Publishers)
Domains that consistently deliver grounded, transparent, and verified journalism ascend to the top of the Honor Roll (run `credence rankings best`, or `just rankings domains best`):

| Domain FQDN | DCI Score | Avg Suspicion | Audits |
| :--- | :---: | :---: | :---: |
| `reuters.com` | 98.5% (HIGH_INTEGRITY) | 3.2 | 142 |
| `apnews.com` | 97.8% (HIGH_INTEGRITY) | 4.1 | 118 |
| `nature.com` | 96.4% (HIGH_INTEGRITY) | 5.0 | 89 |
| `propublica.org` | 95.2% (HIGH_INTEGRITY) | 6.8 | 64 |
| `arstechnica.com` | 92.1% (HIGH_INTEGRITY) | 8.4 | 52 |

### 2. Deception Hotlist (Wall of Shame)
Domains with pervasive fabricated claims, deceptive advertising, or high violation densities appear on the public Wall of Shame (run `credence rankings worst`):

| Domain FQDN | DCI Score | Avg Suspicion | Primary Flag |
| :--- | :---: | :---: | :--- |
| `miracle-cure-daily.biz` | 14.2% (DECEPTIVE) | 88.5 | `SPJ-1.1` Unsourced Claim |
| `breaking-us-patriot.co` | 22.8% (DECEPTIVE) | 81.0 | `DP-1.1` Disguised Ad / Fake UI |
| `viral-gossip-vault.net` | 31.4% (LOW_INTEGRITY) | 72.4 | `FALLACY-2.3` Loaded Question |

---

## Defeating Astroturfing: The Pizza Hut Problem & Topic Entropy

A classic attack against reputation systems is **Astroturfing**: a coordinated network of fake sites publishing benign fluff articles about weather or sports to build up a high trust score, before suddenly pivoting to blast a high-stakes corporate smear or political disinformation campaign.

Credence neutralizes this attack vector using **[Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy)** and top-3 token concentration:

$$H(X) = - \sum_{i=1}^{k} P(w_i) \log_2 P(w_i)$$

When a publisher publishes 50 articles that all obsessively repeat the same commercial brand or political candidate (top-3 token concentration > 0.40), its entropy collapses below 0.30. Credence flags the domain with an immediate **📢 Astroturf Alert badge**, capping its maximum DCI score regardless of its surface-level grammar.

---

## Top 10 Violated Rules: Real-Time Diagnostic Telemetry

Beyond domain rankings, Credence aggregates the most prevalent epistemic violations across the entire web (via the `credence://rankings/rules` FastMCP resource and `credence rankings`):

| Forensic Evaluation Metric | Standard Output | Reputation Weight |
| :--- | :--- | :--- |
| **[Verbatim Grounding Ratio](/docs/mathematics/formula-reference#formula-grounding-ratio)** | 1.00 (Character-Exact) | Primary evidence weight |
| **[Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy)** | 0.84 (High Diversity) | Organic editorial signal |
| **[SimHash-64 Hamming Distance](/docs/mathematics/formula-reference#formula-simhash-hamming)** | 14 bits (Unique) | Independent reporting pass |

---

## Conclusion: Restoring Epistemic Hygiene

The Domain Credence Index turns truth verification from an invisible internal process into a public, measurable asset. 

Publishers that maintain high journalistic integrity gain verifiable prestige that protects their reputation against malicious smears. Conversely, bad actors and clickbait mills can no longer hide behind anonymous bylines and recycled domains.

Explore live domain rankings today on [credence.report](https://credence.report) or directly inside your terminal with `credence rankings`.
