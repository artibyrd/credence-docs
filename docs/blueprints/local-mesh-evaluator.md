---
title: 'Technical Blueprint: Decentralized Local Evaluator & Egalitarian Mesh Ingestion'
description: Zero-privilege public mesh submission, RFC 8785 Ed25519 attestation proofs, and 5-factor adversarial defense gate.
since_version: v2.18.0
verified_version: v2.35.0
last_verified: 2026-12-31
sidebar:
  order: 22
last_edited: 2026-12-31
---

# Technical Blueprint: Decentralized Local Evaluator & Egalitarian Mesh Ingestion

This technical blueprint specifies the **Egalitarian Public Mesh Ingestion Protocol** and decentralized local evaluator architecture implemented in Credence `v2.18.0`.

---

## 1. The Egalitarian Architecture Principle

In decentralized trust protocols, truth auditing must not be restricted to privileged server node operators. Anyone with the Credence codebase must be able to run local evaluations on their own workstation, cryptographically sign the resulting `AuditReport`, and contribute their findings to the global P2P mesh.

Prior to `v2.18.0`, mesh nodes required pre-shared API keys to accept attestations from peers, creating an asymmetric hierarchy between hosted nodes and community contributors. The Egalitarian Mesh Ingestion protocol eliminates this barrier by replacing bearer token authentication with **mathematical, cryptographic, and epistemic verification gates**.

