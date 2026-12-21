---
title: 'Operational Guide: Disaster Recovery and Failover Procedures'
description: Point-in-time recovery, cross-region Cloud Run failover, Cloudflare Worker traffic routing, and CAS blob replication.
since_version: v1.14.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 15
last_edited: 2026-12-20
---

# Operational Guide: Disaster Recovery and Failover Procedures

This operational guide provides step-by-step procedures for disaster recovery, point-in-time state restoration, and multi-region failover across Cloudflare Edge and Google Cloud Run.

---

## 1. Disaster Recovery Topology & RTO/RPO Objectives

![Figure 1.1: Multi-region replication and automated DNS failover reference architecture](assets/illustrations/disaster-recovery-and-cross-region-failover.svg)

| Region | Cloud Run Service | Role | Target RTO / RPO |
| :--- | :--- | :--- | :---: |
| **Primary (`us-central1`)** | `credence-server` | Active origin (default deployment) | N/A (active) |
| **Standby (optional DR)** | Secondary Cloud Run service | Cold/warm replica target | <30s RTO / <60s RPO (target) |

> [!NOTE]
> The default Terraform configuration deploys a single-region Cloud Run service (`credence-server` in `us-central1`). Standby multi-region failover is a reference DR pattern requiring a second regional deployment and health-check routing.

---

## 2. Automated Point-in-Time Database Restoration

```bash
# 1. Inspect available verified backup archives and storage backend
credence db status

# 2. Create a compressed, SHA-256 verified backup archive (.db.gz)
credence db backup -o /var/backups/credence/snapshot-2026-12-20.db.gz

# 3. Restore state store from the backup archive
credence db restore -s /var/backups/credence/snapshot-2026-12-20.db.gz --force

# 4. Inspect local node telemetry (JSON output by default)
credence stats
```

---

## 3. Revision Rollback & Multi-Region DR Reference

For single-region bad deploys, roll back immediately with `just cloud-rollback <revision> prod` (or `dev`). For regional outage planning across a secondary deployment:

| DR Plane | Primary (`us-central1`) | Secondary Target | Mechanism |
| :--- | :--- | :--- | :--- |
| **Compute** | Cloud Run (`credence-server`) | Standby regional service | Edge health-check rerouting |
| **State** | GCS bucket / SQLite backup | Replicated Postgres or bucket | Archive restore or replica promotion |
| **CAS Blobs** | Cloudflare R2 / GCS | Replicated bucket | Bucket replication |

---

## 4. Verification & Related Runbooks

Verify backup and restore CLI/API behavior hermetically:

```bash
poetry run pytest tests/integration/test_backup_cli_and_api.py -v
```

* 🗄️ [Database Pruning & WAL Maintenance](database-pruning-wal.md)
* ☁️ [Google Cloud Run Deployment](../deployment-cloudrun.md)
* 📘 [The Invariant Bible](../invariants.md) — 3-Plane Deployment Governance
