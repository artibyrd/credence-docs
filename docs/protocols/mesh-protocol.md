---
title: Mesh Protocol & P2P Consensus
description: Watts-Strogatz small-world lattice, Ed25519 gossip envelopes, TTL bounds, and Bayesian consensus.
since_version: v1.0.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 2
last_edited: 2026-12-21
---

# Mesh Protocol & P2P Consensus

The **Credence Mesh** is an asynchronous, decentralized peer-to-peer trust network that enables independent Credence nodes to exchange, verify, and aggregate Ed25519-signed audit attestations over WebSockets.

---

## 1. Why Decentralize Epistemic Auditing?

Centralized truth or fact-checking APIs have fundamental flaws:
1. **Single Points of Failure & Censorship**: Centralized nodes can be blocked, DDoS'd, or politically coerced.
2. **Duplicative Compute / Token Waste**: If Node A already spent tokens auditing a breaking news article, Node B can verify Node A's cryptographic attestation and reuse the result at zero LLM token cost ([BitTorrent Work-Sharing Savings](/docs/mathematics/formula-reference#formula-bittorrent-savings)).
3. **Byzantine Fault Tolerance**: By gathering signed evaluations from multiple independent nodes and computing **[Domain-Authority Weighted Medians](/docs/mathematics/formula-reference#formula-weighted-median)**, the network isolates rogue or compromised nodes under the [Byzantine Fault Tolerance Quorum](/docs/mathematics/formula-reference#formula-byzantine-quorum) (3f + 1).

![Figure 1.1: 13-node Watts-Strogatz peer mesh topology and Byzantine Sybil cartel defense](assets/illustrations/mesh-network.svg)

---

## 2. P2P Gossip Protocol Specification

The Credence Gossip Protocol operates over bidirectional WebSocket transports (`ws://<peer-ip>:8765` or `wss://` over TLS, implemented in `credence/mesh/relay.py` and `credence/mesh/protocol.py`). Nodes organize in a **[Watts-Strogatz small-world topology](/docs/mathematics/formula-reference#formula-watts-strogatz-clustering)** (ring degree 4, rewiring probability 0.20), providing high local clustering alongside logarithmic characteristic path lengths.

### 2.1 Connection Lifecycle & Signed Envelope Handshake

Every P2P frame is wrapped in a `MeshMessageEnvelope` signed with Ed25519 over RFC 8785 canonical JSON bytes (`{message_id, message_type, payload, sender_pubkey, timestamp}`). Inbound connections first pass `compute_max_mesh_peers()` dynamic capacity bounds:

| Protocol Phase | Direction | `MeshMessageType` | Cryptographic & State Payload |
| :--- | :--- | :--- | :--- |
| **1. Peer Hello** | Bidirectional | `PEER_HELLO` | `node_pubkey`, `node_alias`, `listen_mesh_port`, `supported_catalog_hashes` |
| **2. Broadcast** | Epidemic Fan-Out | `ANNOUNCE_ATTESTATION` | Signed `AuditReport` + `gossip_ttl` hop counter |
| **3. Hash Pull** | Peer A → Peer B | `REQUEST_ATTESTATION` | `content_sha256` lookup on cache miss or partition catch-up |
| **4. Pull Reply** | Peer B → Peer A | `ATTESTATION_RESPONSE` | Matching signed `AuditReport` for `content_sha256` |
| **5. Liveness** | Bidirectional | `HEARTBEAT` | UTC `timestamp` and active `peer_count` |

### 2.2 Canonical `MeshMessageEnvelope` Wire Format

```json
{
  "message_id": "9f8b7c6a-5d4e-3f2a-1b0c-9e8d7c6b5a4f",
  "message_type": "ANNOUNCE_ATTESTATION",
  "sender_pubkey": "6c57f7b3a1b2c3d4e5f60718293a4b5c6d7e8f901a2b3c4d5e6f708192a3b4c5",
  "timestamp": "2026-08-24T02:00:00+00:00",
  "payload": {
    "gossip_ttl": 3,
    "attestation": {
      "url": "https://example.com/investigation",
      "content_sha256": "sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "simhash_64": "0xa3f5b891c0e2478d",
      "suspicion_score": 14.2,
      "classification": "CLEAN",
      "audited_at": "2026-08-24T01:58:30+00:00",
      "node_pubkey": "6c57f7b3a1b2c3d4e5f60718293a4b5c6d7e8f901a2b3c4d5e6f708192a3b4c5",
      "node_signature": "c9a8b7..."
    }
  },
  "signature": "4a1f9c..."
}
```

### 2.3 Epidemic Dissemination, Deduplication & Traffic Shaping

To eliminate broadcast storms and Sybil socket floods (`MeshGossipRelay`):
- **Dual Signature Verification**: Relays verify both the outer `MeshMessageEnvelope` signature (`sender_pubkey`) and the inner audit report signature (`verify_audit_report`), rejecting peer reports with >50% ungrounded citations.
- **LRU Storm Suppression**: Every relay maintains a 10,000-entry `LRUDeduplicator` ring buffer keyed by `message_id`; previously seen envelopes are dropped with zero retransmission.
- **TTL Hop Bounding**: `gossip_ttl` decrements by 1 at each relay hop (default 3 on `AnnounceAttestationPayload`, up to 6 on origin `broadcast_attestation`); relaying halts when the hop counter reaches 0.
- **Closed-Loop Traffic Shaping (`PeerTrafficClass`)**: Per-peer rolling 1-second windows enforce Fast Lane (500 msgs/s for [Node Quality](/docs/mathematics/formula-reference#formula-node-quality) >= 0.85), Standard (50 msgs/s), Choked (1 msg/s), and Quarantined (0 msgs/s) tiers, alongside `/24` IPv4 subnet extraction (`extract_ip_subnet`).

---

## 3. Node Quality & Empirical Subject Expertise

Every peer node is scored continuously by the [5-Factor Composite Node Quality](/docs/mathematics/formula-reference#formula-node-quality) rubric (`credence/mesh/quality.py`):

$$Q_i = 0.25 U_i + 0.30 C_i + 0.25 G_i + 0.10 T_i + 0.10 K_i$$

Where:
- **Uptime & Latency (25%)**: Heartbeat delivery ratio scaled by a 1,000 ms latency factor (0.7 base + 0.3 latency bonus).
- **Consensus Concordance (30%)**: Mean score proximity to network consensus medians (1 minus average deviation divided by 50, prior 0.85).
- **Quote Grounding Precision (25%)**: [Verbatim Grounding Ratio](/docs/mathematics/formula-reference#formula-grounding-ratio) across evaluated findings (prior 0.90).
- **Taxonomy Catalog Currency (10%)**: Scores 1.0 when `supported_catalog_hashes` match active governance schemas, else 0.0.
- **Key Longevity & Sybil Damping (10%)**: Logarithmic key maturity over a 90-day horizon (`ln(1 + days) / ln(91)`, capped at 1.0).

Nodes achieving composite quality >= 0.85 with uptime >= 0.80, grounding >= 0.80, and valid catalog hashes qualify as seed relay candidates (`is_seed_candidate = True`).

### Empirical Subject Authority

To prevent credentialist astroturfing, nodes earn [Empirical Bayes Domain Expertise](/docs/mathematics/formula-reference#formula-empirical-bayes-expertise) (`credence/subjects/expertise.py`) strictly from observed performance across at least 5 distinct FQDNs:

$$E_{i, \text{domain}} = \left(0.40 C_{\text{domain}} + 0.35 G_{\text{domain}} + 0.15 V_{\text{domain}} + 0.10 L_{\text{domain}}\right) \cdot \min\left(1, \sqrt{\frac{n_i}{20}}\right) \cdot 0.5^{\min(5, s_i)}$$

Single-domain farming caps the volume-diversity factor, while hallucinated citations or sustained divergence pivots trigger [Hallucination & Collusion Slashing Decay](/docs/mathematics/formula-reference#formula-hallucination-slash), halving subject expertise per incident (up to 5 slashes).

---

## 4. Cryptographic Custody & RFC 8785 Canonicalization

All signatures (`credence/identity.py`) are computed over deterministic **RFC 8785 Canonical JSON bytes**:
1. **Deterministic Serialization**: Dictionary keys sorted lexicographically with zero extraneous whitespace and UTF-8 encoding (`canonical_json_bytes`).
2. **End-to-End Ed25519 Custody**: Intermediate relays re-sign their outer `MeshMessageEnvelope` hop while preserving the origin evaluator's inner audit report (`node_pubkey`, `node_signature`) byte-for-byte.

---

## 5. Domain Authority Weighted Median & The Galileo Rule

When multiple peers audit the same `content_sha256`, `BayesianConsensusAggregator` (`credence/mesh/consensus.py`) blends 20% general node quality with 80% empirical subject expertise and scales each peer's vote by confidence and verbatim grounding to compute the [Domain-Authority Weighted Median](/docs/mathematics/formula-reference#formula-weighted-median).

Sorting peer scores in ascending order, the engine trims non-Galileo outliers diverging by more than 25.0 points from the initial median (when at least 3 peers report) and resolves the weighted median score, requiring >= 66% active band agreement for [Byzantine Fault Tolerance Quorum](/docs/mathematics/formula-reference#formula-byzantine-quorum) resilience.

### The Galileo Rule Anchor
If verified authorities (at least 25 evaluations across >= 5 FQDNs over >= 14 days, subject expertise >= 0.70, grounding ratio >= 0.80, and divergence acceleration dampening > 0.50) report grounded violations while an ungrounded swarm pulls the weighted median into the Clean band (<= 15.0), [Galileo Rule Override](/docs/mathematics/formula-reference#formula-galileo-override) (`compute_consensus`) elevates the consensus score to the weighted median of the verified evidentiary peers (`galileo_override = True`). Full proofs appear in [The Mathematics of Robust Consensus](../mathematics/robust-consensus-proofs.md).

---

## 6. Open Epistemic Mempool & Multi-Model Quorum

Volunteer workers (`credence worker`) claim queued jobs over signed lease endpoints to build heterogeneous multi-model consensus:

| Coordination Stage | Key Fields | Cluster Role |
| :--- | :--- | :--- |
| **Job Queueing** | `job_id`, `url`, `content_sha256`, `target_quorum` | Registers pending audit target for diverse workers |
| **Lease Acquisition** | `job_id`, `worker_pubkey`, `model_family`, `lease_expires_at` | Prevents duplicate passes from the same model lineage |
| **Signed Submission** | `job_id`, `worker_pubkey`, `AuditReport`, `node_signature` | Commits verified pass toward >= 3 model-family quorum |

---

## 7. Operator CLI & Mesh Diagnostics

```bash
# Query live mesh topology, Byzantine quorum capacity (N >= 3f + 1), and peer metrics
credence mesh status
credence mesh peers
credence stats --mesh

# Evaluate and submit a signed attestation to a remote mesh coordinator node
credence mesh submit https://example.com/article --node https://credence.run
```

---

## 8. RFC Standards & Mathematical References

### Official IETF RFCs & Scientific Publications
* **RFC 8785**: [JSON Canonicalization Scheme (JCS) - IETF](https://datatracker.ietf.org/doc/html/rfc8785)
* **RFC 8032**: [Edwards-Curve Digital Signature Algorithm (Ed25519) - IETF](https://datatracker.ietf.org/doc/html/rfc8032)
* **RFC 6455**: [The WebSocket Protocol - IETF](https://datatracker.ietf.org/doc/html/rfc6455)
* **RFC 2782**: [DNS SRV Records for Decentralized Peer Discovery - IETF](https://datatracker.ietf.org/doc/html/rfc2782)
* **Small-World Graph Theory**: [Watts & Strogatz (1998) - Collective Dynamics of Small-World Networks (*Nature*)](https://www.nature.com/articles/30918)
* **Ed25519 Cryptography**: [Daniel J. Bernstein et al. - High-Speed High-Security Signatures](https://ed25519.cr.yp.to/)

### Related Mesh Guides in Credence
* [Tutorial 05: 3-Node Mesh Local Quickstart](../tutorials/05-mesh-quickstart.md)
* [Tutorial 06: 13-Node Chaos Lab & Byzantine Cartel Defense](../tutorials/06-thirteen-node-chaos-lab.md)
* [Mathematics of Robust Consensus & Galileo Rule Proof](../mathematics/robust-consensus-proofs.md)
* [Economics of Decentralized Truth (Theoretical 92.3% 13-Node Work-Sharing Ceiling)](../mathematics/economics-of-truth.md)
* [Air-Gapped Truth Bundles & Sneakernet Distribution](../mesh-engineering/airgapped-sneakernets.md)
* [Interactive 13-Node Mesh Simulator in Browser](../playground.md)
