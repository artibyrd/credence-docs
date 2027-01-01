---
title: FastMCP 2.0 Integration Specification
description: Model Context Protocol (MCP) tool definitions, dual stdio/SSE transports, and autonomous agent contracts.
since_version: v1.0.0
verified_version: v2.35.2
last_verified: 2027-01-01
sidebar:
  order: 3
last_edited: 2027-01-01
---

# FastMCP 2.0 Integration Specification

**FastMCP 2.0** provides autonomous AI coding assistants (Claude Desktop, Cursor, Antigravity, Cline) with high-performance epistemic evaluation tools, real-time citation verification, and structured resource endpoints.

---

## 1. Dual Transport Architecture

Credence exposes FastMCP 2.0 across two transport profiles, enforced by `create_mcp_server(transport_mode)` in `credence/server/mcp/server.py`:
1. **Standard I/O (stdio)**: Zero-network local process execution for desktop IDEs (Claude Desktop, Cursor, Antigravity), registering both public tools and privileged operator modules (mesh, feed, admin, cost, governance, and benchmark mutators).
2. **Streamable HTTP (/mcp) & Legacy SSE (/sse, /messages/)**: Remote HTTP/TLS endpoints exposing strictly the 23-tool `PUBLIC_HTTP_MCP_TOOLS` allowlist with SSRF local-IP blocking (`allow_local=False`). Unauthenticated callers cannot force cache-busting (`force=False`).

See [FastMCP Dual Transports & 4-Way Parity](../agentic/05-fastmcp-dual-transport-and-four-way-parity.md) for the full trust-boundary split.

| Integration Layer | Transport | Communication Protocol | Epistemic Tool Access |
| :--- | :--- | :--- | :--- |
| **IDE Host** | Claude Desktop / Cursor | `stdio` / HTTP+SSE | Direct pair programming prompts |
| **FastMCP Substrate**| FastMCP 2.0 Engine | MCP JSON-RPC | `credence_evaluate_text`, `credence_get_quota_status` |
| **Execution Kernel** | Pure Python Subsystem | Hermetic In-Memory Pipeline | [Verbatim Grounding Ratio (G = 1.00)](/docs/mathematics/formula-reference#formula-grounding-ratio) |

---

## 2. FastMCP Tool Catalog

### 2.1 `credence_check_url`
Audits a live webpage URL for deceptive patterns, unverified assertions, clickbait framing, and prompt injection attacks. Cached mempool consensus lookups require both `is_consensus_ready` and `trust_anchored: true` before returning a completed verdict; unauthenticated HTTP/SSE callers never trigger paid coordinator LLM runs and wait adaptively up to 25 seconds for hosted workers before returning `queued`:

```json
{
  "name": "credence_check_url",
  "description": "Fetch a URL snapshot, extract structured text, and evaluate against epistemic taxonomies with cache-first lookup and adaptive mempool wait when hosted workers are active.",
  "parameters": {
    "type": "object",
    "properties": {
      "url": { "type": "string", "description": "Fully qualified HTTP/HTTPS URL to audit." },
      "force": { "type": "boolean", "default": false, "description": "Bypass cache (operator/stdio only)." },
      "profile": { "type": "string", "enum": ["offline", "free", "economy", "balanced", "ultra"], "description": "Optional cost profile override." }
    },
    "required": ["url"]
  }
}
```

### 2.2 `credence_evaluate_text`
Evaluates arbitrary plain text (with optional title, byline, and cost profile) for logical fallacies, deceptive patterns, and bias without outbound network requests. Standalone audits persist `Snapshot`, `Audit`, and `Violation` rows in SQLite and serialize nested datetimes to ISO-8601 strings.

### 2.3 `credence_verify_attestation`
Cryptographically verifies an Ed25519 audit receipt against the publisher's public key over RFC 8785 canonical JSON bytes.

### 2.4 `credence_get_quota_status`
Returns real-time token governor budget status, active hourly spend, and circuit breaker tripwire headroom.

### 2.5 `credence_verify_and_anchor`
Allows in-chat agents (Claude Desktop, Cursor, Antigravity) to submit self-evaluated audit findings directly to the node. The node deterministically verifies [Verbatim Grounding Ratio (G = 1.00)](/docs/mathematics/formula-reference#formula-grounding-ratio) against the raw page text, validates taxonomy rule IDs and score consistency, caps submissions at 100 violations (`MAX_ANCHOR_VIOLATIONS`), and enforces transport-aware signing boundaries: local stdio and authenticated operators sign with the node Ed25519 key, while unauthenticated remote HTTP/SSE callers must supply their own Ed25519 worker signature against a server-captured snapshot (stored under `fastmcp_remote_worker_anchor`, excluded from public reads) and are rate-limited to 20 calls/min per IP (`status="rate_limited"`):

```json
{
  "name": "credence_verify_and_anchor",
  "description": "Verify and anchor evaluated findings with verbatim grounding (G=1.00) and strict Ed25519 trust boundaries.",
  "parameters": {
    "type": "object",
    "properties": {
      "url": { "type": "string", "description": "URL of the audited content." },
      "normalized_text": { "type": "string", "description": "Captured normalized source text used for grounding." },
      "suspicion_score": { "type": "number", "description": "Computed suspicion score." },
      "classification": { "type": "string", "description": "Verdict band classification." },
      "violations": { "type": "array", "items": { "type": "object" }, "description": "Detected violations with verbatim quotes and rule IDs." },
      "model_name": { "type": "string", "default": "anthropic/claude-3-7-sonnet", "description": "Calling model identifier." },
      "worker_pubkey": { "type": "string", "description": "Optional Ed25519 worker public key hex." },
      "worker_signature": { "type": "string", "description": "Optional Ed25519 worker signature hex." },
      "audited_at": { "type": "string", "description": "Optional ISO-8601 audit timestamp." }
    },
    "required": ["url", "normalized_text", "suspicion_score", "classification", "violations"]
  }
}
```

---

## 3. FastMCP Resource URIs

| Resource URI | Role | Format |
| :--- | :--- | :--- |
| `credence://node/health` | Real-time node health and runtime status | JSON |
| `credence://mesh/stats` | Peer count, mesh topology, and gossip telemetry | JSON |
| `credence://governance/rfcs` | Active and candidate RFC standard specifications | JSON / YAML |
| `credence://taxonomies` | Registered taxonomy catalogs and rules (SPJ, IEP, Deceptive Patterns) | JSON |
| `credence://boredom/status` | Boredom Engine headroom, state, and root expansion eligibility | JSON |
| `credence://domain/{domain}/reputation` | Publisher DCI, grounding ratio, and quarantine status | JSON |

---

## 4. Setup Guide for Claude Desktop & Cursor

Add Credence to your `claude_desktop_config.json`:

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

For remote agent swarms using SSE:
```json
{
  "mcpServers": {
    "credence-remote": {
      "url": "https://mcp.credence.run/sse"
    }
  }
}
```

---

## 5. Related Tutorials & Protocols

* 🛑 [Giving Claude and Cursor an Epistemic Brake Essay](../../blog/giving-claude-and-cursor-an-epistemic-brake.md)
* 🤖 [Tutorial 03: FastMCP 2.0 with Claude & Cursor](../tutorials/03-claude-cursor-fastmcp.md)
* 🌐 [Universal Agent Interoperability Guide](../portability/universal-agent-interop.md)
