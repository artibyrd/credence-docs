---
title: Air-Gapped Truth Bundles & Sneakernets
description: Exporting and importing cryptographically signed .credence.bundle archives
  across air-gapped secure facilities, vessels, or conflict zones.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
last_edited: 2026-12-20
---

# Air-Gapped Truth Bundles & Sneakernets

In environments with total internet censorship, maritime isolation, or military air-gaps, live WebSocket mesh peering is impossible.

Credence supports **Air-Gapped Truth Bundles (`.credence.bundle`)** allowing offline nodes to exchange signed attestations, consensus scores, and taxonomy catalogs over physical media (USB drives, SD cards, local ad-hoc Wi-Fi).

---

## 1. The Air-Gapped Sneakernet Flow

Sneakernet synchronization operates through a three-step physical custody transfer:
1. **Online Export**: Connected frontier nodes export signed attestation bundles to encrypted physical storage.
2. **Physical Transit**: Media is transported across air-gap perimeters to isolated facilities or vessels.
3. **Offline Ingestion**: Air-gapped nodes verify Ed25519 signatures locally and integrate new attestations without network connectivity.

---

## 2. Exporting an Epistemic Truth Bundle

From an online frontier node (`credence/storage/backup/packs.py`):

```bash
# Export verified public attestations into an RFC 8785 signed pack
credence bundle export \
  --output ./bundles/truth-bundle-2026-08-17.credence.json \
  --since 2026-08-15
```

Operators can equivalently invoke `credence db export-pack --output ./bundles/truth-bundle-2026-08-17.credence.json` or `credence export-pack -o ./bundles/truth-bundle-2026-08-17.credence.json`. During export, `build_signed_attestation_from_db` verifies every stored peer signature before inclusion and skips any row whose stored signature fails cryptographic verification.

### Canonical Pack Schema (`credence-attestation-pack/1.0`)

```json
{
  "protocol": "credence-attestation-pack/1.0",
  "exported_at": "2026-08-17T18:00:00+00:00",
  "exporter_node_pubkey": "e4d9b2a1f0c8e7d6b5a4938271605f4e3d2c1b0a9f8e7d6c5b4a3928170f1a2b",
  "total_attestations": 142,
  "attestations": [
    {
      "url": "https://example.org/civic-report",
      "content_sha256": "sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
      "simhash_64": "0x8a7b6c5d4e3f2a1b",
      "suspicion_score": 8.4,
      "classification": "CLEAN",
      "node_pubkey": "6c57f7b3a1b2c3d4e5f60718293a4b5c6d7e8f901a2b3c4d5e6f708192a3b4c5",
      "node_signature": "c9a8b7..."
    }
  ],
  "bundle_signature": "4f3e2d..."
}
```

---

## 3. Importing & Verifying on an Air-Gapped Node

On the isolated workstation, import the bundle or verify an individual signed report JSON file with zero network I/O:

```bash
# Import a signed attestation pack into local SQLite at $0.00 token cost
credence bundle import ./bundles/truth-bundle-2026-08-17.credence.json

# Verify an individual signed AuditReport JSON file offline
credence verify ./reports/signed-audit-report.json
```

### Cryptographic & Anti-Squatting Safeguards (`import_attestation_pack`)

| Verification Stage | Cryptographic & State Check | Failure / Conflict Disposition |
| :--- | :--- | :--- |
| **1. Envelope Verification** | Ed25519 `bundle_signature` over RFC 8785 canonical pack bytes (`exporter_node_pubkey`) | Rejects entire pack before touching SQLite |
| **2. Item Signature & Method** | Per-item `verify_attestation_dict` + rejects `NON_AUTHORITATIVE_AUDIT_METHODS` | Increments `rejected_invalid_signatures` and skips item |
| **3. Anti-Squatting Precedence** | Trusted Genesis / Network Root signers supersede untrusted rows on `content_sha256` collisions | Untrusted signers never overwrite trusted rows (`conflict`) |
| **4. Hermetic DB Inoculation** | Persists `Snapshot`, `Audit`, and grounded `Violation` rows preserving original `audited_at` | Zero outbound DNS, HTTP, or LLM API calls |