| Contributor Category | Ingestion Endpoint | Authentication | Verification Mechanism |
| :--- | :--- | :--- | :--- |
| **Hosted Node Operator (Direct Write)** | `POST /api/mesh/submit-attestation` | `CREDENCE_ADMIN_API_KEY` | Operator Auth + RFC 8785 Ed25519 Proof + Score/Timestamp/XSS Guards |
| **Batch Research Ingest (Operator)** | `POST /api/mesh/submit-batch` | `CREDENCE_ADMIN_API_KEY` | Operator Auth + Batch Cap (50) + Signature Validation + Entropy Floor |
| **Ephemeral Volunteer Contributor** | `POST /api/queue/claim` -> `/api/queue/submit` | Zero Auth (PoP Lease) | Multi-Family Quorum (>= 3) + Server Snapshot + [G = 1.00](/docs/mathematics/formula-reference#formula-grounding-ratio) DOM Grounding |
| **Node Admin Operations** | `POST /api/admin/node-role` | `CREDENCE_ADMIN_API_KEY` | Bearer Token Auth (Gated for Infra / Budget) |

As shown in the matrix above, since `v2.35.0`, direct SQLite attestation writes (`/api/mesh/submit*`) are gated behind operator authentication (`CREDENCE_ADMIN_API_KEY`), while anonymous community volunteers contribute through the quorum-enforced [Open Epistemic Mempool](../protocols/open-epistemic-mempool.md) (`/api/queue/claim` -> `/api/queue/submit`).

---

## 2. The 5-Factor Defensive Ingestion Gate

Even for authenticated operator submissions on `POST /api/mesh/submit-attestation` and `POST /api/mesh/submit-batch` (capped at 50 reports per batch), nodes defend storage and public corpus integrity using a five-stage verification pipeline (and untrusted remote anchors remain excluded from public reads via `NON_AUTHORITATIVE_AUDIT_METHODS`):

### Factor 1: RFC 8785 Canonical JSON & Ed25519 Integrity ([`inv-canonical-json-ed25519`](/docs/invariants#inv-canonical-json-ed25519))
Every submitted attestation must contain a valid Ed25519 signature computed over the RFC 8785 canonical bytes of the report payload:

$$\text{Verify}_{\text{pk}}\left(\sigma, \, \text{RFC8785}(\text{Report} \setminus \{\sigma, \text{pk}\})\right) = \text{True}$$

Any mutation of scores, timestamps, or violation details invalidates the signature and causes an immediate HTTP 422 rejection.

### Factor 2: Untrusted Ingestion Boundary & Network Defense ([`inv-untrusted-ingestion`](/docs/invariants#inv-untrusted-ingestion))
To prevent Server-Side Request Forgery (SSRF) and cloud metadata exfiltration, submitted target URLs are strictly validated:
- Rejects cloud metadata addresses (`169.254.169.254`, `metadata.google.internal`).
- Rejects loopback addresses (`127.0.0.1`, `localhost`) unless `allow_local=True` is explicitly enabled in testing fixtures.
- Rejects RFC 1918 private subnets (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`).

### Factor 3: Verbatim Whitespace-Insensitive DOM Grounding ([G = 1.00](/docs/mathematics/formula-reference#formula-grounding-ratio)) ([inv-verbatim-grounding](/docs/invariants#inv-verbatim-grounding))
For every violation finding included in the audit, the quoted excerpt must exist character-for-character within the sanitized DOM or clean article text:

$$G = \frac{|\text{Quoted Tokens} \cap \text{DOM Tokens}|}{|\text{Quoted Tokens}|} = 1.00$$

If any specialist finding contains hallucinated or fabricated text ([Verbatim Grounding Ratio](/docs/mathematics/formula-reference#formula-grounding-ratio) below 1.00), the entire report is rejected and the node's reputation score is slashed.

### Factor 4: Topic Entropy Floor Defense ([Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy) >= 0.30) ([inv-topic-entropy-defense](/docs/invariants#inv-topic-entropy-defense))
To prevent adversarial astroturfing and repetitive synthetic slop attacks, submissions are evaluated by `credence/pipeline/entropy.py` against the canonical penalized Shannon topic entropy floor (`ASTROTURF_ENTROPY_THRESHOLD = 0.30`, `min_articles = 5` for corpus flagging):

$$H_{\text{penalized}} = \min\!\left(1.0,\; \max\!\left(0.0,\; H_{\text{norm}} \times (1.0 - C_{\text{top3}}) \times \text{MATTR}_{W}\right)\right) \ge 0.30$$

The formula combines normalized Shannon entropy over stop-word-filtered alphabetic content tokens (length 3–15), the top-three token concentration share, and the scaled [Moving-Average Type-Token Ratio (MATTR)](/docs/mathematics/formula-reference#formula-mattr) over a 50-token sliding window (returning 1.0 when token count N < 20, scaled global TTR when 20 <= N < 50, and fallback 0.5 for entropy when N < 20).

### Factor 5: Zero-Token SQLite Inoculation & Model Provenance
Once an attestation passes all four verification filters, it is committed to SQLite storage without invoking downstream LLM inference. The audit is recorded under `evaluation_method="mesh_contributed"` and is immediately indexed for model comparison queries.

---

## 3. Contributor Workflows & Practical Examples

Ephemeral contributors can audit articles locally using their preferred inference model (or the built-in offline heuristic engine) and publish the signed report to any public Credence node.

### Local Evaluation and Direct Mesh Submission
```bash
# Evaluate an investigative article locally and submit to a remote community node
$ credence mesh submit https://example.com/civic-investigation --node https://credence.run
```

### Batch Ingestion of Research Corpora
```bash
# Submit a pre-computed directory of JSON audit reports
$ credence mesh submit ./eval_corpus_2026/ --node https://credence.run --batch
```

### FastMCP 2.0 Agentic Dispatch
Autonomous AI agents interacting with Credence over FastMCP 2.0 can invoke the egalitarian mesh tools directly:

```json
{
  "tool": "credence_submit_mesh_attestation",
  "arguments": {
    "report_json": "{\"url\":\"https://example.com/news\",\"suspicion_score\":15.0,...}",
    "node_url": "https://credence.run"
  }
}
```

---

## 4. Sybil Resistance and Long-Term Network Health

By anchoring attestation acceptance to mathematical proofs ([Verbatim Grounding Ratio (G = 1.00)](/docs/mathematics/formula-reference#formula-grounding-ratio), RFC 8785 Ed25519 signatures, and entropy floors) rather than economic tokens or centralized whitelists, Credence achieves [Byzantine Quorum (3f + 1)](/docs/mathematics/formula-reference#formula-byzantine-quorum) Sybil resistance. Serving nodes can scale horizontally on zero-budget infrastructure while maintaining cryptographic trust.
