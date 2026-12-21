---
title: 'Feature Walkthrough: Zero-Trust Feed Autodiscovery & Sifting'
description: End-to-end multi-interface walkthrough for dynamic RSS/Atom autodiscovery,
  pre-flight forensic audits, and real-time sifting daemons.
since_version: v1.0.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 2
last_edited: 2026-12-21
---

# Feature Walkthrough: Zero-Trust Feed Autodiscovery & Sifting

Learn how to dynamically discover syndicated feed endpoints, execute pre-flight forensic audits against covert astroturfing (The Pizza Hut Problem), and run real-time sifting workers across all interfaces.

> [!NOTE]
> **Persistent Interface Preference**: Switch between **CLI**, **FastMCP 2.0**, **Python SDK**, or **TUI** below. Your choice is automatically remembered across all documentation pages.

---

## 1. Dynamic Feed Autodiscovery

Discover syndicated RSS, Atom, and JSON feed endpoints dynamically from any domain without maintaining hardcoded lists.

:::tabs
=== CLI
```bash
# List registered RSS/Atom feed subscriptions
credence feeds list
```

Autodiscovery runs over local `stdio` FastMCP (`credence_discover_feeds`) or the Python SDK below.

=== FastMCP 2.0 (Claude / Cursor)
```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "credence_discover_feeds",
    "arguments": {
      "target_url": "https://arstechnica.com"
    }
  }
}
```

=== Python SDK
```python
from credence.feeds.discovery import discover_feed_endpoints

feeds = await discover_feed_endpoints("https://arstechnica.com")
for f in feeds:
    print(f"Found: {f['title']} ({f['format']}) -> {f['url']}")
```

=== 📟 Textual TUI Workstation
1. Launch `credence tui`.
2. Press `4` to switch to the **📡 Feeds & Dedup** workstation pane.
3. Press `s` to execute live background feed synchronization and check mesh effort avoidance.
:::

---

## 2. Pre-Flight Forensic Audit & Topic Entropy Inspection

Audit a candidate feed's [Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy) and SPJ ethics before committing compute or subscribing.

:::tabs
=== CLI
```bash
# Trigger a sifter ingestion pass (or --burst for aggressive discovery)
credence sifter --burst
```

Pre-flight topic entropy and quality inspection runs over local `stdio` FastMCP (`credence_inspect_feed_health`) or the Python SDK below.

=== FastMCP 2.0 (Claude / Cursor)
```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "credence_inspect_feed_health",
    "arguments": {
      "feed_url": "https://arstechnica.com/feed"
    }
  }
}
```

=== Python SDK
```python
from credence.db import get_async_session
from credence.feeds.health import run_preflight_feed_audit

async with get_async_session() as session:
    report = await run_preflight_feed_audit("https://arstechnica.com/feed", session=session)
    print(f"Composite Score (F_j): {report.metrics.composite_score}")
    print(f"Topic Entropy (H): {report.metrics.topic_entropy}")
    print(f"Status: {report.recommended_status}")
```

=== 📟 Textual TUI Workstation
1. In `credence tui`, press `4` to view the active feed subscriptions table.
2. Review priority tiers (`T1`–`T4`), dynamic composite quality scores (F_j), classified subject namespaces, and active statuses.
3. Press `3` to cross-reference hierarchical domain subjects in the taxonomy browser.

![Credence TUI Feeds Stream](../../assets/tui/07-feeds-stream.svg)
:::

---

## 3. Sentinel Mode for High-Priority Ongoing Case Studies

For target media outlets undergoing active investigative scrutiny (such as `inmaricopa.com`), node operators can activate **Sentinel Mode** to enforce a rapid 5-minute polling cadence and top-priority queueing without waiting for standard rotation cycles.

