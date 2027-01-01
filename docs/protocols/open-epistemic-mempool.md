---
title: "Protocol: The Open Epistemic Mempool Queue & Multi-Model Consensus"
description: "Architectural specification of the decentralized audit job queue, atomic lease state machine, multi-model Bayesian consensus quorum, and the Galileo Rule."
since_version: "v2.22.0"
verified_version: v2.35.2
last_verified: 2027-01-01
last_edited: 2027-01-01
---

# Protocol: The Open Epistemic Mempool Queue & Multi-Model Consensus

## 1. Abstract

Centralized fact-checking architectures suffer from single-model epistemic bias, opaque moderation agendas, and throughput bottlenecks. Credence resolves this by establishing an **Open Epistemic Mempool Queue**: an open, decentralized job pool where audit requests are enqueued, claimed under time-bounded cryptographic leases by volunteer workers, evaluated blindly across heterogeneous model families, and synthesized into tamper-evident Bayesian consensus verdicts.

---

## 2. Queue Lifecycle & The Atomic Lease State Machine

Every evaluation request moves through a formal 4-state lifecycle:

| State | Description | Transition Trigger | Next State |
| :--- | :--- | :--- | :--- |
| **`pending`** | Job is queued with priority and target quorum. Eligible workers may claim it. | Worker claims matching family lease | `claimed` |
| **`claimed`** | One or more workers hold active time-bounded leases. | Worker submits valid signed report | `completed` |
| **`claimed`** | Worker fails to submit within lease duration. | Timeout expires without submission | `pending` (reclaim) |
| **`completed`** | Target quorum achieved across distinct model families. | Coordinator compiles consensus | Consensus Ratified |

### State Transitions

1. **pending**:
   The job is queued with target quorum N_target and priority level. Any eligible volunteer worker from an unrepresented model family may claim it.
2. **claimed**:
   One or more workers hold active leases. Each active lease is recorded with an expiration timestamp:
   - **Priority 1 (FastMCP / In-Chat)**: 15-second lease window.
   - **Priority 2+ (Feeds / Daemons)**: 180-second lease window.
3. **completed**:
   Sufficient distinct model families have submitted valid reports (completed families >= target quorum) **and** at least one participating submission is a **trust anchor**. The Bayesian consensus engine synthesizes the authoritative verdict strictly from trust-anchored participants, stamps `trust_anchored: true`, materializes public audits, and notifies listeners.
   - If anonymous newcomers satisfy the diversity count without any trust anchor, the job stays `pending` (`is_consensus_ready=False`, `awaiting_trust_anchor=True`) with zero materialized public `Audit` rows and zero worker graduation credit until a trust anchor joins.
4. **abandoned / expired**:
   If a worker fails to submit within its lease window, the lease expires. When all active leases for a job expire without fulfilling the quorum, the job reverts to pending.

---

## 3. Quorum Diversity & Multi-Model Allocation

