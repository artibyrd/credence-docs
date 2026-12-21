---
title: 'Operational Guide: Single-Project vs Dual-Project GCP Topologies'
description: Architectural comparison, blast radius analysis, billing segregation, and provisioning runbooks for GCP deployments.
since_version: v1.12.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 5
last_edited: 2026-12-20
---

# Operational Guide: Single-Project vs Dual-Project GCP Topologies

This guide provides an in-depth architectural comparison and step-by-step provisioning runbooks for deploying Credence on Google Cloud Platform across **Dual-Project Isolation** (recommended for production) and **Single-Project Namespacing** (for homelabs and budget-constrained startups).

---

## 1. Architectural Comparison: Topology A vs. Topology B

TOPOLOGY A: DUAL-PROJECT (HARD ISOLATION)
![Figure 1.1: Single GCP project name-prefixing vs dual GCP project hard IAM boundary isolation](assets/illustrations/single-vs-dual-project-gcp.svg)

| Model | Projects | Services & Secrets | Blast Radius & Fit |
| :--- | :---: | :--- | :--- |
| **Single-Project** | 1 | `credence-dev`, `credence-server`; suffixed secrets | Shared IAM; solo devs & homelabs |
| **Dual-Project** | 2 | `credence-dev-495173`, `credence-prod-505902`; isolated vaults | Hard IAM boundary; production orgs |

### Feature & Trade-Off Matrix

| Dimension | Topology A: Dual-Project Mode | Topology B: Single-Project Mode |
| :--- | :--- | :--- |
| **Blast Radius Containment** | **Absolute (Hard Boundary)**: Dev compromise cannot touch prod secrets or compute. | **Logical (IAM Scoped)**: Requires disciplined prefixing (`-dev` vs `-prod`). |
| **Billing Segregation** | **Native**: Separate invoices and cost alarms per project. | **Label-Based**: Requires Cloud Billing export queries and label filters. |
| **Secret Manager Isolation** | Completely separate Secret Manager namespaces. | Namespaced secret keys in one project. |
| **Terraform Complexity** | Two distinct `terraform.tfvars` files and state buckets. | One state bucket with partitioned workspace prefixes. |
| **Ideal For** | Enterprise, Production Newsrooms, High-Stakes Networks. | Homelabs, Individual Developers, Hackathons. |

---

## 2. Provisioning Runbook: Topology A (Dual-Project Mode)

### Step 1: Create Projects & Link Billing
```bash
# 1. Create unique GCP projects
$ gcloud projects create credence-dev-495173 --name="Credence Dev"
$ gcloud projects create credence-prod-505902 --name="Credence Prod"

# 2. Link billing account
$ gcloud beta billing projects link credence-dev-495173 --billing-account=012345-6789AB-CDEF01
$ gcloud beta billing projects link credence-prod-505902 --billing-account=012345-6789AB-CDEF01
```

### Step 2: Populate Secrets in Both Projects
```bash
# Dev secret
gcloud secrets create credence-gemini-api-key --project=credence-dev-495173 --data-file=dev-key.txt

# Prod secret
gcloud secrets create credence-gemini-api-key --project=credence-prod-505902 --data-file=prod-key.txt
```

### Step 3: Deploy Infrastructure via Terraform
```bash
# Validate, plan, and apply isolated state files from terraform/
just tf-validate
just tf-plan dev
just tf-apply dev

just tf-plan prod
just tf-apply prod
```

---

## 3. Live Verification & Health Probing

```bash
# Probe Dev and Production health endpoints
curl -fsSL https://dev.credence.run/health
curl -fsSL https://credence.run/health

# Run full multi-plane endpoint probes
just cloud-probe credence-dev dev
just cloud-probe credence-server prod
```

---

## 4. Related Blueprints

* 🏛️ [Dual-Environment Project and Domain Isolation](../blueprints/dual-environment-project-and-domain-isolation.md)
* ☁️ [Google Cloud Run Deployment](../deployment-cloudrun.md)
* 📘 [Multi-Environment Boundaries & Deployments](multi-environment-boundaries-and-deployments.md)
