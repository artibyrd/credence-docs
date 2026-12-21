---
title: 'Operational Guide: Dev Environment Setup and Homelab'
description: Fast local workstation bootstrapping, hermetic testing, Justfile recipes, and running local dev server nodes.
since_version: v1.14.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 2
last_edited: 2026-12-21
---

# Operational Guide: Dev Environment Setup and Homelab

This guide provides step-by-step instructions for onboarding developers, setting up local homelab workstations, and running Credence in under **60 seconds**.

---

## 1. Quick Developer Onboarding (`just ignite`)

Credence provides a single onboarding command that validates system dependencies, mints test identities, and runs a pre-flight self-audit:

```bash
# 1. Clone repository and initialize dev environment
git clone https://github.com/artibyrd/credence.git
cd credence

# 2. Run automated one-command ignition sequence
just ignite
```

The ignition recipe executes:
1. Installs dependencies and Chromium (`just setup`).
2. Checks local toolchain dependencies (`just preflight all`).
3. Bootstraps local operator authentication (`just auth-bootstrap local`).
4. Germinates a local node, runs mock smoke tests, and checks node health with `just doctor`.

---

## 2. Running Local Development Services

```bash
# Launch local REST API, FastMCP SSE stream, and static Web UI with hot reload:
$ just dev

# In a separate terminal, launch the interactive Textual TUI Workstation:
$ just tui
```

### Dev Ports & Local Gateways
- **Backend REST API & Health:** http://localhost:8000 (health, reports, and node stats endpoints)
- **FastMCP 2.0 SSE Transport:** http://localhost:8000/sse
- **Static Web Workstations:** http://localhost:8080 (credence.run, credence.report, and credence.nexus)
- **P2P Gossip WebSocket:** ws://localhost:8765 (when running a mesh listener)

---

## 3. Testing Against Dev Cloud Run (`credence-dev-495173`)

To test your local changes against the live cloud development instance before opening a pull request:

```bash
# Deploy local branch to Dev Cloud Run preview
just deploy-dev

# Probe live dev preview endpoints
just cloud-probe credence-dev dev
```

---

## 4. Related Guides & Verification

* 🍓 [Raspberry Pi & Homelab Runbook](raspberry-pi-homelab.md)
* ☁️ [Google Cloud Run Deployment](../deployment-cloudrun.md)
* 📘 [The Invariant Bible](../invariants.md) — Decoupled Workspaces & Hermetic Tests

Verify Docker Compose configuration and local developer workflows with:

```bash
# Check toolchain readiness and run unit tests
just preflight all
just check

# Validate Docker Compose integration configuration
poetry run pytest tests/integration/test_docker_compose_config.py -v
```
