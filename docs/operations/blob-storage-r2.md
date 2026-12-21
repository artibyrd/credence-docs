---
title: 'Operational Guide: Cloudflare R2 Content-Addressable Storage'
description: Zero-egress S3-compatible blob storage configuration, CAS object lifecycle, and multi-region replication.
since_version: v1.14.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 18
last_edited: 2026-12-20
---

# Operational Guide: Cloudflare R2 Content-Addressable Storage

This operational runbook provides step-by-step instructions for provisioning, configuring, and maintaining **Cloudflare R2 Object Storage** as the Content-Addressable Storage (CAS) backend for Credence audit snapshots and attestation receipts.

---

## 1. Why Cloudflare R2 for Epistemic CAS?

In high-throughput epistemic evaluation networks, public verification requests generate significant read traffic. Traditional cloud storage providers (such as AWS S3 or Google Cloud Storage) charge steep **data egress fees** ($0.08 – $0.12 per GB) whenever clients or browser extensions download cached audit receipts.

Cloudflare R2 provides an S3-compatible API with **$0.00 data egress fees**, making it the ideal storage plane for planetary decentralized trust.

| Storage Tier | Target Path | Egress Fee | Retention & Protocol |
| :--- | :--- | :---: | :--- |
| **Cloudflare R2 Bucket** | `credence-prod-cas` | $0.00 / GB | 90-day half-life; S3-compatible API |
| **Local Disk Fallback** | `data/snapshots/` | $0.00 / GB | Persistent ledger; POSIX file I/O |

---

## 2. Step-by-Step Provisioning Runbook

### Step 1: Create R2 Bucket in Cloudflare Dashboard
1. Navigate to **Cloudflare Dashboard** $\rightarrow$ **R2 Object Storage**.
2. Click **Create Bucket** and name it `credence-prod-cas`.
3. Choose location hint **Automatic** (Anycast global replication).

### Step 2: Generate S3-Compatible API Credentials
1. Click **Manage R2 API Tokens** $\rightarrow$ **Create API Token**.
2. Set permissions to **Object Read & Write**.
3. Copy the **Access Key ID**, **Secret Access Key**, and **Endpoint URL**.

### Step 3: Configure Environment Variables (`.env`)
```ini
STORAGE_BACKEND=s3
S3_ENDPOINT_URL=https://<account_id>.r2.cloudflarestorage.com
S3_ACCESS_KEY_ID=your_r2_access_key_id
S3_SECRET_ACCESS_KEY=your_r2_secret_access_key
S3_BUCKET_NAME=credence-prod-cas
S3_REGION_NAME=auto
```

---

## 3. Verifying CAS Storage Integration

Credence resolves active storage from `STORAGE_BACKEND` (`gcs`, `s3`, or `local`) in `credence/config.py`. Verify the resolved backend, backup inventory, and hermetic S3 adapter contract:

```bash
# Inspect active storage backend, bucket, and backup status
credence db status

# Run hermetic S3/R2 and local blob storage unit tests
poetry run pytest tests/unit/storage/test_blob_storage_abstraction.py -v

# Print local node telemetry (JSON output by default)
credence stats
```

> [!NOTE]
> `S3BlobStorage` reads `S3_BUCKET_NAME`, `S3_ENDPOINT_URL`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, and `S3_REGION_NAME`. Credence does not read `R2_*` prefixed variables.

---

## 4. Related Guides & Blueprints

* 🏛️ [Sovereign Data Gravity & CAS Portability Blueprint](../blueprints/sovereign-data-gravity-and-cas-portability.md)
* 🗄️ [Database Pruning & WAL Maintenance](database-pruning-wal.md)
* 🔧 [Backup & Recovery Runbook](disaster-recovery-and-cross-region-failover.md)

---

## 5. Configuration Reference & Maintenance Checklist

| Variable | Recommended Value | Purpose |
| :--- | :--- | :--- |
| `STORAGE_BACKEND` | `s3` | Selects `S3BlobStorage` over local disk or GCS |
| `S3_BUCKET_NAME` | `credence-prod-cas` | Target R2 bucket name |
| `S3_ENDPOINT_URL` | `https://<account-id>.r2.cloudflarestorage.com` | S3-compatible R2 API endpoint |
| `S3_REGION_NAME` | `auto` | R2 automatic regional routing |

### Routine Verification
- **Before deploy:** Run `just preflight` to verify toolchain readiness.
- **Hourly / on demand:** Check node telemetry via `credence stats` and backup state via `credence db status`.
- **Backup creation:** Capture a compressed, signed database archive with `credence db backup -o /var/backups/credence.db.gz`.
