---
title: 'Tutorial 01: Dissecting Sensationalized Headlines & Clickbait'
description: Learn how Credence uses offline heuristic regexes and syllogistic reasoning to tear down hyperbolic headlines.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 1
last_edited: 2026-12-20
---

# Tutorial 01: Dissecting Sensationalized Headlines & Clickbait

In this hands-on tutorial, you will run a Credence audit on a hyperbolic headline and inspect the rule violations, grounding ratio, and calibrated suspicion score that Credence produces.

---

## 1. The Anatomy of Clickbait

Clickbait relies on predictable linguistic patterns to drive clicks:
1. **The Curiosity Gap**: Withholding the core fact until after the click (for example, "You won't believe what happened next").
2. **Superlative Saturation**: Overusing extreme adjectives like "Shocking", "Mind-blowing", or "Unbelievable".
3. **Emotional Provocation**: Framing ordinary events in high-arousal outrage or panic language.

---

## 2. Running Your First Clickbait Audit

Run an audit from your terminal using `credence audit` (an alias for `credence check`). By default, the CLI runs the free tier profile on Gemini 4 Hydrogen with minimal thinking. Pass `--profile offline` for zero-token structural heuristics, or `--profile balanced` for deeper reasoning.

```bash
# Default CLI profile: Gemini 4 Hydrogen (minimal thinking)
credence audit "https://example-news-blog.com/shocking-breakthrough-revealed"

# Zero-token offline structural heuristics (experimental, 25% confidence ceiling)
credence audit "https://example-news-blog.com/shocking-breakthrough-revealed" --profile offline

# Deeper analysis with Gemini 4 Hydrogen (medium thinking) and Gemini 4 Neon escalation
credence audit "https://example-news-blog.com/shocking-breakthrough-revealed" --profile balanced --format json
```

> [!TIP]
> Pass `--format json` for machine-readable output in scripts or CI. Supported formats are human, json, compact, ndjson, and tsv.

### Sample JSON Output (Illustrative)

```json
{
  "url": "https://example-news-blog.com/shocking-breakthrough",
  "classification": "SUSPICIOUS",
  "suspicion_score": 58.4,
  "confidence_score": 0.88,
  "violations": [
    {
      "rule_id": "SPJ-1.2",
      "severity": 4,
      "quote_or_element": "Scientists confirm miracle discovery that changes everything"
    },
    {
      "rule_id": "SPJ-1.3",
      "severity": 3,
      "quote_or_element": "According to anonymous insiders close to the project"
    }
  ]
}
```

Credence maps the calibrated suspicion score (0 to 100) to four main bands: `CLEAN` (0–15), `LOW_SUSPICION` (15.1–40), `SUSPICIOUS` (40.1–70), and `DECEPTIVE` (above 70).

---

## 3. Dissecting the Forensic Evidence

Credence compares the page headline against the extracted article body text (the cleaned DOM, or HTML document text) and checks every cited quote verbatim against that text:

- **Headline claim**: "Scientists Reveal Miracle Cancer Cure!"
- **Article body reality**: Lab study conducted in petri dishes on isolated cell cultures with no clinical trials.
- **Flagged rules**:
  - `SPJ-1.2` (**Headline / Body Distortion**, severity 4): The headline grossly exaggerates what the body supports.
  - `SPJ-1.3` (**Uncorroborated Anonymous Sourcing**, severity 3): Damaging or sweeping claims rely on unnamed insiders without corroboration.

| Signal | What Credence Checks | Example Finding | Verdict |
| :--- | :--- | :--- | :--- |
| **Headline vs. body** | Title assertions vs. body text | Exaggerated "miracle cure" claim | Triggers `SPJ-1.2` |
| **Verbatim grounding (G)** | Cited quote matches extracted text | Quote missing or altered (G < 1.00) | Fails G = 1.00 gate |
| **Unnamed attribution** | Uncorroborated anonymous sources | "Anonymous insiders" with no detail | Triggers `SPJ-1.3` |

Grounding ratio (G) measures whether every quoted citation matches the source text character-for-character; G = 1.00 means zero paraphrasing or hallucinated quotes. To inspect every rule ID across the Society of Professional Journalists (SPJ) and logical fallacy catalogs, run `credence taxonomies`.

---

## 4. Next Steps

- [Tutorial 02: Poe's Law & Satire Cloaking](02-satire-vs-disinformation.md)
- [Tutorial 03: FastMCP 2.0 with Claude & Cursor](03-claude-cursor-fastmcp.md)
- [The Invariant Bible: Verbatim Grounding](../invariants.md#inv-verbatim-grounding)
