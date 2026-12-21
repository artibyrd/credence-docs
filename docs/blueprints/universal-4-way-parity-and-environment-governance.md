---
title: 'Technical Blueprint: Universal 4-Way Parity and Environment Governance'
description: Feature symmetry across CLI, FastMCP 2.0, Textual TUI, and Zero-Build Web UI, and strict Dev/Prod least-privilege governance.
since_version: v1.12.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 5
last_edited: 2026-12-20
---

# Technical Blueprint: Universal 4-Way Parity and Environment Governance

This blueprint defines the architectural contracts ensuring **Universal 4-Way Feature Parity** across all human and machine interfaces, alongside strict dual-environment isolation between Development and Production.

---

## 1. Interface Capability Matrix & 4-Way Parity

Every core capability in the Credence ecosystem is implemented symmetrically across four decoupled presentation planes:

| Capability / Feature | Terminal CLI (`credence`) | MCP Tool | TUI & Web (`web/`) |
| :--- | :---: | :---: | :---: |
| **Live URL Audit** | `credence check <url>` | `credence_check_url` | Pane 1 / `credence.report/viewer.html` |
| **Raw Text Audit** | `credence evaluate "<text>"` | `credence_evaluate_text` | Pane 1 / `docs.credence.run/#playground` |
| **Receipt Verification** | `credence verify <file>` | `credence_verify_attestation` | Pane 7 / WebCrypto Verifier |
| **Domain DCI Lookup** | `credence domain intel <fqdn>` | `credence_get_domain_reputation` | Pane 5 / `credence.report` Search |
| **Governor Telemetry** | `credence quota status` | `credence_get_quota_status` | Pane 6 / `credence.nexus` Vitals |
| **Mesh Topology & Peers** | `credence mesh status` | `credence_get_mesh_stats` | Pane 2 / `credence.nexus` Mesh |
| **Feed Sifting** | `credence sifter [--burst]` | `credence_sync_feeds` | Pane 4 / Morning Briefing |
| **RFC Standards** | `credence rfc list` | `credence_list_rfcs` | Pane 3 / `credence.foundation` |

---

## 2. Core Architectural Contracts

To maintain absolute symmetry without code duplication:
1. **Shared Subsystem Layer**: All interfaces invoke the underlying pipeline controllers (`credence.pipeline.auditor`, `credence.identity`, `credence.mesh.consensus`).
2. **Deterministic Serialization**: Datetime objects are serialized to ISO 8601 / RFC 3339 strings across all JSON endpoints and SQLite entities.
3. **Common Color & Typography Tokens**: Badges use identical HEX colors (`#10b981` PRISTINE, `#f59e0b` NOTABLE_FLAGS, `#ef4444` SUSPICIOUS, `#7c3aed` UNRELIABLE) across Textual TUI CSS, SVG templates, and Web stylesheets.

---

## 3. Dual-Environment Least-Privilege CI/CD

Credence maintains strict physical separation between Development and Production:

Developer Workspace / PR Triad
Dev Environment (`credence-dev-495173`)
- Edge: dev.credence.run (Cloudflare Pages branch)
- Compute: Google Cloud Run Dev Instance
- Keyless WIF: GitHub Actions OIDC (Least Privilege)
(Mk1 Eyeball Human Sign-Off)
Production Environment (`credence-prod-505902`)
- Edge: credence.run (Cloudflare Pages main)
- Compute: Google Cloud Run Prod Instance
- Sovereign Root Key Custody: credence.foundation

- **Zero Cross-Contamination**: Development builds use separate Ed25519 test keys and distinct Secret Manager namespaces.
- **Keyless Workload Identity Federation (WIF)**: CI/CD pipelines authenticate using temporary Google Cloud OIDC tokens with zero long-lived service account keys stored in GitHub repository secrets.

---

## 4. Automated Verification Tests

```bash
# Verify 4-way feature parity and interface isolation
$ pytest tests/integration/test_interfaces_isolation.py

# Verify dual-environment state isolation and route separation
$ pytest tests/integration/test_dev_to_prod_state_isolation.py
```

---

## 5. Related Documentation

* 📘 [The Invariant Bible](../invariants.md) — 4-Way Universal Feature Parity
* 🏛️ [Single-Project vs Dual-Project GCP Topology Guide](../operations/single-vs-dual-project-gcp.md)
* ☁️ [Google Cloud Run Deployment Guide](../deployment-cloudrun.md)
