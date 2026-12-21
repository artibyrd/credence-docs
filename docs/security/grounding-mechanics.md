---
title: Verbatim Grounding Mechanics & Slashing
description: How exact character substring offsets, whitespace collapsing, and 50%
  reputation slashes eliminate model hallucinations.
since_version: v1.0.0
verified_version: v2.34.3
last_verified: 2026-12-21
last_edited: 2026-12-21
---

# Verbatim Grounding Mechanics & Slashing

The fundamental vulnerability of LLM-based evaluation is **hallucination**: models frequently fabricate plausible-sounding quotes or misattribute statements to justify findings.

In Credence, an evaluation that cannot cite exact, verifiable substrings from the source document fails the [Verbatim Grounding Ratio](/docs/mathematics/formula-reference#formula-grounding-ratio) requirement.

### Grounding Precision & Reputation Matrix

| Grounding Precision | Attestation Status | Consensus Action | Reputation Impact |
| :--- | :--- | :--- | :--- |
| **1.00** | ✅ **VERIFIED** | Admitted to Weighted Median & Galileo Pool | +0.05 Key Stability & Node Quality |
| **0.75 to < 1.00** | ⚠️ **PROBATION** | Local Warning, Secondary Specialist Audit | No penalty, marked for review |
| **< 0.75** | ❌ **HALLUCINATED** | **Immediate Rejection** from Consensus | **[50% Slashing Penalty](/docs/mathematics/formula-reference#formula-hallucination-slash)** |

---

## 1. The Verbatim Grounding Precision Metric

For any specialist or peer evaluation reporting $K$ itemized rule violations:

$$G_i = \frac{1}{K} \sum_{k=1}^{K} \mathbb{I}\left(\text{quote}_k \in \text{DOM}_{\text{clean}}\right)$$

Where:
- $\mathbb{I}(\cdot) \in \{0, 1\}$ is the exact normalized substring indicator (`validate_grounded_quote` in `credence/pipeline/subagents.py`).
- $\text{DOM}_{\text{clean}}$ comprises the NFKC-normalized, whitespace-collapsed snapshot prose (title, byline, and extracted body text) plus non-trivial DOM HTML markup.

Credence enforces grounding at two distinct boundaries:
1. **Local Pre-Emission Filter (1.00 Emitted Grounding)**: Inside `evaluate_snapshot` (`credence/pipeline/evaluator.py`), `validate_all_violations` discards every ungrounded candidate finding before computing suspicion scores or signing an audit report.
2. **Quality-Gate Escalation & Peer Verification**: Pre-filter grounding ratios below 0.75 trigger escalation locally (`evaluate_quality_and_should_escalate` in `credence/pipeline/governor.py`), while P2P relays reject incoming peer reports with >50% ungrounded citations.

---

## 2. Whitespace-Insensitive Substring Verification (`validate_grounded_quote`)

Web typography introduces inconsistent line breaks, non-breaking spaces (`\u00A0`), smart quotes, and zero-width characters (`\u200B-\u200D`, `\uFEFF`). To achieve deterministic matching without fuzzy-edit-distance hallucination loopholes:

1. **Canonical Normalization**: Both the candidate `quote_or_element` and the source snapshot pass through outer quote stripping, `normalize_text` (Unicode NFKC canonicalization and invisible character removal), contiguous whitespace collapsing to single ASCII spaces, and case folding.
2. **Minimum Length & Trivial-Tag Guard**: Quotes shorter than 3 normalized characters—or bare single-word HTML tag names such as div, span, p, script, or table—are rejected to prevent accidental HTML tag collisions.
3. **DOM Selector Guard**: Matches occurring exclusively in raw HTML (absent from extracted prose) must either contain explicit CSS/attribute selector syntax (such as `.class`, `#id`, or `[attr=val]`) or span at least 8 normalized characters.

```python
from credence.pipeline.subagents import validate_all_violations, validate_grounded_quote

assert validate_grounded_quote("the budget passed 5-2", raw_text=article_text, raw_html=raw_html)
grounded = [v for v in validate_all_violations(findings, raw_text=article_text, raw_html=raw_html) if v.is_grounded]
```

---

## 3. Escalation & The 50% Hallucination Slash (The Invariant Bible)

When pre-filter or peer grounding drops below 0.75:

1. **Local Escalation Routing**: `evaluate_quality_and_should_escalate` flags grounding below 0.75 and escalates the pass to the active cost profile's escalation model (`gemini-4-neon` in Balanced, `gemini-4-carbon` in Ultra, or `gemini-4-hydrogen` in Economy).
2. **Consensus Admission Gate**: `should_adopt_attestation` (`credence/mesh/consensus.py`) refuses zero-token cache adoption whenever peer [Node Quality](/docs/mathematics/formula-reference#formula-node-quality) falls below 0.70 or [Verbatim Grounding Ratio](/docs/mathematics/formula-reference#formula-grounding-ratio) falls below 0.85.
3. **Exponential 50% Authority Slashing**: Submitting fabricated citations or tripping 3 consecutive zero-dampening divergence windows invokes `slash_domain_expertise` (`credence/subjects/expertise.py`), applying [Hallucination & Collusion Slashing Decay](/docs/mathematics/formula-reference#formula-hallucination-slash) to halve the node's empirical subject expertise per incident (capped at 5 slashes).