To guarantee epistemic diversity and prevent sybil attacks:
- **No Duplicate Family Work**: A single model family (e.g., `google/gemini`) can only claim and submit once per job among peer workers. Secondary workers using the same family are assigned different jobs.
- **Trust-Anchored Finalization & Anti-Lockout Rescue**: A job qualifies as a trust-anchored consensus only when at least one participant is an authenticated operator submission, a sovereign key (`CREDENCE_TRUSTED_WORKER_PUBKEYS`, the node's own Ed25519 identity, or the Genesis key), or a graduated veteran volunteer (at least 5 concordant finalized evaluations, quality score >= 0.75, mean deviation <= 15.0, and zero slashes or grounding rejections). To stop pre-stuffing lockouts, unanchored staged/leased passes per job are capped at the effective quorum, and a trust-anchored worker can always claim and submit to an awaiting-anchor job even if unanchored newcomers already filled quorum or claimed its model family.
- **Provisional Isolation of Unanchored Newcomers**: Authoritative consensus runs strictly over trust-anchored participants so pre-stuffed Sybil smears cannot outvote a trusted anchor. Unanchored newcomer rows materialize under `worker_unanchored_provisional` (excluded by `NON_AUTHORITATIVE_AUDIT_METHODS` from public reports and badges) while still scoring their deviation against the authoritative median—allowing honest volunteers to graduate and immediately slashing severe unanchored outliers (deviation >= 40.0).
- **Concurrent Cross-Model Evaluation**: Workers from different families (e.g., `google/gemini`, `anthropic/claude`, `deepseek/deepseek`, `meta/llama`) evaluate the exact same job in parallel.
- **Client Affinity Targeting**: Clients running FastMCP IDE sessions can specify an affinity tag (`client_affinity="fastmcp-ide-session"`), routing priority jobs directly to their local or preferred workers while maintaining open fallback.

---

## 4. Bayesian Consensus & The Hardened Galileo Rule

When target quorum is fulfilled, the coordinator delegates consensus aggregation to `BayesianConsensusAggregator.compute_consensus(...)` and classifies the resulting score using canonical 5-tier verdict bands (`classify_verdict`):

### Authority-Weighted Median Baseline
For K independent evaluations with suspicion scores and domain-authority weights derived from each worker's [Volunteer Worker Quality Score](/docs/mathematics/formula-reference#formula-worker-quality) (penalized for grounding failures and divergence slashes), rolling-window concordance, and [Empirical Bayes Domain Expertise](/docs/mathematics/formula-reference#formula-empirical-bayes-expertise), Credence computes the [Domain-Authority Weighted Median](/docs/mathematics/formula-reference#formula-weighted-median):
$$S_{\text{median}} = \operatorname{WeightedMedian}\big((S_1, W_1), \dots, (S_K, W_K)\big)$$

The weighted median provides inherent Byzantine resilience against unverified outliers, low-reputation Sybils, and hallucinations.

### The Hardened Galileo Rule ([G = 1.00](/docs/mathematics/formula-reference#formula-grounding-ratio) Authority-Gated Override)
A fundamental tenet of epistemology is that **unanimous ungrounded consensus cannot overwrite empirical truth**: if an established specialist presents verbatim-grounded evidence ([G = 1.00](/docs/mathematics/formula-reference#formula-grounding-ratio)) that a silent swarm missed (swarm score <= 15.0), reality belongs to the verified evidence.

To prevent weaponization by fresh Sybils or compromised veteran nodes executing bait-and-switch or slow-drip attacks, the mempool enforces four coupled safeguards:
1. **No Zero-Reputation Hijack**: Unconditional score overriding is prohibited. Only verified authorities with earned expertise and active [Galileo divergence dampening](/docs/mathematics/formula-reference#formula-galileo-override) can trigger an override.
2. **Rolling-Window Concordance & Divergence Acceleration Dampening**: Each worker tracks a rolling window of recent deviations from consensus (`recent_deviations_json`) plus a pre-window baseline. Effective concordance is bounded by the lower of lifetime and recent concordance, and sustained divergence drives an acceleration dampening factor toward 0.0, scaling down the Galileo floor (`0.70 * grounding_ratio * dampening`) and triggering automated [slashing](/docs/mathematics/formula-reference#formula-hallucination-slash) after 3 consecutive zero-dampening windows.
3. **Single-Lineage Quorum Escalation**: When a Galileo override is triggered by a single model family lineage and the quorum cap (`4`) has not yet been reached, the coordinator marks the job `provisional_galileo` and escalates `target_quorum` by `+1` so an independent model family can corroborate or refute the finding before final ratification.
4. **Canonical 5-Tier Verdicts**: Mempool consensus maps directly through `classify_verdict` rather than a coarse 3-band split, maintaining parity with CLI, mesh, and web surfaces.

---

## 5. Security Architecture & Threat Model

| Attack Vector | Defense Mechanism | Rule |
| :--- | :--- | :--- |
| **Sybil Lease Exhaustion** | Ed25519 PoP (`claim_timestamp` + `claim_signature`, 300s window); max 3 leases/pubkey and 60 claims/min/IP for unanchored callers (`HTTP 429`). | Vector 7 |
| **Anonymous Sybil Quorum & Pre-Stuffing Smear** | Trust-anchored finalization gate, authoritative weighting over trusted anchors only, `worker_unanchored_provisional` isolation, anti-lockout claim rescue, and immediate slashing of severe unanchored outliers. | P0-S2-1 |
| **Model Slug Injection** | Strict slug regex and server-side canonical family derivation (`resolve_model_family`). | Vector 9 & 10 |
| **Untrusted Enqueue Poisoning** | Public `http(s)://` enqueues ignore caller prose; SSRF-safe 10 MB-capped fastpath fetch. | Vector 1 & 3 |
| **Hallucinated Quotes** | Fail-closed G = 1.00 check; failures return HTTP 422 and slash worker quality. | Vector 4 & 8 |
| **Stored XSS Injection** | Reject HTML tags, event handlers, and unsafe URIs; sanitize aliases; render via `textContent`. | Vector 5 & 13 |
| **Signature Forgery & Replay** | RFC 8785 Ed25519 check bound to pubkey, `job.url`, `content_sha256`, and active lease. | Vector 6 & 12 |
| **Galileo Hijack & Slow-Drip** | `BayesianConsensusAggregator`, rolling concordance, dampening, 3-window slash, +1 quorum escalation. | Vector 15 |

*(Vector 9/10 slug regex: `^(?!.*\.\.)[a-zA-Z0-9_\-\.\/]{1,64}(?::[a-zA-Z0-9_\-\.]{1,32})?$` — formulas: [Verbatim Grounding Ratio](/docs/mathematics/formula-reference#formula-grounding-ratio) and [Volunteer Worker Quality Score](/docs/mathematics/formula-reference#formula-worker-quality).)*

---

## 6. API Endpoint Reference

### `POST /api/queue/enqueue`
Enqueues a new evaluation job into the mempool with single-flight deduplication.

### `POST /api/queue/claim`
Atomically claims an available job matching the worker's model family and affinity.

### `POST /api/queue/submit`
Submits a signed `AuditReport`, validates grounding, and updates worker telemetry.

### `GET /api/queue/stats`
Returns live mempool depth, active lease count, and estimated wait times.

### `GET /api/workers/leaderboard`
Returns ranked contributor telemetry and quality scores.

### `GET /api/worker/{pubkey}`
Retrieves complete contributor dossier, unlocked badges, and verified audit history.

### `GET /api/badge/worker/{pubkey}.svg`
Generates live SVG achievement profile badge with dark-mode styling.
