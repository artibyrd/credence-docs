---
title: 'Cookbook: Local Dev to Cloud Run Workflow'
description: Seamless workflow from local code edits to Dev Cloud Run preview and production release.
since_version: v1.14.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 7
last_edited: 2026-12-20
---

# Cookbook: Local Dev to Cloud Run Workflow

This cookbook provides the definitive end-to-end workflow for writing code locally, testing against development cloud endpoints, and deploying to production.

---

## 1. The 4-Stage Developer Flow

| Development Lifecycle Stage | Command / Trigger | Environment / URL | Verification & Approval Gate |
| :--- | :--- | :--- | :--- |
| **1. Local Verification** | `just check` | Local workstation / in-memory | Sub-3s lint, typecheck, and unit test pass |
| **2. Dev Preview Deploy** | `just deploy-dev` | Google Cloud Run Dev (`credence-dev-495173`) | Container build & Cloudflare edge sync |
| **3. Mk1 Eyeball Review** | Manual human audit | `https://dev.credence.run` | Human inspection of live interactive UI |
| **4. Production Release** | `just release vX.Y.Z` | Production Cloud Run & Edge CDN | Clean git tree, version tag, and prod deploy |

---

## 2. Step-by-Step Execution Commands

```bash
# Step 1: Run pre-commit QA gate locally
just check

# Step 2: Sync manifests on the feature branch (before PR merge)
just sync-version 2.34.0

# Step 3: Deploy working branch to Dev Cloud Run
just deploy-dev

# Step 4: Probe live Dev preview health
just cloud-probe credence-dev dev

# Step 5: Open pull request and await Mk1 Eyeball review
just pr-create "Add medical taxonomy rules"

# Step 6: Merge PR and execute atomic production release (no 'v' prefix)
just pr-merge
just release 2.34.0 "Documentation and integrity update"
```

Dev-to-prod state isolation is covered by `tests/integration/test_dev_to_prod_state_isolation.py`.

---

## 3. Related Operational Guides

* [Google Cloud Run Deployment](../deployment-cloudrun.md)
* [The Invariant Bible](../invariants.md) — 4-Phase Release Lifecycle
