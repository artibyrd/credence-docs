---
title: 'Operational Guide: Kubernetes and Container Orchestration'
description: Comprehensive operational guide for deploying Credence to vanilla Kubernetes,
  k3s, MicroK8s, AWS EKS, or GKE using standard declarative manifests.
since_version: v1.18.0
verified_version: v2.34.1
last_verified: 2026-12-20
last_edited: 2026-12-20
---

# Operational Guide: Kubernetes and Container Orchestration

Deploy Credence into any Kubernetes cluster (GKE, AWS EKS, Azure AKS, k3s, or bare-metal MicroK8s) using cloud-native declarative manifests.

---

## 1. Cluster Prerequisites Checklist

- **Kubernetes Cluster**: Version 1.28 or higher.
- **`kubectl` CLI**: Authenticated with cluster admin or namespace admin permissions.
- **StorageClass**: Standard CSI provisioner supporting `ReadWriteOnce` (for SQLite WAL volumes) or S3 object storage.
- **Ingress Controller**: Ingress-NGINX, Traefik, or Cloudflare Tunnel.

---

## 2. Declarative Deployment Runbook

### Step 1: Create Namespace and ConfigMap
```bash
kubectl create namespace credence

kubectl create configmap credence-config \
  --namespace=credence \
  --from-literal=ENV="production" \
  --from-literal=CREDENCE_PROFILE="balanced" \
  --from-literal=STORAGE_BACKEND="local" \
  --from-literal=SNAPSHOT_DIR="/app/data/snapshots"
```

### Step 2: Create Secrets (Matches `k8s/deployment.yaml`)
```bash
kubectl create secret generic credence-secrets \
  --namespace=credence \
  --from-literal=gemini-api-key="your_gemini_api_key_here"
```

Optional secret keys read by `k8s/deployment.yaml`: `database-url` and `redis-url` (`optional: true`).

### Step 3: Apply Deployment & Service Manifest
```bash
kubectl apply -f k8s/deployment.yaml -n credence
```

### Step 4: Verify Rollout & Health
```bash
# Verify rollout status
kubectl rollout status deployment/credence-server -n credence

# Port forward locally to test health probe
kubectl port-forward svc/credence-service 8000:8000 -n credence &
curl -sSL http://localhost:8000/health | jq .
```

---

## 3. Ingress & TLS Configuration (Ingress-NGINX)

Create `k8s/ingress.yaml`:
```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: credence-ingress
  namespace: credence
  annotations:
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
    nginx.ingress.kubernetes.io/proxy-read-timeout: "3600"
    nginx.ingress.kubernetes.io/proxy-send-timeout: "3600"
    nginx.ingress.kubernetes.io/proxy-buffering: "off"
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - credence.yourdomain.com
      secretName: credence-tls
  rules:
    - host: credence.yourdomain.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: credence-service
                port:
                  number: 8000
```

Apply the ingress:
```bash
kubectl apply -f k8s/ingress.yaml -n credence
```

---

## 4. Horizontal Pod Autoscaling (HPA)

For high-traffic swarms, configure CPU/Memory autoscaling:
```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: credence-hpa
  namespace: credence
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: credence-server
  minReplicas: 1
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 75
```

---

## 5. Production Reference & Maintenance

| Resource | Specification | Scaling Note |
| :--- | :--- | :--- |
| **Deployment** | `credence-server` (in `k8s/deployment.yaml`) | Defaults to 2 replicas; scale via HPA |
| **Service** | `credence-service` (`ClusterIP`, port 80→8000) | Exposes REST and FastMCP SSE |
| **Secrets** | `credence-secrets` | Injects `gemini-api-key`, optional DB/Redis URLs |
| **Probes** | `/health` (startup/liveness), `/api/health` (readiness) | Built into `k8s/deployment.yaml` |

> [!NOTE]
> No official hosted Helm chart repository is published yet. Use the declarative manifest at `k8s/deployment.yaml` directly (or wrap it in an internal chart).

### Routine Checks
- **Rollout & logs:** `kubectl rollout status deployment/credence-server -n credence`
- **Backup & telemetry:** Exec into a pod or hit `credence db status` and `credence stats` (JSON by default).
