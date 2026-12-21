---
title: 'Operational Guide: Zero-Downtime Canary and Blue-Green Deployments'
description: Traffic splitting, automated revision rollbacks, telemetry health gates, and blue-green Cloud Run deploys.
since_version: v1.14.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 16
last_edited: 2026-12-20
---

# Operational Guide: Zero-Downtime Canary and Blue-Green Deployments

This guide details the automated traffic-splitting, telemetry observation windows, and zero-downtime canary deployment procedures executed during Credence production releases.

---

## 1. The 3-Stage Canary Traffic-Splitting Sequence

| Canary Phase | Traffic Allocation | Health & Latency Validation | Rollback & Cutover Action |
| :--- | :---: | :--- | :--- |
| **Phase 1: Shadow Deploy** | `0%` | Direct HTTP probe to revision URL | Verify container boot & memory limits |
| **Phase 2: Canary Split** | `10%` | 5-minute telemetry observation window | P95 latency < 250ms, 0% 5xx errors |
| **Phase 3: Full Cutover** | `100%` | Route all production traffic to Revision B | Keep Revision A standby for 15 min |

---

## 2. Step-by-Step Canary Runbook (CLI & Terraform)

```bash
# Step 1: Deploy new container revision without routing public traffic
gcloud run deploy credence-server \
    --image gcr.io/credence-prod-505902/credence-server:<TAG> \
    --no-traffic \
    --region us-central1

# Step 2: Route 10% canary traffic for observation
gcloud run services update-traffic credence-server \
    --to-revisions LATEST=10 \
    --region us-central1

# Step 3: Probe endpoints and inspect Cloud Run logs & local telemetry
just cloud-probe credence-server prod
just cloud-logs 30 prod
credence stats

# Step 4: Promote to 100% traffic upon clean telemetry observation
gcloud run services update-traffic credence-server \
    --to-latest \
    --region us-central1
```

---

## 3. Instant Rollback Triggers

If P95 latency exceeds 500ms or the 5xx error rate exceeds 0.1% during the canary window, roll back 100% of traffic to the prior known-good revision:

```bash
# Using the Justfile helper (prompts for confirmation)
just cloud-rollback <PREVIOUS_REVISION> prod

# Or directly via gcloud
gcloud run services update-traffic credence-server \
    --to-revisions <PREVIOUS_REVISION>=100 \
    --region us-central1
```

---

## 4. Verification & Related Guides

Verify CI/CD deployment workflows with:

```bash
poetry run pytest tests/integration/test_ci_cd_workflows.py -v
```

* ☁️ [Google Cloud Run Deployment](../deployment-cloudrun.md)
* 🏛️ [Single-Project vs Dual-Project Topologies](single-vs-dual-project-gcp.md)
* 📘 [The Invariant Bible](../invariants.md) — 4-Phase Release & Lean Learning Lifecycle
