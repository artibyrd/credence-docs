---
title: 'Technical Blueprint: Security Architecture & Threat Model'
description: STRIDE threat model, Ed25519 key custody, SSRF defense, prompt injection boundaries, and keyless WIF CI/CD.
since_version: v1.14.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 6
last_edited: 2026-12-21
---

# Technical Blueprint: Security Architecture & Threat Model

![Figure 1.1: Multi-layered security architecture and adversarial threat mitigation model](assets/illustrations/security-architecture-and-threat-model.svg)


This document outlines the holistic **Security Architecture & STRIDE Threat Model** protecting the Credence Epistemic Network across compute, edge, and cryptographic layers.

---

## 1. STRIDE Threat Model & Mitigations

| STRIDE Threat | Attack Scenario | Architectural Defense & Invariant |
| :--- | :--- | :--- |
| **Spoofing** | Attacker impersonates an authoritative node to inject fake scores. | **Ed25519 Cryptographic Signatures**: All receipts signed over RFC 8785 canonical bytes with public key verification. |
| **Tampering** | Intermediate relay modifies audit score in transit. | **RFC 8785 Deterministic Hashing**: Any payload alteration invalidates the mathematical signature. |
| **Repudiation** | Node denies having published a defamatory finding. | **Immutable Ed25519 Proof**: Unforgeable signature proves node custody. |
| **Information Disclosure** | Operator API keys leaked via browser scraping or error traces. | **Keyless WIF & Secret Manager**: Secrets isolated in memory; zero keys in client JS. |
| **Denial of Service** | XML entity bomb or unbounded scraping flood. | **Zero-XML Traversal & Token Governor**: Reject DTD/Entity declarations; hourly cost ceilings. |
| **Elevation of Privilege** | Indirect prompt injection in web prose commands the evaluator. | **Hermetic `<untrusted_source_text>` Quarantine**: Strict data/instruction separation. |

---

## 2. Cryptographic Custody Architecture

1. **Network Root Authority Public Key (`root.pub`)**: Single unified Ed25519 trust anchor (pinned identically at repository `root.pub` and `https://keys.credence.foundation/root.pub`, fingerprint 9580dc91601992b33e3fd76718fcf94a69c76bf233b634221a9ae2ee59974cd0), used to sign canonical governance catalogs, standard schemas, and `peers.json` bootstrap seed manifests.
2. **Node Identity Keypairs (`node.key`)**: Per-node Ed25519 keypairs stored locally with POSIX 0600 permissions that sign individual AuditReport attestations. Architecturally distinct from the Network Root Authority key (`GENESIS_NODE_PUBLIC_KEY_HEX` vs. `NETWORK_ROOT_PUBLIC_KEY_HEX`; co-custodied during initial genesis bootstrap until air-gapped HSM rotation splits root vs. node custody).
3. **Keyless CI/CD Authentication**: Workload Identity Federation (WIF) eliminates static private keys in CI pipelines.

---

## 3. Ingestion Network Defense (SSRF & Loopback)

All inbound URLs audited by Credence pass through a strict network firewall before HTTP sockets are opened:
- Cloud metadata service IP `169.254.169.254` is permanently blocked.
- Loopback (`127.0.0.0/8`, `::1`) and private RFC 1918 ranges are rejected unless `allow_local=True` is explicitly passed in isolated dev tests.
- Maximum redirect limit is clamped to 3 hops with strict SSL certificate verification.

---

## 4. Verification Commands

```bash
# Run full security and adversarial test suite
$ pytest tests/integration/test_adversarial_fuzzing.py tests/integration/test_epistemic_adversaries.py
```

---

## 5. Related Guides

* 🛡️ [The Adversarial Attack Surface of AI Fact-Checkers](../security/adversarial-attack-surface.md)
* 🎮 [Adversarial Badge Security Lab (Break the Badge)](../lab-badge-security.md)
* 📘 [The Invariant Bible](../invariants.md) — Sovereign Safety & Network Defense

---
## Threat Modeling & Defense-in-Depth Matrix

Credence is engineered to withstand adversarial attacks across network, parsing, LLM inference, and cryptographic layers:

| Threat Vector | Attack Mechanism | Credence Defense Invariant | Implementation Subsystem |
| :--- | :--- | :--- | :--- |
| **SSRF & Metadata Exfiltration**| Probing `169.254.169.254` | [`inv-untrusted-ingestion`](/docs/invariants#inv-untrusted-ingestion) | Network pre-request IP filter |
| **XML Bomb / DoS** | Deeply nested DTD entity expansions | Reject `<!DOCTYPE` / `<!ENTITY>` | Fast HTML parser sanitization |
| **Prompt Injection Smuggling** | Hidden instructions in HTML comments | Wrap inputs in XML wrappers | `<untrusted_source_text>` isolation |
| **Bait-and-Switch Tampering**| Modifying article text post-audit | [`inv-canonical-json-ed25519`](/docs/invariants#inv-canonical-json-ed25519) | SHA-256 CAS digest validation |
| **Sybil Cartel Smears** | Colluding nodes submitting fake 0.0 scores| Weighted Bayesian Medians | [Byzantine Quorum (3f + 1)](/docs/mathematics/formula-reference#formula-byzantine-quorum) isolation |

```bash
# Execute widget security red-team tests
$ poetry run pytest tests/integration/test_widget_security_redteam.py -v
```
