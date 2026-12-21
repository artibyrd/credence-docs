---
title: 'Operational Guide: Zero-Downtime Database Migrations'
description: SQLite WAL online migrations, PostgreSQL Alembic phased schema evolution, and backwards-compatible table cutover.
since_version: v1.14.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 14
last_edited: 2026-12-20
---

# Operational Guide: Zero-Downtime Database Migrations

This operational runbook details how Credence executes zero-downtime schema evolution across both **Embedded SQLite WAL** nodes and **Planetary PostgreSQL 16** clusters without locking read transactions or dropping active P2P gossip connections.

---

## 1. The 3-Phase Expand-Contract Migration Pattern

To ensure continuous availability across active nodes during deployment rollouts, all schema changes follow the **Expand/Contract Pattern**:

| Migration Phase | Schema State | Application Code State | Operational Safety |
| :--- | :--- | :--- | :--- |
| **Phase 1: Expand** | Add nullable column / new table | Writes to both old and new columns | Zero (backward compatible) |
| **Phase 2: Backfill** | Asynchronously populate new schema | Reads from new column with fallback | Zero downtime |
| **Phase 3: Contract**| Drop deprecated old column | Fully migrated application code | Verified stable |

---

## 2. SQLite WAL Online Migration Mechanics

For self-hosted sovereign nodes running embedded SQLite, Write-Ahead Logging allows concurrent readers to proceed uninterrupted while Alembic or SQLModel applies schema updates in a discrete transaction:

```bash
# Step 1: Check backup status and storage backend
credence db status

# Step 2: Create an atomic compressed backup archive before migrating
credence db backup --output /var/backups/credence/pre-migrate.db.gz

# Step 3: Initialize tables and run built-in v1 -> v2 schema migrations
credence db init
credence db migrate
```

> [!NOTE]
> Credence uses SQLModel/SQLAlchemy with built-in `credence db init` and `credence db migrate` helpers rather than an Alembic CLI wrapper.

---

## 3. PostgreSQL Cloud Scaling Runbook (Cloud SQL / Aurora)

For large-scale newsroom federations running distributed PostgreSQL:
1. **Never Execute Blocking `ALTER TABLE ... ADD COLUMN ... DEFAULT <val>` without NULL**: In PostgreSQL, adding columns with static non-null defaults locks large tables. Use nullable columns, backfill asynchronously, and then add `NOT NULL` constraints with `NOT VALID` followed by `VALIDATE CONSTRAINT`.
2. **Lock Timeout Configuration**: All migration scripts set `SET lock_timeout = '2s';` to immediately fail and retry rather than queuing behind long-running analytical queries.

---

## 4. Rollback & Disaster Recovery Procedures

If a migration fails mid-execution, restore from the pre-migration archive and check database state:

```bash
# Restore from the pre-migration compressed backup archive
credence db restore --source /var/backups/credence/pre-migrate.db.gz --force

# Confirm backup status and node telemetry
credence db status
credence stats
```

---

## 5. Verification & Related Guides

```bash
# Run schema and model integration tests
poetry run pytest tests/integration/test_models.py -v
```

* 🗄️ [PostgreSQL Cloud Scaling & Connection Pooling](postgresql-cloud-scaling.md)
* 🧹 [Database Pruning & WAL Maintenance](database-pruning-wal.md)
* 📘 [The Invariant Bible](../invariants.md) — Async SQLite / aiosqlite Invariants
