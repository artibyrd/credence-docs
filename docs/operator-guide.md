---
title: Bootstrap Operator Guide
description: Comprehensive 10-section operational runbook for multi-cloud deployment,
  P2P mesh operations, and seed governance.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
last_edited: 2026-12-20
---

# Bootstrap Operator Guide

A comprehensive, unabridged operations runbook for deploying, configuring, securing, and maintaining **Credence** nodes, multi-cloud production infrastructure, P2P mesh clusters, sovereign federations, and decoupled editorial platforms.

---

## Table of Contents
1. [Multi-Cloud Architecture & DNS Delegation Topology](#1-multi-cloud-architecture-dns-delegation-topology)
2. [Terraform Remote State Persistence (GCS Backend)](#2-terraform-remote-state-persistence-gcs-backend)
3. [Air-Gapped Root Ed25519 Key Ceremony & Seed Signing](#3-air-gapped-root-ed25519-key-ceremony-seed-signing)
4. [13-Node Watts-Strogatz Local & Distributed Mesh Operations](#4-13-node-watts-strogatz-local-distributed-mesh-operations)
5. [Zero-Build Web Deployments (Cloudflare Pages CDN)](#5-zero-build-web-deployments-cloudflare-pages-cdn)
6. [GCP Cloud Run Production Deployment](#6-gcp-cloud-run-production-deployment)
7. [Threat Model & Adversarial Defense Matrix](protocols/adversarial-defense.md)
8. [Raspberry Pi & Homelab 24/7 Operations](operations/raspberry-pi-homelab.md)
9. [Database Pruning & SQLite WAL Maintenance](operations/database-pruning-wal.md)
10. [Tailscale & WireGuard Sovereign Peering](operations/tailscale-wireguard-mesh.md)

---

## 1. Multi-Cloud Architecture & DNS Delegation Topology

Credence is engineered to run as a multi-domain, hybrid-cloud federation spanning **Google Cloud Platform (GCP)** (for serverless compute, Secret Manager, and token governor monitoring) and **Cloudflare** (for global edge CDN, DDoS protection, zero-egress R2 distribution, and DNS delegation).

> [!NOTE]
> **Zero-Build Invariant**: All web properties run vanilla HTML5, CSS Custom Properties, and ES modules with zero npm dependencies and zero build steps. All 20 production and dev routes (10 prod, 10 dev) are bound in `wrangler.toml`.

### Canonical Domain Routing Matrix

| Domain | Infrastructure | Purpose & Endpoint | Cache-Control |
| :--- | :--- | :--- | :--- |
| **`credence.run`** | Worker -> Assets | Landing & `https://credence.run/install.sh` | `public, max-age=0, must-revalidate` |
| **`docs.credence.run`** | Worker -> Pages | Zero-build docs (`https://docs.credence.run`) | `no-cache, no-store, must-revalidate` |
| **`blog.credence.run`** | Worker -> Pages | Editorial blog (`https://blog.credence.run`) | `no-cache, no-store, must-revalidate` |
| **`mcp.credence.run`** | Worker -> Cloud Run | FastMCP `/mcp` (legacy `/sse`) | Streaming |
| **`credence.nexus`** | Worker -> Assets | P2P mesh directory (`https://credence.nexus`) | `public, max-age=0, must-revalidate` |
| **`seeds.credence.nexus`** | Worker -> Assets | Signed `peers.json` bootstrap list | `public, max-age=0, must-revalidate` |
| **`credence.foundation`** | Worker -> Assets | Root custody & governance portal | `public, max-age=0, must-revalidate` |
| **`keys.credence.foundation`** | Worker -> Assets | Root Ed25519 key (`root.pub`) | `public, max-age=0, must-revalidate` |
| **`credence.report`** | Worker -> Assets | Audit viewer (`viewer.html`) | `public, max-age=0, must-revalidate` |

---

## 2. Terraform Remote State Persistence (GCS Backend)

Credence uses a private, versioned Google Cloud Storage (GCS) bucket for state persistence with native precondition state locking.

```bash
export PROJECT_ID="your-gcp-project-id"
export REGION="us-central1"

gcloud storage buckets create gs://${PROJECT_ID}-tfstate \
  --project=${PROJECT_ID} \
  --location=${REGION} \
  --uniform-bucket-level-access

gcloud storage buckets update gs://${PROJECT_ID}-tfstate --versioning

cp terraform/backend.tf.example terraform/backend.tf
terraform -chdir=terraform init \
  -backend-config="bucket=${PROJECT_ID}-tfstate" \
  -backend-config="prefix=credence/state"
```

---

## 3. Air-Gapped Root Ed25519 Key Ceremony & Seed Signing

In accordance with **[The Invariant Bible](invariants.md#invariant-16)** (*Cryptographic Identity & RFC 8785 Canonical JSON Invariant*), bootstrap seed manifests (`peers.json`) must be cryptographically signed by an air-gapped root Ed25519 keypair.

```bash
# Step 1: On an air-gapped workstation, generate and export the root Ed25519 keypair
poetry run credence key generate --key-file root_identity.key
poetry run credence key export --key-file root_identity.key -o root_private.pem
poetry run credence key show --key-file root_identity.key

# Step 2: Generate a local peers.json draft or publish a signed manifest via scripts/publish_seeds.py
poetry run credence seeds generate --output peers.json
just publish-seeds false

# Step 3: Publish root public key and signed peers.json to origins
gsutil cp root.pub gs://${PROJECT_ID}-taxonomies-foundation/keys/root.pub
gsutil cp peers.json gs://${PROJECT_ID}-seeds-nexus/peers.json
```

---

## 4. 13-Node Watts-Strogatz Local & Distributed Mesh Operations

Credence utilizes a 13-node Watts-Strogatz small-world lattice ($N=13, K=4, \beta=0.20$) with Byzantine cartel tolerance ($N \ge 3f + 1, f = 4$).

```bash
# Run hardware pre-flight check and spin up local cluster
just mesh-cluster-up

# Inspect running cluster topology (Ports 8765–8777)
docker compose -f docker-compose.mesh.yml ps

# View live epidemic gossip propagation in the Textual TUI
poetry run credence tui
```

---

## 5. Zero-Build Web Deployments (Cloudflare Pages CDN)

```bash
# Deploy landing page & install script CDN
npx wrangler pages deploy web/credence.run --project-name=credence-run --branch=main

# Deploy zero-build cryptographic report viewer
npx wrangler pages deploy web/credence.report --project-name=credence-report --branch=main
```

---

## 6. GCP Cloud Run Production Deployment

```bash
# Build and push container to Google Container Registry
gcloud builds submit --config cloudbuild.yaml .

# Deploy to Cloud Run with Secret Manager environment variables
gcloud run deploy credence-server \
  --image gcr.io/${PROJECT_ID}/credence:latest \
  --platform managed \
  --region ${REGION} \
  --allow-unauthenticated \
  --min-instances 0 \
  --max-instances 10 \
  --memory 1Gi \
  --cpu 1 \
  --set-secrets CREDENCE_GEMINI_API_KEY=CREDENCE_GEMINI_API_KEY:latest
```
