---
title: 'Multi-Cloud Deployment: AWS, Azure, Hetzner & K8s'
description: Deploying the Credence FastMCP server and mesh relays to AWS ECS Fargate,
  Azure Container Apps, Hetzner, and Kubernetes.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
last_edited: 2026-12-20
---

# Multi-Cloud Deployment: AWS, Azure, Hetzner & K8s

While our reference Terraform infrastructure targets **Google Cloud Platform (Cloud Run v2)**, Credence is packaged as a lightweight, standard OCI container that can run seamlessly on any cloud provider or bare-metal VPS.

### Multi-Cloud Provider Matrix

| Platform | Target | Est. Monthly Cost | Scale-to-Zero & Sovereignty |
| :--- | :--- | :--- | :--- |
| **GCP Cloud Run v2** | Reference FastMCP SSE | $0.00–$5.00 | Yes; commercial cloud |
| **AWS ECS Fargate** | Enterprise AWS | $8.00–$15.00 | Min 1 task; commercial cloud |
| **Azure Container Apps** | Microsoft Azure | $0.00–$5.00 | Yes; commercial cloud |
| **Hetzner (CAX11)** | Sovereign VPS | $4.00 fixed | Always-on; EU sovereign |
| **Bare-Metal / k3s** | Air-gapped newsrooms | $0.00 (self-hosted) | Always-on; air-gapped |

---

## 1. AWS Deployment (ECS Fargate & Secrets Manager)

Deploy scale-to-zero or low-cost serverless containers on Amazon Web Services:

```hcl
# terraform/aws/main.tf
resource "aws_ecs_cluster" "credence" {
  name = "credence-cluster"
}

resource "aws_ecs_task_definition" "credence" {
  family                   = "credence-server"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = "512"
  memory                   = "1024"

  container_definitions = jsonencode([{
    name      = "credence"
    image     = "ghcr.io/artibyrd/credence:latest"
    essential = true
    portMappings = [{
      containerPort = 8000
      hostPort      = 8000
    }]
    environment = [
      { name = "CREDENCE_PROFILE", value = "balanced" }
    ]
    secrets = [
      { name = "CREDENCE_GEMINI_API_KEY", valueFrom = aws_secretsmanager_secret.gemini_key.arn }
    ]
  }])
}
```

---

## 2. Microsoft Azure (Azure Container Apps)

Scale-to-zero serverless deployment on Microsoft Azure:

```bash
# Create Azure Container App with scale-to-zero
az containerapp create \
  --name credence-server \
  --resource-group rg-credence \
  --environment env-credence \
  --image ghcr.io/artibyrd/credence:latest \
  --target-port 8000 \
  --ingress external \
  --min-replicas 0 \
  --max-replicas 3 \
  --secrets gemini-key=YOUR_API_KEY \
  --env-vars CREDENCE_GEMINI_API_KEY=secretref:gemini-key CREDENCE_PROFILE=balanced
```

---

## 3. Hetzner / Sovereign Bare-Metal VPS ($5/Month)

For maximum cost efficiency with zero cloud vendor lock-in, deploy on a $5/month Hetzner Cloud VPS (CAX11 ARM64 or CX22 x86):

```yaml
# docker-compose.yml
version: '3.8'

services:
  credence:
    image: ghcr.io/artibyrd/credence:latest
    restart: always
    ports:
      - "8000:8000"
      - "8765:8765"
    environment:
      - CREDENCE_GEMINI_API_KEY=${CREDENCE_GEMINI_API_KEY}
      - CREDENCE_PROFILE=balanced
    volumes:
      - ./data:/app/data
```

```bash
docker compose up -d
```

---

## 4. Kubernetes / k3s Declarative Deployment

No official hosted Helm chart repository is published yet. Deploy directly using the repository manifest (`k8s/deployment.yaml`):

```bash
kubectl create namespace credence
kubectl create secret generic credence-secrets \
  --namespace=credence \
  --from-literal=gemini-api-key="YOUR_API_KEY"
kubectl apply -f k8s/deployment.yaml -n credence
```

---

## 5. Local Self-Hosted Execution & Autonomous Feed Sifting (Zero-GCP)

Credence is completely self-contained and does not require Google Cloud Platform or any commercial cloud infrastructure to operate at full fidelity.

