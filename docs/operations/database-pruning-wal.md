---
title: 'Operational Guide: Database Pruning & WAL Maintenance'
description: SQLite WAL checkpointing, automated 90-day half-life pruning, vacuuming, and performance tuning.
since_version: v1.14.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 20
last_edited: 2026-12-20
---

# Operational Guide: Database Pruning & WAL Maintenance

This operational guide details the automated maintenance jobs, Write-Ahead Log (WAL) checkpointing, and 90-day reputation half-life pruning procedures for keeping Credence SQLite ledgers fast and compact.

---

## 1. SQLite Write-Ahead Logging (WAL) Architecture

Credence initializes SQLite with Write-Ahead Logging (`PRAGMA journal_mode=WAL;`), allowing concurrent readers to query audit attestations without locking write transactions from background feed sifters.

![Figure 1.1: SQLite Write-Ahead Logging concurrency architecture and 90-day pruning lifecycle](assets/illustrations/database-pruning-wal.svg)

| Database Plane | File Target | Concurrency Role | Maintenance Operation |
| :--- | :--- | :--- | :--- |
| **Write Plane** | `credence.db-wal` | Fast append-only write buffering | Sub-millisecond non-blocking writes |
| **Checkpoint Engine**| Background daemon | Flushes WAL pages to main database | Periodic passive & TRUNCATE checkpoints |
| **Read Plane** | `credence.db` | High-concurrency zero-lock reading | Serves Web UI & FastMCP queries |

---

## 2. Retention Policy & WAL Maintenance Commands

To prevent disk exhaustion on self-hosted nodes while keeping historical reputation data compact:
- **Raw DOM captures:** Retain only as long as needed once SHA-256 and SimHash-64 fingerprints are anchored.
- **WAL files (`credence.db-wal`):** Flush periodically with SQLite `PASSIVE` or `TRUNCATE` checkpoints.
- **Backups:** Export compressed, signed `.db.gz` snapshots with `credence db backup`.

```bash
# Inspect backup inventory, active backend, and latest snapshot metadata
credence db status

# Create an atomic compressed backup archive (.db.gz)
credence db backup -o /var/backups/credence/snapshot.db.gz

# Checkpoint WAL and reclaim free pages offline or during maintenance
sqlite3 data/credence.db "PRAGMA wal_checkpoint(TRUNCATE); VACUUM;"
```

> [!NOTE]
> Automated CLI retention pruning (`credence db prune`) is not yet implemented in `credence/cli/commands/db.py`. Use scheduled backups plus explicit SQLite checkpoints until retention pruning ships.

---

## 3. Automated Cron Maintenance

Schedule a weekly checkpoint and backup job in crontab:

```ini
# Run weekly WAL checkpoint and signed backup at 03:00 UTC on Sundays
0 3 * * 0 sqlite3 /opt/credence/data/credence.db "PRAGMA wal_checkpoint(TRUNCATE);" && /opt/credence/.venv/bin/credence db backup -o /var/backups/credence/weekly.db.gz >> /var/log/credence/maintenance.log 2>&1
```

| Maintenance Task | Cadence | Action | Benefit |
| :--- | :--- | :--- | :--- |
| **WAL Checkpoint (`PASSIVE`)** | Periodic | Flush WAL frames without blocking readers | Caps WAL growth |
| **WAL Checkpoint (`TRUNCATE`)** | Weekly | Reset WAL file to 0 bytes | Reclaims disk blocks |
| **Compressed Backup** | Weekly | `credence db backup` | Verified `.db.gz` recovery archive |

---

## 4. Verification & Related Runbooks

Verify backup and recovery logic with the hermetic storage test suite:

```bash
poetry run pytest tests/unit/storage/test_backup_recovery.py -v
```

* 🗄️ [Zero-Downtime Database Migrations](zero-downtime-database-migrations.md)
* 🚀 [PostgreSQL Cloud Scaling & Connection Pooling](postgresql-cloud-scaling.md)
* 💾 [Disaster Recovery & Failover Procedures](disaster-recovery-and-cross-region-failover.md)
