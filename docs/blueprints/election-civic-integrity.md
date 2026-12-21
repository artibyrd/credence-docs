---
title: Election & Civic Information Integrity Blueprint
description: Pre-publication newsroom verification, polling methodology forensics, official ballot cross-checks, and SPJ ethical standards.
since_version: v1.11.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 8
last_edited: 2026-12-20
---

# Election & Civic Information Integrity Blueprint

This blueprint outlines the newsroom pre-publication verification workflows, official election data cross-referencing, and polling methodology forensics enforced by Credence during civic elections.

---

## 1. The Civic Misinformation Threat Model

During democratic elections, malicious actors target public confidence through specific deceptive patterns:
1. **Procedural Misdirection**: Fabricated claims regarding polling location changes, voting hours, registration deadlines, or identification requirements.
2. **Methodologically Unsound Polling**: Presenting self-selected online polls or unweighted partisan surveys as scientific probability samples.
3. **Premature Victory Declarations**: Declaring election outcomes before official county canvas certifications.
4. **Altered Ballots & Deepfake Audio**: Fabricated audio recordings attributing false statements to candidates.

---

## 2. SPJ Code of Ethics & Civic Scoring Taxonomy

Credence enforces strict Society of Professional Journalists (SPJ) ethical rules:

| Rule Code | Severity | Name | Forensic Description |
| :--- | :---: | :--- | :--- |
| `SPJ-1.1` | **CRITICAL** | Unverified Procedural Voting Claim | Asserting false rules regarding ballot submission, voter eligibility, or polling times. |
| `SPJ-1.2` | **HIGH** | Unweighted Polling Extrapolation | Citing partisan or self-selected online surveys without sample methodology disclosure. |
| `SPJ-1.3` | **HIGH** | Premature Outcome Assertion | Stating definitive election victories prior to official vote certification or consensus calls. |
| `SPJ-1.4` | **MEDIUM** | Missing Contextual Attribution | Quoting campaign representatives without clear identification of political affiliation. |

---

## 3. Newsroom Pre-Publication Automated Workflows

Newsrooms can integrate Credence directly into their Content Management Systems (CMS) and pre-publication CI gates:

```bash
# Run automated pre-publication newsroom audit
$ credence audit file://drafts/election-night-report.md --profile ultra

# Machine-readable JSON output for CMS pre-publish gates
$ credence check file://drafts/election-night-report.md --profile ultra --format json
```

---

## 4. Official Election Source Grounding

Credence cross-references factual civic claims against authoritative sources:
- Official Secretary of State voting databases and municipal election portals.
- The Associated Press (AP) Election Wire for verified race calls.
- Federal Election Commission (FEC) campaign finance disclosures.

---

## 5. Related Protocols & Walkthroughs

* 📘 [The Invariant Bible](../invariants.md) — Poe's Law & Satire Safeguards
* 📰 [The Buzzfeed News Doctrine Essay](../../blog/the-buzzfeed-news-doctrine.md)
* 🏛️ [Conflict of Pun-terest Case Study](../../blog/conflict-of-pun-terest.md)

---
## Civic Integrity & Real-Time Disinformation Containment

During major democratic election cycles, syndicated bot networks deploy astroturfing farms and deceptive synthetic media to undermine voter confidence. Credence provides high-throughput forensic verification tailored to civic integrity monitoring:

| Civic Threat Vector | Detection Mechanism | Grounding Requirement | Resolution Time Horizon |
| :--- | :--- | :--- | :--- |
| **Polling Place Smears** | Locality-sensitive SimHash bit clustering | Character-exact DOM matching against official board of elections | <15 seconds |
| **Synthetic Audio/Video Claims** | Temporal diffing & provenance checking | C2PA cryptographic signature extraction | <30 seconds |
| **Astroturfing Bot Farms** | Topic Shannon Entropy ($H < 0.30$) | Multi-domain noun phrase concentration analysis | <10 seconds |
| **Bait-and-Switch Reporting** | CAS hash comparison across revisions | Flags alterations without editorial disclosure | Instant cache hit |

```bash
# Run civic case-study integration verification
$ poetry run pytest tests/integration/test_inmaricopa_casestudy.py -v
```