:::tabs
=== CLI
```bash
# 1. Enable Sentinel Mode on a target news feed (5m / 300s default)
credence feeds sentinel enable "https://inmaricopa.com/feed/"

# 2. List all active Sentinel feeds and their high-frequency cadences
credence feeds sentinel list

# 3. Set a custom high-frequency polling interval (e.g. 120s)
credence feeds sentinel set-interval "https://inmaricopa.com/feed/" 120

# 4. Disable Sentinel Mode when the case study concludes
credence feeds sentinel disable "https://inmaricopa.com/feed/"
```

=== FastMCP 2.0 (Claude / Cursor)
```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "credence_set_feed_sentinel_mode",
    "arguments": {
      "target": "https://inmaricopa.com/feed/",
      "enabled": true,
      "interval_seconds": 300
    }
  }
}
```

=== Python SDK
```python
from credence.db import get_async_session
from credence.feeds.sentinel import set_feed_sentinel_mode, list_sentinel_sources

async with get_async_session() as session:
    # Enable Sentinel Mode on target outlet
    result = await set_feed_sentinel_mode(
        session=session,
        target="https://inmaricopa.com/feed/",
        enabled=True,
        interval_seconds=300,
    )
    print(f"Sentinel Mode: {result['status']} ({result['interval_seconds']}s cadence)")

    # List all active Sentinel sources
    sentinels = await list_sentinel_sources(session)
    for s in sentinels:
        print(f"Sentinel: {s['domain']} -> Polled every {s['interval_seconds']}s")
```

=== 📟 Textual TUI Workstation
1. In `credence tui`, press `4` to open the **📡 Feeds & Dedup** pane.
2. Active Sentinel feeds are prominently marked with `🛡️ SENTINEL` in the status column.
3. Review dedicated Sentinel telemetry, polling countdowns, and real-time audit counts directly in the live table.
:::

---

## 4. Running Continuous Sifter Workers

Run the continuous background sifting worker with Rendezvous Hashing (HRW) work partitioning.

:::tabs
=== CLI Pass
```bash
# Run a single sifter pass (schedule via cron or systemd timer for continuous polling)
credence sifter
credence sifter --burst
```

=== Systemd Service
```ini
# /etc/systemd/system/credence-sifter.service
[Unit]
Description=Credence Epistemic Sifter Pass
After=network.target

[Service]
Type=oneshot
User=credence
ExecStart=/usr/local/bin/credence sifter
```

=== Docker Compose
```yaml
services:
  sifter:
    image: ghcr.io/artibyrd/credence:latest
    command: ["sifter", "--burst"]
    environment:
      - CREDENCE_GEMINI_API_KEY=${CREDENCE_GEMINI_API_KEY}
```

=== Textual TUI Workstation
1. In `credence tui`, press `4` to open the **Feeds** pane and press `t` to toggle Sentinel mode on a selected feed.
2. Press `6` to check **Quota** headroom and verify token savings.
3. Run `credence digest --hours 24` in your shell to inspect the compiled briefing.
:::

---

## 5. Feed Health & Rotation Policy Reference

| Quality Score (F_j) | [Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy) (H) | Rotation Status | Swarm Action |
| :--- | :--- | :--- | :--- |
| **F_j >= 0.70** | H >= 0.30 | **ACTIVE** | Continuously polled and seeded across swarm |
| **0.40 <= F_j < 0.70** | H >= 0.30 | **PROBATION** | Polled conditionally during off-peak token headroom |
| **F_j < 0.40** | H < 0.30 | **QUARANTINED** | **Autonomous eviction**; gossip alert sent to peers |

> [!IMPORTANT]
> **The Pizza Hut Invariant & Organic Floor**: Outlets whose [topic entropy](/docs/mathematics/formula-reference#formula-penalized-entropy) collapses (< 0.30) due to promotional astroturfing are autonomously demoted. In addition, the scheduler enforces a **Guaranteed Organic Soil Floor (organic capacity >= 50%)**, ensuring Sentinel feeds cannot starve organic germination or citation-based root discovery.

