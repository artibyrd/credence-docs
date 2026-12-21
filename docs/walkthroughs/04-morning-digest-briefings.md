---
title: 'Feature Walkthrough: Daily Morning Epistemic Briefings'
description: Multi-interface walkthrough for compiling executive intelligence briefings,
  newsletter exports, and FastMCP morning digest streams.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 4
last_edited: 2026-12-20
---

# Feature Walkthrough: Daily Morning Epistemic Briefings

Learn how to compile 24-hour syndicated coverage into concise briefings, separate grounded journalism from fallacies and satire, and inspect peer-mesh compute savings across CLI, FastMCP 2.0, Python, and TUI.

> [!NOTE]
> Selecting a tab below saves your interface preference across walkthroughs in this portal.

---

## 1. Compiling 24-Hour Epistemic Briefings

Generate the daily briefing covering verified journalism, warning flags, deceptive items, and satire.

:::tabs
=== CLI Terminal
```bash
# Render colored executive briefing directly in terminal (default 24 hours)
credence digest --hours 24
```

=== FastMCP 2.0
Query the live briefing through the local `stdio` FastMCP tool:

```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "credence_generate_digest",
    "arguments": { "hours": 24 }
  }
}
```

Or read the dynamic resource at `credence://digest/morning`.

=== Python Export (JSON / Markdown)
```python
from pathlib import Path
from credence.db import get_async_session, init_db
from credence.feeds.digest import generate_morning_digest

await init_db()
async with get_async_session() as session:
    digest = await generate_morning_digest(session, timeframe_hours=24)
    Path("morning_brief.md").write_text(digest.to_markdown(), encoding="utf-8")
    payload = digest.to_dict()
```

=== Textual TUI
1. Launch `credence tui`.
2. Press `4` for **Feeds** or `5` for **Dossiers** to inspect recent coverage and zero-token adoptions.

![Credence TUI Morning Digest](../../assets/tui/08-morning-digest.svg)
:::

---

## 2. Inspecting Swarm Compute Savings & Token Headroom

Track how many LLM tokens your node saved by reusing signed peer attestations, and monitor active spend limits.

:::tabs
=== CLI Quota
```bash
credence quota status
credence stats
```

=== FastMCP Tools
```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "credence_get_quota_status",
    "arguments": {}
  }
}
```

=== Python SDK
```python
from credence.db import get_async_session
from credence.feeds.digest import generate_morning_digest

async with get_async_session() as session:
    digest = await generate_morning_digest(session, timeframe_hours=24)
    print(f"Total Evaluated: {digest.total_articles_evaluated}")
    print(f"Tokens Saved: {digest.estimated_tokens_saved}")
    print(f"Mesh Adoptions: {digest.mesh_adoptions_count}")
```

=== Textual TUI Workstation
1. In `credence tui`, press `6` to open the **Quota** pane.
2. Monitor hourly and daily token headroom alongside circuit-breaker status.

![Credence TUI Token Quota](../../assets/tui/09-token-quota.svg)
:::

---

## 3. Briefing Section Breakdown

Bands below match `credence/feeds/digest.py`:

| Section | Inclusion Criteria | Key Metadata |
| :--- | :--- | :--- |
| **Clean & Verified** | Suspicion $\le 15.0$, grounded | Title, URL, score |
| **Rhetorical Warnings** | Suspicion 15.1–70.0 | Top rule ID, quoted excerpt |
| **High Deception** | Suspicion > 70.0 | High-severity rule ID, quote |
| **Verified Satire** | Satire cue (score 0.0) | Neutralized parody label |

> [!TIP]
> Schedule `credence digest --hours 12` via cron each morning, or call `digest.to_markdown()` in Python to write static newsletter files.

---

## 4. Exporting Verified Attestation Packs

Share audited records downstream as a signed RFC 8785 JSON pack:

```bash
credence export-pack --output ./verified-morning-pack.json
```

### Architectural Invariants Enforced

- **Multi-Model Sovereignty ([`inv-multi-model-sovereignty`](../invariants.md#inv-multi-model-sovereignty))**: Signed peer attestations can be reused without re-spending LLM tokens.
- **Verbatim Grounding ([`inv-verbatim-grounding`](../invariants.md#inv-verbatim-grounding))**: Quoted violation excerpts match the normalized article text verbatim.
- **RFC 8785 Serialization ([`inv-canonical-json-ed25519`](../invariants.md#inv-canonical-json-ed25519))**: Exported packs use deterministic canonical JSON ordering for Ed25519 verification.
