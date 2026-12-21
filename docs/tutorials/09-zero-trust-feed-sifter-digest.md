---
title: 'Tutorial 09: Zero-Trust Syndicated Feed Sifter & Morning Briefings'
description: Subscribe to RSS/Atom feeds, filter out low-integrity articles, and generate formatted morning briefings.
since_version: v1.1.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 9
last_edited: 2026-12-20
---

# Tutorial 09: Zero-Trust Syndicated Feed Sifter & Morning Briefings

In this tutorial, you will inspect RSS/Atom feed subscriptions, run a **Zero-Trust Feed Sifter** cycle (filtering incoming articles for clickbait and astroturfing before they reach your briefing), and generate a **Morning Epistemic Digest**.

---

## 1. Why Zero-Trust Feed Sifting?

Traditional RSS readers display every headline equally, letting a clickbait farm flood your inbox. Credence hashes each article (SHA-256 and SimHash-64 for near-duplicate detection), checks for existing signed peer attestations to avoid redundant LLM calls, and scores novel items against epistemic taxonomies.

- Clean items (suspicion score $\le 15.0$) appear under **Clean & Verified Coverage**.
- Questionable or deceptive items are isolated with verbatim quoted violations.

---

## 2. Managing Feed Subscriptions

List existing subscriptions or enable high-priority **Sentinel Mode** polling via the CLI:

```bash
# List registered RSS/Atom feed subscriptions
credence feeds list

# Enable Sentinel Mode on a feed (300-second default cadence, max 10 active)
credence feeds sentinel enable "https://example.com/feed/" --interval 300

# List active Sentinel sources
credence feeds sentinel list
```

To subscribe to a general (non-Sentinel) RSS, Atom, or JSON feed, use the local `stdio` FastMCP tool `credence_add_feed_subscription` (or `credence_discover_feeds` to autodiscover endpoints from a homepage).

---

## 3. Running a Sifting Pass

Execute a manual sifter cycle via the CLI:

```bash
# Run a standard sifting pass across active feeds
credence sifter

# Run an aggressive burst discovery pass
credence sifter --burst
```

---

## 4. Generating Your Morning Epistemic Digest

Compile a terminal briefing covering recent evaluated articles (default window is 24 hours):

```bash
credence digest --hours 24
```

You can also fetch the digest as structured JSON through the local FastMCP tool `credence_generate_digest` or subscribe to the `credence://digest/morning` MCP resource.

| Briefing Bucket | Suspicion Band | Meaning |
| :--- | :---: | :--- |
| **Clean & Verified** | 0.0–15.0 | Grounded journalism with zero flagged violations |
| **Rhetorical Warnings** | 15.1–70.0 | Fallacies, clickbait framing, or sourcing gaps |
| **High Deception** | > 70.0 | Severe ungrounded claims or manipulative patterns |
| **Verified Satire** | 0.0 (satire cue) | Neutralized parody protected by Poe's Law |

Verify the sifter, rendezvous hashing, and digest pipeline offline in `credence/`:

```bash
poetry run pytest tests/unit/feeds/test_feed_sifter.py -v
```

---

## 5. Next Steps

- [Tutorial 10: Live Rotating E2E & Byzantine Mesh Gauntlet](10-reusable-live-e2e-and-mesh-gauntlet.md)
- [Taxonomy Engineering Cookbook](../cookbooks/taxonomy-engineering.md)
- [Feature Walkthrough: Zero-Trust Feed Sifting](../walkthroughs/02-zero-trust-feed-sifting.md)
