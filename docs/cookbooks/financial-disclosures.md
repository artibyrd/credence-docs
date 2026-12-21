---
title: Auditing Financial Disclosures & 10-K Filings
description: Using the ULTRA profile (Gemini 4 Neon and Carbon with high thinkingLevel) to audit SEC 10-K filings, earnings calls, and corporate releases.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
last_edited: 2026-12-20
---

# Auditing Financial Disclosures & 10-K Filings

Corporate press releases and quarterly SEC filings often contain evasive phrasing, non-GAAP exclusions, ungrounded forward projections, and disguised conflicts of interest.

This cookbook shows how to use **Credence with the ULTRA operational profile** to execute deep syllogistic reasoning audits on financial texts.

---

## 1. Why the ULTRA Profile Matters for Finance

While the `BALANCED` profile pairs Gemini 4 Hydrogen (medium `thinkingLevel`) with Gemini 4 Neon escalation for everyday journalism, financial audits benefit from deeper reasoning:
- Correlating footnote disclosures with top-line GAAP operating income.
- Detecting subtle non-sequiturs in CEO answers during earnings call Q&A sessions.
- Identifying cherry-picked time horizons in performance graphs.

The `ULTRA` profile pairs Gemini 4 Neon (`high` `thinkingLevel`) with Gemini 4 Carbon escalation (legacy 8,192 / 16,384 thinking-token budget equivalents) and Gemini 4 Hydrogen triage for long-form filings up to 10,000 words.

---

## 2. CLI Audit of an SEC Filing or Earnings Transcript

```bash
# Audit an online SEC 10-K filing or earnings call transcript
credence check https://www.sec.gov/edgar/data/.../10-k.htm --profile ultra --format json
```

### Auditing Local Transcript Files via `stdin`

```bash
# Pipe a local transcript file directly to `credence evaluate`
cat ./transcripts/q3-earnings-call.txt | credence evaluate --profile ultra --format json
```

---

## 3. Sample Financial Findings Output

```text
============================================================
Credence Financial Epistemic Audit Report
Target: Acme Corp Q3 2026 Earnings Call Transcript
Cost Profile: ULTRA (12,450 Thinking Tokens Consumed)
============================================================

Overall Suspicion Score: 68.4 / 100 [SUSPICIOUS]
Violation Density: 3.8 / 1k words
Citation Grounding: 100% (G = 1.0)

Key Violations:
  [FINANCIAL_DISCLOSURES:PROJECTIONS/ungrounded_ebitda@1.0.0] Severity: 4
    Quote: "Our Core Adjusted Community EBITDA grew 320% year-over-year, demonstrating exceptional unit economics."
    Rationale: Excludes recurring cloud infrastructure hosting fees, depreciation, and executive stock compensation without reconciliatory footnote disclosures.

  [LOGICAL_FALLACY:RELEVANCE/ad_hominem@1.0.0] Severity: 3
    Quote: "Short sellers who question our cash runway are simply bad-faith saboteurs who don't understand our industry."
    Rationale: Dismisses substantive questions regarding 6-month liquidity reserves by attacking the motives of critics rather than presenting audited balance sheet reserves.
============================================================
```

---
## 4. Non-GAAP Metric Audit Focus

| Financial Metric Category | Audit Focus | Linguistic / Numerical Rule |
| :--- | :--- | :--- |
| **Adjusted EBITDA** | Reconciliation against GAAP operating income | Flags undocumented one-time exclusions |
| **Revenue Projections** | Forward-looking disclaimer completeness | Evaluates safe harbor compliance |
| **Related-Party Deals** | Undisclosed executive entity transactions | Commercial transparency scan |

To author custom financial disclosure rules, see [Defining & Adopting Custom Standards](defining-and-adopting-custom-standards.md) and [Taxonomy Rule Engineering 101](taxonomy-engineering.md).
