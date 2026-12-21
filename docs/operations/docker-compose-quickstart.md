---
title: 'Operational Guide: Docker Compose 5-Minute Quickstart'
description: Quickstart guide for launching a sovereign Credence node or full-stack
  cluster locally using Docker Compose in under 5 minutes.
since_version: v1.18.0
verified_version: v2.34.1
last_verified: 2026-12-20
last_edited: 2026-12-20
---

# Operational Guide: Docker Compose 5-Minute Quickstart

Get Credence running locally on any machine (Linux, macOS, Windows) in 5 minutes with zero cloud setup.

---

## 1. Prerequisites Checklist

- **Docker Engine**: Version 24.0 or higher.
- **Docker Compose**: Version 2.20 or higher (`docker compose version`).
- **Gemini API Key**: From [Google AI Studio](https://aistudio.google.com/).

---

## 2. Launch Option A: Basic Sovereign Node ($0 Idle / SQLite)

The Basic configuration runs Credence with an embedded SQLite WAL database and local CAS snapshot filesystem:

```bash
# 1. Clone repository
git clone https://github.com/artibyrd/credence.git && cd credence

# 2. Set your Gemini API Key (docker-compose.yml reads CREDENCE_GEMINI_API_KEY)
export CREDENCE_GEMINI_API_KEY="your_api_key_here"

# 3. Launch container
docker compose up -d

# 4. Verify health probe
curl -sSL http://localhost:8000/health | jq .
```

### Endpoints Available Immediately:
- **FastMCP SSE Transport**: `http://localhost:8000/sse`
- **Node Telemetry & Vitals**: `http://localhost:8000/api/node/stats`
- **Audit Reports API**: `http://localhost:8000/api/reports`
- **P2P Gossip Relay**: `ws://localhost:8765`

---

## 3. Launch Option B: Planetary Sovereign Cluster (PostgreSQL + MinIO + Valkey)

The Planetary stack provisions a multi-container sovereign cluster with enterprise database persistence, S3 CAS storage, and distributed cache:

```bash
# Launch Credence + PostgreSQL 16 + MinIO S3 + Valkey Distributed Cache
docker compose -f docker-compose.prod.yml up -d
```

### Architecture Topology:
- **`credence-server`** (Port 8000): FastMCP & REST API Engine.
- **`postgres`** (Port 5432): Async PostgreSQL 16 persistence.
- **`minio`** (Port 9000 API, Port 9001 Web Console): S3-compatible content-addressable storage.
- **`valkey`** (Port 6379): High-throughput in-memory distributed cache.

---

## 4. Operational Runbook: Logs & Teardown

```bash
# View real-time streaming logs
docker compose logs -f credence

# Stop all services (preserving data volumes)
docker compose down

# Stop services and purge data volumes (clean reset)
docker compose down -v
```

---

## 5. Single-Node Production Compose Reference

For a minimal self-hosted deployment matching the repository's `docker-compose.yml` contract (port 8000, `ENV=production`, `CREDENCE_GEMINI_API_KEY`):

```yaml
services:
  credence:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: credence-node
    restart: unless-stopped
    ports:
      - "8000:8000"
    environment:
      - ENV=production
      - CREDENCE_PROFILE=economy
      - CREDENCE_GEMINI_API_KEY=${CREDENCE_GEMINI_API_KEY:-}
      - DATABASE_URL=sqlite+aiosqlite:///data/credence.db
      - STORAGE_BACKEND=local
      - SNAPSHOT_DIR=/data/snapshots
    volumes:
      - credence-data:/data
    healthcheck:
      test: ["CMD", "python", "-c", "import urllib.request; urllib.request.urlopen('http://localhost:8000/health')"]
      interval: 15s
      timeout: 5s
      retries: 3

volumes:
  credence-data:
```

| Parameter | Value | Description |
| :--- | :--- | :--- |
| **Container Port** | `8000` | Starlette REST & FastMCP SSE endpoint |
| **Persistent Volume** | `/data` | SQLite WAL store, snapshots, and `node_identity.key` |
| **Healthcheck Interval** | 15s | Probed against `http://localhost:8000/health` |

Verify Compose config and runtime state with:

```bash
docker compose config
poetry run pytest tests/integration/test_docker_compose_config.py -v
```
