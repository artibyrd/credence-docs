---
title: 'Cookbook: Deploying Credence on AWS App Runner & Fly.io'
description: Multi-cloud serverless container deployment guide for AWS App Runner, ECS Fargate, and Fly.io global edge.
since_version: v1.14.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 9
last_edited: 2026-12-20
---

# Cookbook: Deploying Credence on AWS App Runner & Fly.io

This cookbook demonstrates how to deploy Credence compute instances across alternative cloud providers including **AWS App Runner** and **Fly.io** for multi-cloud redundancy.

---

## 1. Deploying on Fly.io Global Edge

Fly.io allows running lightweight containers close to users with automatic scale-to-zero:

```bash
# 1. Launch Fly.io configuration (exposes port 8000 per Dockerfile)
fly launch --image ghcr.io/artibyrd/credence:latest

# 2. Set environment secrets
fly secrets set CREDENCE_GEMINI_API_KEY="your_api_key" CREDENCE_ADMIN_API_KEY="$(openssl rand -hex 32)"

# 3. Deploy to production and verify health
fly deploy
curl -fsS https://<your-fly-app>.fly.dev/health
```

### Sample `fly.toml`

```toml
app = "credence-server"
primary_region = "iad"

[http_service]
  internal_port = 8000
  force_https = true
  auto_stop_machines = true
  auto_start_machines = true
  min_machines_running = 0

[[vm]]
  memory = "512mb"
  cpu_kind = "shared"
  cpus = 1
```

---

## 2. Deploying on AWS App Runner

AWS App Runner provides fully managed container execution with automatic TLS and scaling. Mirror `ghcr.io/artibyrd/credence:latest` into ECR Public (or ECR Private) and set container port `8000`:

```bash
# Create App Runner service via AWS CLI
aws apprunner create-service \
    --service-name credence-server \
    --source-configuration '{
        "ImageRepository": {
            "ImageIdentifier": "public.ecr.aws/<your-namespace>/credence:latest",
            "ImageRepositoryType": "ECR_PUBLIC",
            "ImageConfiguration": { "Port": "8000" }
        },
        "AutoDeploymentsEnabled": true
    }'
```

---

## 3. Multi-Cloud Runtime Comparison

| Multi-Cloud Provider | Container Runtime | Cold Start | Egress Cost Strategy |
| :--- | :--- | :---: | :--- |
| **Google Cloud Run** | Serverless container | under 2.5s | Scale-to-zero with Startup CPU Boost |
| **AWS Fargate / App Runner** | Managed ECS task | under 12s | Ephemeral task orchestration |
| **Fly.io** | Firecracker microVM | under 1.8s | Scale-to-zero edge compute |
| **Hetzner Cloud VPS** | Dedicated Docker host | Instant (24/7) | Fixed low-cost monthly billing |

Deployment descriptor defaults are covered by `tests/integration/test_deployment_descriptors.py`.

---

## 4. Related Guides

* [Zero-Build Edge Routing Blueprint](../blueprints/zero-build-edge-routing-and-subdomain-dispatch.md)
* [Google Cloud Run Deployment](../deployment-cloudrun.md)
* [Multi-Cloud Deployment Guide](../portability/multi-cloud-deployment.md)
