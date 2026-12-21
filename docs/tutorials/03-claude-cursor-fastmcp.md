---
title: 'Tutorial 03: Pairing with Claude Desktop & Cursor via FastMCP 2.0'
description: Connect your favorite AI coding assistants directly to your local Credence node using the Model Context Protocol.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 3
last_edited: 2026-12-20
---

# Tutorial 03: Pairing with Claude Desktop & Cursor via FastMCP 2.0

In this tutorial, you will connect **Claude Desktop** and **Cursor IDE** to Credence using **FastMCP 2.0** (a Python server implementing the Model Context Protocol), so your AI assistant can check links, pasted claims, and token budgets in chat.

---

## 1. Prerequisites

Confirm that the `credence` CLI is installed and available on your `PATH`:

```bash
credence serve --help
```

Local `stdio` mode exposes the full tool suite over standard input/output on your machine. If you prefer zero local install, connect remotely to the read-only hosted Streamable HTTP endpoint (`https://mcp.credence.run/mcp`, with legacy `/sse` compatibility) — see the [FastMCP Quickstart](../quickstart-mcp.md).

---

## 2. Configuring Claude Desktop

Open your Claude Desktop configuration file:
- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Linux**: `~/.config/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

Add the Credence MCP server entry:

```json
{
  "mcpServers": {
    "credence": {
      "command": "credence",
      "args": ["serve", "--transport", "stdio"]
    }
  }
}
```

Restart Claude Desktop to load the server tools (`credence_check_url`, `credence_evaluate_text`, `credence_verify_and_anchor`, `credence_get_quota_status`, and more).

---

## 3. Configuring Cursor IDE

In Cursor, navigate to **Settings** → **Features** → **MCP Servers** → **Add New MCP Server**:
- **Name**: `credence`
- **Type**: `command`
- **Command**: `credence serve --transport stdio`

---

## 4. Core FastMCP Tools Available in Chat

| Tool Name | Parameters | Purpose |
| :--- | :--- | :--- |
| `credence_check_url` | `url`, `force`, `profile` | Cache-first URL audit with 25-second mempool wait |
| `credence_evaluate_text` | `text`, `title`, `byline`, `profile` | Audit pasted prose without network requests |
| `credence_verify_and_anchor` | `url`, `normalized_text`, `suspicion_score`, `classification`, `violations` | Verify G = 1.00 grounding and anchor signed receipt |
| `credence_get_quota_status` | *(none)* | Check remaining hourly and daily token headroom |

Unauthenticated remote HTTP/SSE callers cannot override `force` or `profile` and receive offline heuristic evaluations for `credence_evaluate_text`.

Optional parameters on `credence_verify_and_anchor` include `model_name`, `worker_pubkey`, `worker_signature`, and `audited_at`.

> [!TIP]
> **Self-serve affinity**: Run a local worker with `uvx --from git+https://github.com/artibyrd/credence credence worker --node https://credence.run --affinity fastmcp-ide-session` (default model `google/gemini-4-hydrogen`) to pick up your own queued IDE checks locally.

---

## 5. Prompting Your AI Pair Programmer

Ask Claude or Cursor to verify an external source before acting on it:

> *"Check the claims on https://example.com/new-framework using Credence before we decide whether to adopt it."*

The assistant calls `credence_check_url`, reviews the suspicion score and verbatim quoted violations, and summarizes the findings for you.

---

## 6. Next Steps

- [Tutorial 04: Sovereign Org Scaffolding](04-sovereign-org-scaffolding.md)
- [FastMCP 2.0 Protocol Specification](../protocols/fastmcp.md)
- [Giving Claude and Cursor an Epistemic Brake](../../blog/giving-claude-and-cursor-an-epistemic-brake.md)
