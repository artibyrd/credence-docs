---
title: 'FastMCP 2.0 Substrate: Dual Transports & 4-Way Synchronous Parity'
description: Architecture of the FastMCP 2.0 dual stdio/SSE server, Cloudflare edge
  proxying, and maintaining synchronous feature parity across CLI, FastMCP, TUI, and
  Web.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
tags:
- fastmcp
- sse
- mcp
- feature-parity
- cloud-run
- cloudflare
interfaces:
- CLI
- FastMCP 2.0
- Python SDK
- Zero-Build Web UI
- Textual TUI
invariants:
- inv-fastmcp-transport-security
- inv-edge-origin-header
- inv-fastmcp-datetime-serialization
- inv-4way-feature-parity
difficulty: Advanced
read_time: 8 min
last_edited: 2026-12-20
---

# FastMCP 2.0 Substrate: Dual Transports & 4-Way Synchronous Parity

Explore the communication architecture powering Credence's **FastMCP 2.0 server**, providing unified tool and resource access to Claude Desktop, Cursor, and Antigravity while maintaining 4-way synchronous feature parity.

> [!IMPORTANT]
> **[The Invariant Bible: Universal Feature Parity](../invariants.md#invariant-30)**: Every capability in Credence must be synchronously accessible across all 4 surfaces: CLI (`credence`), FastMCP 2.0 tools and resources, Textual TUI (`credence tui`), and the Zero-Build Web UI.

---

## 1. Dual Transport Architecture: stdio vs. Server-Sent Events (SSE)

Credence implements dual FastMCP transports to support both local IDE pair-programming and remote decentralized mesh querying:

| Feature | `stdio` Transport | `sse` Transport |
| :--- | :--- | :--- |
| **Primary Use Case** | Local Claude Desktop, Cursor, Antigravity | Remote mesh clients, webhooks, IDEs |
| **Endpoints** | POSIX stdin/stdout pipes | Streamable HTTP (`/mcp`) & legacy SSE (`/sse`, `/messages/`) |
| **Network Overhead** | **0ms** (Kernel UNIX pipes) | ~15–45ms (HTTPS / HTTP/3) |
| **Tool Surface** | Full suite (public + privileged operator tools) | Least-privilege 23-tool `PUBLIC_HTTP_MCP_TOOLS` allowlist |
| **Launch Command** | `credence serve --transport stdio` | `credence serve --transport sse --port 8000` |

### Least-Privilege Transport Split (`create_mcp_server`)

`credence/server/mcp/server.py` enforces transport-aware gating inside `create_mcp_server(transport_mode="http" | "stdio")`:

- **Public HTTP / SSE (`transport_mode="http"`):** Exposes strictly the 23 tools in `PUBLIC_HTTP_MCP_TOOLS` (URL/text audits, verification, consensus, merit/rankings, RFC reads, quota status, badge export). Blocks local/private SSRF targets (`allow_local=False`) and ignores `force=True` cache-busting from unauthenticated callers. Fails fast on startup if any non-allowlisted tool is registered.
- **Local `stdio` (`transport_mode="stdio"`):** Additionally registers privileged operator modules (`mesh_tools`, `feed_tools`, `admin_tools`) plus privileged cost, governance, and benchmark tools.

See [`FastMCP 2.0 Integration Specification`](../protocols/fastmcp.md) for tool schemas and resource URIs.

---

## 2. Reverse Proxy Security & Edge Header Rewriting

When deploying FastMCP servers behind Cloudflare and Google Cloud Run, default DNS rebinding protections reject custom domain host headers.

To ensure seamless production routing:
1. **Configure Transport Security Settings**:
```python
   # In credence/server/mcp/server.py (mounted via credence/server/app.py)
   TransportSecuritySettings(
       enable_dns_rebinding_protection=False,
       allowed_hosts=["*"],
       allowed_origins=["*"]
   )
```
2. **[The Invariant Bible: Edge Routing Origin Header Translation](../invariants.md#invariant-14)**: Cloudflare Worker edge routers rewrite `Host` headers to native Cloud Run URLs (`<service>.run.app`) to preserve live Server-Sent Events (SSE) streaming and global CORS headers.

---

## 3. FastMCP Nested Datetime Serialization Invariant

JSON cannot natively represent Python `datetime` objects. To prevent serialization runtime crashes during MCP payload marshalling:

```python
# In models and digest export dictionaries
# [The Invariant Bible](../invariants.md#invariant-16): FastMCP Nested Datetime Serialization
def to_dict(self) -> dict:
    return {
        "content_sha256": self.content_sha256,
        "evaluated_at": self.evaluated_at.isoformat() if isinstance(self.evaluated_at, datetime) else self.evaluated_at,
        "violations": [v.to_dict() for v in self.violations]
    }
```

> [!TIP]
> Always verify FastMCP payloads against standard JSON schema validators before publishing new tools or resources.

---
## 4. Technical Reference & Deployment Matrix

| Parameter / Dimension | Configuration Value | Architectural Purpose |
| :--- | :--- | :--- |
| **Runtime Environment** | Python 3.12+ (Linux / macOS) | Core epistemic execution kernel |
| **Transport Protocols** | `stdio` (Local) & HTTP/SSE (Remote) | FastMCP 2.0 dual-transport substrate |
| **State Storage Engine** | SQLAlchemy 2.0 Async (SQLite / Postgres) | Verifiable attestation and snapshot persistence |
| **Frontend Standard** | Vanilla HTML5 / Native ES Modules | Zero-npm, zero-build client presentation |

```bash
# Verify system configuration
$ credence stats
```
