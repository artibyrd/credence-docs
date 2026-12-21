---
title: 'Technical Blueprint: Dual-Environment Project and Domain Isolation'
description: Hard project boundaries, IAM role segregation, Cloudflare preview branches, and zero credential sharing.
since_version: v1.14.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 9
last_edited: 2026-12-20
---

# Technical Blueprint: Dual-Environment Project and Domain Isolation

This blueprint specifies the architectural boundaries, Workload Identity Federation (WIF) configurations, and Cloudflare Worker routing that enforce total isolation between **Development** and **Production**.

---

## 1. Dual-Project Isolation Model

Credence enforces physical cloud project separation to contain blast radius and prevent cross-environment state pollution:

DEV ENVIRONMENT (`credence-dev-495173`)
- Compute: Cloud Run Dev Service
- Secrets: Secret Manager (Dev API Keys)
- Edge: dev.credence.run (Cloudflare Pages Preview)
- State: Ephemeral SQLite / Scratch CAS
- IAM: Least-Privilege GitHub Actions Dev WIF Pool
(No Cross-Project IAM Grants)
(Zero Shared Encryption Keys)
PROD ENVIRONMENT (`credence-prod-505902`)
- Compute: Cloud Run Prod Service
- Secrets: Secret Manager (Production API Keys)
- Edge: credence.run (Cloudflare Pages Main CDN)
- State: Persistent WAL / Cloudflare R2 CAS Storage
- IAM: Least-Privilege GitHub Actions Prod WIF Pool

---

## 2. Zero-Escape Security Invariants

1. **Independent Key Custody**: Dev nodes mint separate Ed25519 keypairs marked with `stage=dev`. Production consensus nodes reject dev signatures automatically.
2. **Cloudflare Worker Route Isolation**: Production worker configuration (`wrangler.toml`) binds apex domains (`credence.run/*`), while preview subdomains (`dev.credence.run/*`) reside strictly within the `[env.dev]` block.
3. **Keyless CI/CD Deployment**: GitHub Actions authenticates via OpenID Connect (OIDC) against Google Cloud Workload Identity Federation with zero long-lived JSON service account keys.

---

## 3. Deployment Runbook Commands

```bash
# Deploy working branch to Dev Cloud Run environment
$ just deploy-dev

# Probe live Dev endpoints
$ just cloud-probe credence-dev dev

# Promote validated build to Production (requires Mk1 review and synced version)
$ just release 2.16.2 "Documentation integrity and minimum length milestone"
```

---

## 4. Related Guides & Blueprints

* ☁️ [Google Cloud Run Deployment Guide](../deployment-cloudrun.md)
* 🏛️ [Single-Project vs Dual-Project GCP Topologies](../operations/single-vs-dual-project-gcp.md)
* 📘 [The Invariant Bible](../invariants.md) — Dual-Environment Least-Privilege CI/CD

---
## Hard Boundary Isolation Topology & WIF IAM Governance

To ensure zero risk of development experiments escaping into production or staging environments, Credence enforces physical multi-tenant isolation across compute, storage, and identity planes:

| Infrastructure Plane | Dev Preview (`credence-dev-495173`) | Production (`credence-prod-505902`) | Isolation Guarantee |
| :--- | :--- | :--- | :--- |
| **Cloud Run Compute** | `credence-dev` | `credence-server` | Distinct GCP Project boundaries |
| **Database Storage** | Dev Cloud SQL / Ephemeral SQLite | Dedicated Production Cloud SQL (WAL) | Zero cross-project database peering |
| **Secret Management** | `dev-gemini-api-key` | `prod-gemini-api-key` | Separate IAM service accounts |
| **Edge Routing** | `dev.credence.run` (Wrangler Preview)| `credence.run` (Wrangler Production) | Separate Cloudflare worker scripts |
| **Workload Identity** | `github-dev-pool` | `github-prod-pool` | Least-privilege WIF tokens |

```bash
# Inspect local node and P2P mesh telemetry
$ credence stats --mesh

# Verify multi-environment routing isolation tests
$ poetry run pytest tests/integration/test_multi_env_routing.py -v
```

All CI/CD deployment pipelines authenticate keylessly via Google Cloud Workload Identity Federation (WIF). Dev previews deploy strictly to branch-isolated endpoints, guaranteeing that production state remains pristine and tamper-proof.
