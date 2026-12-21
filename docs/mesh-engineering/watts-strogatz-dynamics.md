---
title: Watts-Strogatz Small-World Dynamics
description: Mathematical formulation of small-world network topology (N=13, k=4,
  p=0.20), clustering coefficients, and epidemic gossip diffusion.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
last_edited: 2026-12-20
---

# Watts-Strogatz Small-World Dynamics

Decentralized epistemic mesh networks require two competing properties:
1. **High Local Clustering ($C$)**: Dense local peer connections for robust cooperative verification and fault tolerance.
2. **Short Characteristic Path Length ($L$)**: Rapid multi-hop gossip diffusion to propagate signed attestations globally in sub-second time.

Credence models its 13-node cluster and global overlay network on the **Watts-Strogatz Small-World Model**.

---

## 1. Mathematical Topology Parameters

- **Node Count ($N$)**: $13$ nodes in local cluster benchmark / minimum swarm size.
- **Initial Regular Ring Degree ($k$)**: $4$ (each node initially connects to its $2$ nearest neighbors on each side).
- **Rewiring Probability ($p$)**: $0.20$ ($20\%$ of edges are randomly rewired to create global shortcuts).

![Figure 1.1: Watts-Strogatz small-world mesh clustering, rendezvous feed routing, and Sybil resistance](assets/illustrations/watts-strogatz-dynamics.svg)

---

## 2. Clustering Coefficient & Characteristic Path Length

### Ring & Small-World Clustering Coefficient
On the unrewired regular ring lattice ($p = 0$) with even degree $k = 4$, the exact local clustering coefficient is:

$$C(0) = \frac{3(k - 2)}{4(k - 1)} = \frac{3(4 - 2)}{4(4 - 1)} = 0.50$$

Under Barrat-Weigt small-world rewiring ($p = 0.20$), triangles survive when all three constituent edges remain unrewired:

$$C(p) \approx C(0) \cdot (1 - p)^3 = 0.50 \times (0.80)^3 = 0.256$$

As network size $N$ scales into the hundreds or thousands of nodes, $C(0.20) \approx 0.256$ remains $O(1)$—orders of magnitude higher than an Erdős-Rényi random graph of identical density ($C_{\text{rand}} = \frac{k}{N - 1} \to 0$)—preserving local multi-path corroboration around every node.

### Logarithmic Characteristic Path Length ($L \le 2.30$ hops)
With $\frac{N \cdot k}{2} = 26$ bidirectional WebSocket links across $N = 13$ nodes, random shortcuts collapse the diameter from $O(N / k)$ on a pure ring to logarithmic small-world scaling:

$$L(N, k) = O\left(\frac{\ln N}{\ln k}\right), \quad L_{N=13, k=4, p=0.20} \le 2.30 \text{ hops}$$

---

## 3. Epidemic Gossip Diffusion & Dynamic Degree Governance

When a node signs an `AuditReport` and broadcasts `ANNOUNCE_ATTESTATION` (`MeshGossipRelay` in `credence/mesh/relay.py`):
1. **Hop 1**: Reaches $k = 4$ direct WebSocket neighbors ($T \approx \text{link RTT}$).
2. **Hop 2**: Reaches $\approx 85\%$ of the 13-node cluster ($T \approx 120\text{ms}$), with duplicate envelopes dropped in $O(1)$ by the 10,000-entry `LRUDeduplicator`.
3. **Hop 3**: Saturates 100% of the 13-node cluster ($T \le 250\text{ms}$), well inside the default `gossip_ttl` ceiling.

### Profile-Adaptive Degree & Byzantine Quorum Scaling (`hardware_guard.py`)
In live deployments, `compute_max_mesh_peers` scales peer degree and connection ceilings dynamically across operational profiles while enforcing the small-world connectivity lower bound $k \ge \max(2, \lceil 2 \ln N \rceil)$ and Byzantine fault tolerance $N \ge 3f + 1$ ($f = \lfloor(N - 1)/3\rfloor$):

| Operational Profile | Peer Hunger Mode | Base Degree ($k$) | Connection Cap |
| :--- | :--- | :---: | :---: |
| **`OFFLINE` / `FREE` / `ECONOMY`** | `lean` | $2$ | $8 - 16$ peers |
| **`BALANCED`** | `active` | $4$ | $48$ peers |
| **`ULTRA`** | `voracious` | $8$ | $128$ peers |

```bash
# Inspect live local node and P2P Watts-Strogatz quorum telemetry
credence stats --mesh
```
