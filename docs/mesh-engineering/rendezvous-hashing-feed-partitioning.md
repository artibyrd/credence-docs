---
title: Zero-Coordination Swarm Partitioning with Rendezvous Hashing
description: How Credence P2P mesh clusters use Highest Random Weight (HRW) Rendezvous
  Hashing to partition syndicated feeds without central coordinators, targeting a theoretical 92.3%
  13-node compute-savings ceiling.
since_version: v1.14.1
verified_version: v2.34.1
last_verified: 2026-12-20
last_edited: 2026-12-20
---

# Zero-Coordination Swarm Partitioning with Rendezvous Hashing

In a decentralized peer-to-peer verification network, thousands of news outlets, RSS feeds, and municipal public notices must be continuously monitored and audited for epistemic integrity.

However, having every node redundantly audit every single article burns expensive LLM inference tokens. Conversely, having a centralized load balancer assign feeds introduces a single point of failure and censorship vulnerability.

Credence solves this dilemma by employing **Highest Random Weight (HRW) Rendezvous Hashing** (`compute_feed_affinity`). This allows arbitrary swarms of independent peer nodes to partition candidate feeds deterministically with **zero coordination, zero central state, and zero distributed locks**.

---

## 1. The Highest Random Weight (HRW) Hashing Algorithm

Given a syndicated feed URL $f$ and a set of active mesh peer Ed25519 public keys $P = \{N_1, N_2, \dots, N_k\}$, each node independently computes the normalized 32-bit SHA-256 prefix affinity weight $W(N_i, f) \in [0, 1]$:

$$W(N_i, f) = \frac{\text{uint32}\left(\text{SHA-256}(N_i \parallel \text{":"} \parallel f)_{[0:32]}\right)}{2^{32} - 1}$$

The node maximizing $W(N_i, f)$ is deterministically assigned primary auditing responsibility for feed $f$:

$$N^*(f) = \text{argmax}_{N_i \in P} W(N_i, f)$$

---

## 2. Mathematical Properties & Resilience

### 1. Zero Coordination Overhead
Because SHA-256 is deterministic, every node observing the same active peer set $P$ independently arrives at the identical primary auditor assignment for feed $f$ without central coordinators or distributed locks.

### 2. Minimal Disruption on Node Churn ($1/k$)
When a new node joins or an existing node leaves a cluster of size $k$, naive modulo hashing ($H(f) \pmod{k}$) remaps nearly $1 - \frac{1}{k}$ of feeds. Under HRW Rendezvous Hashing, only the optimal expected fraction $\frac{1}{k}$ of feeds is reassigned, preventing cluster-wide re-evaluation storms.

### 3. BitTorrent Work-Sharing Economics (Theoretical 92.3% 13-Node Ceiling)
In a 13-node cluster under single-primary partitioning:
- 1 primary node performs the initial LLM evaluation and signs the canonical RFC 8785 payload with its Ed25519 private key.
- 12 peer nodes receive the signed attestation via WebSocket gossip and adopt verified records from trusted peers ($Q_i \ge 0.85$) into SQLite via `check_mesh_effort_avoidance` (`credence/feeds/dedup.py`) in under $1\text{ms}$.
- **Compute Savings**: Theoretical $1 - \frac{1}{13} \approx 92.3\%$ upper-bound reduction in redundant origin evaluations ($12/13$ of peer lookups consume $0$ LLM tokens).

---

## 3. Python Implementation Reference

The rendezvous affinity function is implemented in `credence/feeds/worker.py`, paired with zero-token peer adoption in `credence/feeds/dedup.py`:

```python
import hashlib


def compute_feed_affinity(node_pubkey: str, feed_url: str) -> float:
    """Calculate Rendezvous Hash (HRW) affinity score between node pubkey and feed URL."""
    combined = f"{node_pubkey}:{feed_url}".encode("utf-8")
    digest = hashlib.sha256(combined).hexdigest()
    # Normalize top 32 bits to a deterministic float in [0.0, 1.0]
    return int(digest[:8], 16) / 0xFFFFFFFF
```

To determine whether the local node holds highest affinity for `feed_url` among active peer keys:

```python
def is_primary_auditor(local_pubkey: str, feed_url: str, peer_pubkeys: list[str]) -> bool:
    candidates = [local_pubkey, *peer_pubkeys]
    best_node = max(candidates, key=lambda pk: (compute_feed_affinity(pk, feed_url), pk))
    return best_node == local_pubkey
```

---

## 4. Sentinel Mode & Mesh Partitioning Isolation

When a node operator enables **Sentinel Mode** (`is_sentinel=True`) on a target news outlet (e.g., `inmaricopa.com`), how does this interact with mesh-wide HRW partitioning?

1. **Local Polling Acceleration**: Sentinel Mode alters the local node's polling cadence ($\Delta t = 300\text{s}$), ensuring the operator receives instant continuous coverage.
2. **Zero Swarm Coercion**: A node cannot force other peer nodes in the Watts-Strogatz lattice to adopt its custom Sentinel feeds. Other nodes continue to compute feed duties via their own deterministic HRW affinity scores.
3. **P2P Gossip Diffusion**: When a node audits a new article discovered from its Sentinel feed, it signs the canonical receipt with its Ed25519 key and gossips it across the mesh. Peer nodes receive the signed attestation and adopt it into SQLite at **0 LLM tokens ($0.00 cost)** via mesh effort avoidance (`check_mesh_effort_avoidance`).
4. **Anti-Starvation Soil Floor ($C_{\text{organic}} \ge 50\%$)**: In every local ingestion cycle, at least 50% of the audit capacity is strictly reserved for organic root citations and standard mesh feeds, ensuring Sentinel sources cannot starve general network discovery.

---

## 5. Invariants & Security Boundaries

- **Atomic Inoculation (The Invariant Bible)**: Feed sifting and seed insertion must execute within atomic commit/rollback sub-transactions to prevent half-ingested feed state during network splits.
- **Attestation Anti-Tampering (The Invariant Bible)**: Modifying any field in an adopted attestation (`suspicion_score`, `violations`, `content_sha256`) immediately breaks Ed25519 signature verification and triggers a 50% reputation slash against the relaying peer.
- **Guaranteed Organic Soil Floor (The Invariant Bible)**: Sentinel mode execution must never consume $>50\%$ of an ingestion burst, preserving at least 50% capacity for organic root expansion.