### Running 100% Locally

1. **Run Feed Sifter & Export Signed Pack**:
```bash
   poetry run credence feeds list
   poetry run credence sifter
   poetry run credence export-pack
```

2. **Launch Unified Server (FastMCP SSE + REST Gateway + Background Sifter)**:
```bash
   CREDENCE_SIFTER_ENABLED=true poetry run credence serve --transport sse --port 8000
   # Launches Starlette server on http://localhost:8000
   # Exposes /sse (FastMCP 2.0), /api/reports, /api/audit, and background sifter
```

3. **Explore Locally in Web UI**:
```bash
   just preview
   # Open http://localhost:8080/credence.report/
   # Web UI connects to local REST API on port 8000
```

> [!TIP]
> All audit snapshots, attestation records, and token ledgers stay in local SQLite WAL (`data/credence.db`) with signed Ed25519 receipts from `data/node_identity.key`.

---

## 6. The 3 Delivery Planes & Unified Deployment Architecture

Credence strictly isolates deployment concerns into three independent operational planes:

| Deployment Plane | Subsystem Technology | Primary Scope | Scalability Invariant |
| :--- | :--- | :--- | :--- |
| **1. Edge Plane** | Cloudflare Pages & Workers | Zero-build Web UI & Workstation | 0 npm dependencies |
| **2. Compute Plane** | Google Cloud Run / Docker | Epistemic pipeline, FastMCP, scoring | Scale-to-zero container optimization |
| **3. Infra Plane** | Terraform + Workload Identity | IAM roles, WIF, Cloudflare SSL | Keyless least-privilege CI/CD |

| Operational Plane | Managed Artifacts | Deployment Mechanism |
| :--- | :--- | :--- |
| **Edge Plane** | `web/_worker.js`, static HTML5/CSS, `reports.json` | `just deploy-edge` or `.github/workflows/deploy-edge.yml` on push to `main` |
| **Compute Plane** | `credence-server` container (FastMCP SSE + REST API + Sifter) | `just deploy-backend` or `.github/workflows/release.yml` on version tag |
| **Infra Plane** | DNS Zones, SSL strict mode, IAM roles, GCS storage buckets | `just tf-apply` (executed only when cloud resource topologies change) |

```bash
# Deploy Compute and Edge sequentially:
just deploy-prod
just deploy-edge
```

---

## 7. Multi-Cloud References & Provider Documentation

### 📚 Official Cloud Platform Docs
* **AWS Serverless**: [AWS ECS Fargate Guide](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html) • [AWS Secrets Manager](https://docs.aws.amazon.com/secretsmanager/)
* **Microsoft Azure**: [Azure Container Apps Serverless Overview](https://learn.microsoft.com/en-us/azure/container-apps/overview) • [Azure Key Vault Secrets](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-portal)
* **Hetzner Cloud**: [Hetzner Cloud ARM64 Server Instances (CAX11)](https://docs.hetzner.com/cloud/servers/overview/) • [Hetzner Cloud CLI (`hcloud`)](https://github.com/hetznercloud/cli)
* **Lightweight Kubernetes**: [k3s - The Lightweight Kubernetes Distribution](https://docs.k3s.io/) • [Helm Charts](https://helm.sh/docs/)
* **Cloudflare Edge**: [Cloudflare Workers Documentation](https://developers.cloudflare.com/workers/) • [Cloudflare Pages](https://developers.cloudflare.com/pages/)
* **Google Cloud**: [Google Cloud Run Documentation](https://cloud.google.com/run/docs)

### 🔗 Related Architecture Guides in Credence
* ☁️ [GCP Cloud Run Reference Guide & Dual-Tier Monitoring](../deployment-cloudrun.md)
* 🔒 [Zero-Cloud Sovereign Local LLMs (Ollama & vLLM)](local-llm-airgap.md)
* 🍓 [Raspberry Pi & Homelab Node Setup ($0.00/mo)](../operations/raspberry-pi-homelab.md)
* 🤖 [Universal Agent Interoperability (Cursor, Windsurf, Cline)](universal-agent-interop.md)
* 🏛️ [3-Plane Deployment Governance & System Invariants](../invariants.md)
