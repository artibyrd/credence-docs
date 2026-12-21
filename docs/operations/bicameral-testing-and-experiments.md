---
title: Bicameral Testing & Autonomous Experimentation Handbook
description: Operational reference for executing dual-tier shadow auditing, environment configuration verification, and white-label mesh federation experiments.
since_version: v1.19.0
verified_version: v2.34.1
last_verified: 2026-12-20
last_edited: 2026-12-20
---

# Bicameral Testing & Autonomous Experimentation Handbook

Deploying both a **simple Dev instance** and an **advanced Prod instance** creates a **Bicameral Epistemic Engine**. This architecture enables safe shadow evaluation, zero-downtime canary testing, cross-organization cryptographic federation, and verifiable FinOps cost optimization.

---

## 1. Environment Configuration Matrix & Invariants

To guarantee that benchmarks and experiments yield statistically sound results, Dev and Prod environments are configured with non-overlapping parameters:

| Parameter / Dimension | Dev Instance (`credence-dev`) | Prod Instance (`credence-server`) | Invariant Rule |
| :--- | :--- | :--- | :--- |
| **`ENV`** | `development` | `production` | Strict isolation of logging & telemetry |
| **`CREDENCE_PROFILE`** | `economy` (or `free`) | `balanced` (or `ultra`) | Differentiates fast triage vs deep audit |
| **Primary / Escalation Model** | `gemini-4-hydrogen` | `gemini-4-hydrogen` / `gemini-4-neon` | Fast triage vs escalated reasoning |
| **`thinkingLevel`** | low (triage: minimal) | medium (high on `ultra`) | Gemini 4 qualitative reasoning calibration |
| **Legacy Budget Mapping** | 512 / 1,024 tokens | 2,048 / 4,096 tokens (8k/16k on `ultra`) | Compatibility reference for legacy models |
| **Storage Backend** | SQLite WAL (`data/credence.db`) | GCS or S3/R2 + optional Postgres/Redis | Single-node vs cloud-backed persistence |
| **Ed25519 Identity** | Ephemeral Test Keypair | Root Sovereign Key (`data/node_identity.key`) | Cryptographic non-collision (`dev != prod`) |

---

## 2. Automated Pre-Flight Verification (`just config-verify`)

Before initiating live experiments, run the automated environment verifier:

```bash
# Verify local dev vs remote production
just config-verify \
  http://localhost:8000 \
  https://credence-server-psgqr4nwoq-uc.a.run.app
```

### What is Verified:
1. **Cryptographic Key Separation**: Proves Dev and Prod do not reuse identical Ed25519 signing keys.
2. **Thinking Budget Allocation**: Confirms Dev thinking budget is $\le 1024$ and Prod is $\ge 4096$.
3. **Profile Differentiation**: Ensures non-overlapping cost profiles to prevent invalid cost comparisons.
4. **Storage Isolation**: Validates independent database files and object storage buckets.

---

## 3. Running Bicameral Experiments

### A. Differential Shadow Auditing (`just experiment shadow-audit`)
Compares fast offline structural heuristics against deep multi-agent evaluation (active `balanced` profile uses `gemini-4-hydrogen` with `medium` thinkingLevel and `gemini-4-neon` escalation):

```bash
# Run shadow audit on the Golden 12 benchmark fixtures
just experiment shadow-audit
```

**Key Metrics Tracked**:
- **Epistemic Divergence ($\Delta S$)**: Measures divergence between fast heuristics and deep multi-agent reasoning:
  $$\Delta S = |S_{\text{dev}} - S_{\text{prod}}|$$
- **Cascaded Bicameral Cost**: Demonstrates **~83% inference cost savings** by filtering benign content before invoking deep reasoning.

### B. Sovereign Mesh Federation Bridge (`just experiment federation-bridge`)
Tests cross-organization attestation signing, Highest Random Weight (HRW) rendezvous feed hashing, and Byzantine fault isolation:

```bash
just experiment federation-bridge \
  --org-a "Dev Research Lab" \
  --org-b "Prod Truth Consortium"
```

**Key Invariants Verified**:
- 100% RFC 8785 canonical JSON attestation signature verification.
- Balanced rendezvous feed partitioning ($\ge 0.40$ distribution balance).
- $3f+1$ Byzantine Sybil fault isolation on manipulated claims.

---

## 4. Operational Playbook Commands

| Operational Goal | Canonical Command |
| :--- | :--- |
| **Verify Environment Configurations** | `just config-verify` |
| **Run Shadow Audit Suite** | `just experiment shadow-audit` |
| **Simulate Sovereign Mesh Bridge** | `just experiment federation-bridge` |
| **Run Hermetic Security Fuzzing** | `poetry run pytest tests/integration/test_adversarial_fuzzing.py -m unit` |
| **Full Pre-Commit QA Gate** | `just check` |


---

## 5. Experimentation Lifecycle & Statistical Significance

When testing novel taxonomy rules or heuristic weights, Credence runs A/B evaluation experiments across live feeds in shadow mode.

An experimental rule is promoted to canonical status only after demonstrating a statistically significant reduction in false positives across $\ge 500$ real-world news articles with zero increase in heuristic inference latency.
