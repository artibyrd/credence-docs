---
title: 'Tutorial 14: Operator Security & Admin Workstation Setup'
description: Secure your production node with Cloudflare Access Zero Trust, Ed25519 operator tokens, and admin cockpit controls.
since_version: v1.13.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 14
last_edited: 2026-12-20
---

# Tutorial 14: Operator Security & Admin Workstation Setup

In this tutorial, you will secure your Credence operator endpoints using `CREDENCE_ADMIN_API_KEY`, optional **Cloudflare Access Zero Trust** headers, and the local Admin Command Deck.

---

## 1. Threat Model

Operator actions let you pull the emergency token brake, adjust spend caps, trigger boredom discovery cycles, and manage domain quarantine state. Protect these routes so anonymous internet callers can never spend your LLM budget or alter node state.

| Layer | Configuration Key / Control | Purpose |
| :--- | :--- | :--- |
| **Bearer API key** | `CREDENCE_ADMIN_API_KEY` | Protects privileged REST and MCP operator actions |
| **Cloudflare Access** | `CREDENCE_CF_ACCESS_TEAM_DOMAIN` / `CREDENCE_CF_ACCESS_AUD` | Validates Zero Trust JWTs at the origin |
| **Admin allowlist** | `CREDENCE_ADMIN_EMAILS` | Restricts SSO access to specific operator emails |
| **Emergency brake** | `POST /api/cost/emergency-stop` | Immediately halts novel LLM spend |

---

## 2. Bootstrapping Your Local Operator Token

From the `credence` repository root, generate and save a random admin key into `.env`:

```bash
# Create or update local operator token
just auth-bootstrap local

# Print active local token (avoid pasting into shared logs)
just auth-token

# Inspect your node's Ed25519 public identity
credence identity show
```

---

## 3. Protecting the Admin Deck with Cloudflare Access

For hosted deployments, gate your admin hostname behind Cloudflare Access:
1. Open **Cloudflare Zero Trust Dashboard** → **Access** → **Applications**.
2. Add your admin subdomain (for example `admin.credence.run`).
3. Require SSO or WebAuthn hardware keys restricted to the emails listed in `CREDENCE_ADMIN_EMAILS`, then configure `CREDENCE_CF_ACCESS_TEAM_DOMAIN` and `CREDENCE_CF_ACCESS_AUD` in your server environment.

---

## 4. Launching the Admin Workstation

Launch the terminal workstation or the local dual-plane web stack (backend on port 8000, Admin Deck at `http://localhost:8080/credence.nexus/#admin`):

```bash
# Interactive Textual TUI
credence tui

# Dual-plane web stack + backend API
just dev
```

For headless backend-only mode, run `credence serve --transport sse --port 8000`.

---

## 5. Calling Protected Admin Endpoints

Pass your operator Bearer token when calling privileged endpoints such as the emergency cost brake:

```bash
curl -fsSL -X POST \
  -H "Authorization: Bearer $CREDENCE_ADMIN_API_KEY" \
  https://credence.run/api/cost/emergency-stop
```

To verify FastMCP operator authorization and admin backup tests offline, run:

```bash
poetry run pytest tests/unit/mcp/test_admin_tools.py -v
```

---

## 6. Related Documentation

- [Security Architecture & Threat Model Blueprint](../blueprints/security-architecture-and-threat-model.md)
- [Multi-Environment Boundaries & Deployments](../operations/multi-environment-boundaries-and-deployments.md)
- [The Invariant Bible: Sovereign Safety & Human Authority](../invariants.md#inv-mk1-eyeball)
