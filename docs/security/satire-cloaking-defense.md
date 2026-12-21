---
title: Poe's Law & Satire Cloaking Defense
description: Two-tier satire pipeline, linguistic irony detection, SPJ-1.6 overrides, and protecting genuine parody.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 1
last_edited: 2026-12-20
---

# Poe's Law & Satire Cloaking Defense

This security specification details how Credence differentiates authentic political parody from malicious disinformation cloaked as satire under **Poe's Law**.

---

## 1. Two-Stage Satire & Cloaking Override Pipeline

Poe's Law observes that without an overt indicator of authorial intent, extreme parody is indistinguishable from sincere extremism—and conversely, malicious actors routinely label defamatory fabrications or dark-pattern traps "just satire" after the fact. Credence resolves both failure modes in `credence/pipeline/evaluator.py` and `credence/pipeline/scoring.py`:

| Evaluation Outcome | Detection & Grounding Gate | Calibrated Score | Canonical Verdict |
| :--- | :--- | :---: | :--- |
| **1. Authentic Parody** | Masthead/comedic cues (`is_satire = True`) & zero cloaking overrides | $S = 0.0$ | `SATIRE_PARODY` |
| **2. Defamatory Cloaking** | Grounded `SPJ-1.6` criminal/factual allegation without parody disclosure | Full curve ($S > 0$) | `CLOAKED_DISINFORMATION` |
| **3. Commercial Dark UI** | Grounded `DECEPTIVE_PATTERN` (e.g., sarcastic confirmshaming modals) | Full curve ($S > 0$) | Standard band (`DECEPTIVE_UI` content) |

---

## 2. Satire Neutralization vs. `SPJ-1.6` & `DECEPTIVE_PATTERN` Overrides

1. **Authentic Parody Neutralization (`SATIRE_PARODY`)**: When `build_satire_provenance_prompt` or masthead extraction identifies overt comedy commentary (e.g., *The Onion*, *The Babylon Bee*) with zero cloaked defamation or commercial dark patterns, `compute_calibrated_score` neutralizes hyperbolic headline and rhetoric penalties to $S = 0.0$ and classifies the report as `SATIRE_PARODY`.
2. **The `SPJ-1.6` Bad-Faith Cloaking Override (`CLOAKED_DISINFORMATION`)**: If a publication asserts specific criminal or defamatory factual allegations (such as felony, blackmail, wiretapping, or arrest fabrications) without clear satirical framing—or attempts to retroactively claim parody—grounded `SPJ-1.6` findings force `is_satire = False` and classify the verdict as `CLOAKED_DISINFORMATION`.
3. **Commercial Deceptive Pattern Immunity Strip**: Under `validate_score_and_classification_consistency`, sarcastic confirmshaming buttons or disguised billing flows (`domain == "DECEPTIVE_PATTERN"`) are strictly barred from claiming satire neutralization.

---

## 3. Operator CLI & Consistency Verification

```bash
# Audit an overt satire article with the balanced Gemini 4 profile
credence audit https://www.theonion.com/example-parody --profile balanced

# Expected verdict when overt parody cues are verified with zero SPJ-1.6 cloaking:
# Verdict: SATIRE_PARODY | Suspicion Score: 0.0 / 100.0
```

---

## 4. Related Protocols & Essays

* [Poe's Law and the Satire Cloak Essay](../../blog/poes-law-and-the-satire-cloak.md)
* [The Invariant Bible: Poe's Law & Satire Safeguards](../invariants.md#inv-poes-law-satire)
* [Tutorial 02: Poe's Law & Satire Cloaking](../tutorials/02-satire-vs-disinformation.md)
