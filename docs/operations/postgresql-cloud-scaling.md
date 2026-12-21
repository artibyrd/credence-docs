---
title: 'Operational Guide: PostgreSQL Cloud Scaling & Connection Pooling'
description: SQLAlchemy 2.0 asyncpg connection pooling, PgBouncer setup, read replica routing, and planetary scaling.
since_version: v1.14.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 17
last_edited: 2026-12-20
---

# Operational Guide: PostgreSQL Cloud Scaling & Connection Pooling

This operational guide details configuration parameters, connection pool tuning, and read-replica routing for scaling Credence to millions of daily evaluations using **PostgreSQL 16** and **SQLAlchemy 2.0 Async (`asyncpg`)**.

---

## 1. Connection Pool Sizing Architecture

| Scaling Architecture Layer | Component | Concurrency & Connection Parameters | Resource Allocation |
| :--- | :--- | :--- | :--- |
| **1. Client Traffic Ingress** | FastMCP 2.0 & Web UI | 100+ concurrent worker requests | Ephemeral client connections |
| **2. Transaction Pooler** | PgBouncer (Transaction Mode) | `max_client_conn = 1000`, `default_pool_size = 25` | Sub-millisecond queue reuse |
| **3. Cloud SQL Database** | Managed PostgreSQL 16 | `max_connections = 100`, `shared_buffers = 4GB` | Dedicated SSD storage & WAL |

---

## 2. SQLAlchemy 2.0 Async Pool Configuration (`.env`)

```ini
# PostgreSQL asyncpg connection string (read by credence/config.py)
DATABASE_URL=postgresql+asyncpg://credence:secret_pass@127.0.0.1:5432/credence_prod

# Optional operator/infra pool tuning notes (configure via PgBouncer or engine kwargs)
# DB_POOL_SIZE=10
# DB_MAX_OVERFLOW=20
# DB_POOL_TIMEOUT=30
# DB_POOL_RECYCLE=1800
```

---

## 3. High-Performance Indexing Strategy

Credence includes pre-tuned B-Tree and GIN indexes for fast lookup:
1. `idx_attestations_content_sha256`: Unique B-Tree index for instant $O(1)$ attestation lookups.
2. `idx_domain_evaluations_fqdn_timestamp`: Composite index for fast DCI rolling window queries.
3. `idx_violations_rule_code`: Index for taxonomy analytics and frequency leaderboards.

---

## 4. Verification, Backups & Related Guides

Verify SQLite/PostgreSQL dialect integration tests and backup status:

```bash
# Run dialect compatibility integration tests
poetry run pytest tests/integration/test_db_dialects.py -v

# Check database backup status and node telemetry
credence db status
credence stats
```

### Managed PostgreSQL 16 Backup & Replication
- **Point-in-time recovery:** Continuous WAL archiving enables transaction rollbacks after corruption events.
- **Read replicas:** Offload analytical queries from the primary ingestion node.
- **Automated failover:** Managed Cloud SQL promotes standby replicas automatically during primary failure.

* 🗄️ [Database Pruning & WAL Maintenance](database-pruning-wal.md)
* 🚀 [Zero-Downtime Database Migrations](zero-downtime-database-migrations.md)
