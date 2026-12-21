---
title: 'Tutorial 07: Air-Gapped Sneakernets & Offline Ad-Hoc Verification'
description: Export and verify Ed25519 audit bundles across offline environments, disaster zones, and air-gapped networks.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 7
last_edited: 2026-12-20
---

# Tutorial 07: Air-Gapped Sneakernets & Offline Ad-Hoc Verification

In this tutorial, you will export signed **attestation packs** from an online Credence node, transport them via physical media (a "sneakernet"), import them on an offline host, and verify individual signed JSON receipts with zero network access.

---

## 1. Why Offline Verification Matters

During internet outages, disasters, or inside isolated research labs, cloud fact-checking APIs are unreachable. Credence signs every audit receipt with Ed25519 over RFC 8785 canonical JSON bytes (deterministic key ordering so hashes match across machines).

Any offline machine holding the exported pack can verify those signatures mathematically using local public keys, making zero outbound HTTP requests.

---

## 2. Exporting an Attestation Pack (Online Host)

On your connected machine, export your local audit database into a portable signed JSON pack using `credence bundle export` (an alias for `credence export-pack`):

```bash
credence bundle export --output ./field-pack.json
```

You can also create a full compressed SQLite database snapshot with `credence db backup --output ./credence-backup.db.gz`, or export a single audit receipt with:

```bash
credence export "https://example.com/news-story" --format json --output ./single-audit.json
```

---

## 3. Verifying & Importing on an Air-Gapped Host

Copy the files to a USB drive and move them to your offline machine.

First, verify an individual signed audit receipt offline (no server or network needed; exits with code 0 when valid):

```bash
credence verify ./single-audit.json
```

Then import the full signed attestation pack into your local SQLite WAL (write-ahead logging) database. Credence checks every Ed25519 signature during import and rejects tampered items:

```bash
credence bundle import ./field-pack.json
```

> [!NOTE]
> `credence bundle` accepts `export` and `import` actions directly (delegating to `export-pack` / `import-pack`). Use `credence verify <file.json>` to cryptographically verify standalone receipt JSON files offline.

---

## 4. Inspecting Imported Audits Offline

Browse your imported local records via CLI or open the terminal dashboard:

```bash
credence browse --limit 20
credence tui
```

You can also inspect your local database and backup inventory with `credence db status`.

---

## 5. Next Steps

- [Tutorial 08: Sybil Cartel Demolition](08-sybil-cartel-demolition.md)
- [Air-Gapped Truth Bundles Specification](../mesh-engineering/airgapped-sneakernets.md)
- [The Invariant Bible: Ed25519 & RFC 8785 Custody](../invariants.md#inv-canonical-json-ed25519)
