---
title: "Tutorial 02: Distinguishing Satire from Disinformation (Poe's Law)"
description: Learn how Credence protects political parody while catching malicious defamation cloaked as satire.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 2
last_edited: 2026-12-20
---

# Tutorial 02: Distinguishing Satire from Disinformation (Poe's Law)

In this tutorial, you will see how Credence protects authentic political parody (*The Onion*, *Babylon Bee*) while catching malicious defamation disguised as satire.

---

## 1. The Satire Classification Dilemma

Under **Poe's Law**, extreme commentary and absurd parody can look identical without explicit intent cues. Naive automated fact-checkers fall into two traps:
1. **False positives**: Flagging *The Onion* as deceptive because its literal statements are fictional.
2. **False negatives**: Excusing viral defamatory hoaxes because the publisher added a buried "just satire" excuse.

---

## 2. Auditing Authentic Satire

Run an audit on a recognized satire article using the `balanced` profile (Gemini 4 Hydrogen with `medium` thinking and Gemini 4 Neon escalation):

```bash
credence audit https://theonion.com/article-example --profile balanced
```

When Credence detects clear satire cues (known parody publisher metadata, masthead labels, or unmistakable ironic framing), it sets `is_satire=true`, neutralizes the suspicion score to 0.0, and classifies the article as `SATIRE_PARODY`.

---

## 3. Auditing Malicious Satire Cloaking

Now audit a fabricated article that accuses real individuals of crimes while masquerading as breaking news. Use `--profile ultra` for maximum reasoning depth (Gemini 4 Neon with `high` thinking and Gemini 4 Carbon escalation):

```bash
credence audit https://fake-wire.com/official-arrested-treason --profile ultra --format json
```

Credence evaluates the page against rule `SPJ-1.6` (**Cloaked Satire / Bad-Faith Parody Defense**, severity 4):
- Specific factual or criminal allegations against named individuals appear with realistic news framing.
- No visible satire disclaimer appears on the page or masthead.
- The piece receives `CLOAKED_DISINFORMATION` (or `DECEPTIVE` when suspicion exceeds 70.0) instead of a satire exemption.

| Evaluation Layer | What Credence Inspects | Legitimate Satire | Cloaked Disinformation |
| :--- | :--- | :--- | :--- |
| **Publisher context** | Parody outlet metadata or masthead | Score neutralized (0.0) | Proceeds to claim audit |
| **Framing & irony** | Absurd or humorous presentation | Classified `SATIRE_PARODY` | Hard-news visual framing |
| **Factual allegations** | Criminal or defamatory accusations | Protected parody | Flags `SPJ-1.6` override |

---

## 4. Verify Satire Scoring Locally

You can run the offline unit test for satire neutralization in the `credence` repository (no network or API key required):

```bash
poetry run pytest tests/unit/pipeline/test_scoring.py -k "satire" -v
```

---

## 5. Next Steps

- [Tutorial 03: FastMCP 2.0 with Claude & Cursor](03-claude-cursor-fastmcp.md)
- [Poe's Law & Satire Cloaking Security Specification](../security/satire-cloaking-defense.md)
