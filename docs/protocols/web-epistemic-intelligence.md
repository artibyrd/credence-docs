---
title: Global Web Intelligence, DCI & Epistemic Weather
description: Real-time epistemic intelligence protocol, publisher domain trust indices, and network weather forecasting.
since_version: v1.12.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 6
last_edited: 2026-12-21
---

# Global Web Intelligence, DCI & Epistemic Weather

The **Web Epistemic Intelligence Protocol (WEIP-v1)** defines how Credence aggregates decentralized audit receipts across the web to compute long-term **Domain Credence Indices (DCI)**, track systemic disinformation campaigns, and publish real-time **Epistemic Weather Forecasts**.

---

## 1. Domain Credence Index (DCI) Architecture

The **Domain Credence Index (DCI)** is a rolling, evidence-grounded trust metric assigned to publisher Fully Qualified Domain Names (FQDNs). Unlike traditional blacklists or subjective fact-checking ratings, the DCI is computed deterministically from verified Ed25519 audit receipts signed by mesh peer nodes:

$$\text{DCI}(d) = 100 \times \left(1.0 - \bar{S}_d\right) \times \left(1.0 - P_{\text{astro}}\right) \times G_d$$

Where:
- Mean suspicion score (0.0 to 1.0): Rolling 30-day mean [Calibrated Suspicion Score](/docs/mathematics/formula-reference#formula-calibrated-suspicion) for domain d.
- Astroturfing penalty (0.0 to 1.0): Coordinated astroturfing penalty (triggered when [Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy) < 0.30).
- Grounding ratio (0.0 to 1.0): Citation [Verbatim Grounding Ratio](/docs/mathematics/formula-reference#formula-grounding-ratio) across all audited articles on domain d.

---

## 2. Metric Definitions & Epistemic Weather Taxonomy

The network computes four core macro-telemetry indices to describe the information health of the internet:

### 2.1 Metric Definitions

1. **Global Grounding Index**: The network-wide percentage of factual claims backed by exact, verbatim DOM citations ([G = 1.00](/docs/mathematics/formula-reference#formula-grounding-ratio)).
2. **[Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy)**: Canonical lexical diversity score implemented in `credence/pipeline/entropy.py`, combining normalized Shannon entropy (over stop-word-filtered 3–15 char tokens), Top-3 token concentration, and scaled [Moving-Average Type-Token Ratio (MATTR)](/docs/mathematics/formula-reference#formula-mattr) over a 50-token window (returning 1.0 if token count N < 20, scaled global TTR if 20 <= N < 50, and 0.5 fallback below 20 tokens):
   $$H_{\text{penalized}} = \min\!\left(1.0,\; \max\!\left(0.0,\; H_{\text{norm}} \times (1.0 - C_{\text{top3}}) \times \text{MATTR}_{W}\right)\right)$$
   Astroturfing quarantine triggers when penalized entropy drops below 0.30 (`ASTROTURF_ENTROPY_THRESHOLD`, `min_articles = 5`).
3. **Astroturfing Velocity**: Rate of near-duplicate article propagation across distinct domains measured via [SimHash-64 Hamming Distance](/docs/mathematics/formula-reference#formula-simhash-hamming) (d_H <= 3).
4. **Stealth Mutation Frequency**: The frequency with which publisher domains perform unacknowledged substantive edits to live articles after initial indexing.

### 2.2 Epistemic Weather Classification Bands

| Weather Status | DCI Range | G & H Floors | Network Condition |
| :--- | :---: | :---: | :--- |
| ☀️ **Pristine Sunlight** | >= 85.0 | G >= 0.95, H >= 0.75 | High-veracity journalism, diverse sourcing, zero coordinated slop. |
| ⛅ **Scattered Fog** | 65.0–84.9 | G >= 0.80, H >= 0.55 | Occasional ungrounded claims, clickbait framing, or editorial bias. |
| 🌧️ **Heavy Smog** | 40.0–64.9 | G >= 0.60, H >= 0.35 | Widespread anonymous assertions, advertorials, and PR repackaging. |
| ⛈️ **Toxic Superstorm** | < 40.0 | G < 0.60 or H < 0.35 | Coordinated astroturfing swarms, slop farms, or viral disinformation. |

---

## 3. Wire Protocols & Query Endpoints

Client applications, browser extensions, and autonomous agents query DCI records via standardized endpoints:

### Retrieval Query Example

```bash
# Query domain intelligence via CLI
$ credence domain intel reuters.com

# Or via FastMCP 2.0 Resource URI:
credence://domain/reuters.com/reputation

# Or via REST API:
GET https://credence.run/api/domain/reputation/reuters.com
```

### JSON Response Schema

```json
{
  "domain": "reuters.com",
  "dci_score": 92.4,
  "classification": "HIGH_INTEGRITY",
  "weather_status": "PRISTINE_SUNLIGHT",
  "evaluations_count": 1420,
  "grounding_ratio": 0.984,
  "topic_entropy": 0.82,
  "top_violation_types": [],
  "last_audited": "2026-08-24T01:30:00Z"
}
```

---

## 4. Academic Standards & References

* 📘 [The Invariant Bible](../invariants.md) — Epistemic Scoring Invariants
* 📰 [The Domain Credence Index (DCI) Overview](../../blog/the-domain-epistemic-index.md)
* 🍕 [The Pizza Hut Problem & Astroturfing Defense](../../blog/the-pizza-hut-problem.md)
* 🎮 [Zero-Trust Dynamic Feed Simulator Playground](../playground.md)

---
## Web Epistemic Intelligence & Heuristic Extraction

The ingestion engine transforms raw, messy HTML into clean, normalized DOM trees for forensic analysis:

| Normalization Step | Sanitization Action | Epistemic Protection |
| :--- | :--- | :--- |
| **Script/Style Stripping** | Removes `<script>`, `<style>`, `<iframe>` | Prevents XSS and malicious execution |
| **Entity Decoding** | Decodes HTML entities (`&amp;`, `&quot;`) | Preserves character-exact DOM grounding |
| **Tag Flattening** | Strips layout `<div>` and `<span>` tags | Produces clean textual corpus for SimHash |
| **Metadata Extraction** | Extracts OpenGraph, Schema.org, Dublin Core | Captures author attribution and publication dates |

```python
from credence.ingestion.extractor import extract_clean_content

# Normalize raw HTML into structured ExtractedContent text
extracted = extract_clean_content(raw_html, url="https://example.com/article")
assert "<script>" not in extracted.clean_text
```
