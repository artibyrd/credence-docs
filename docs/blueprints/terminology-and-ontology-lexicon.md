---
title: "Credence Ecosystem Terminology & Ontology Lexicon"
description: "Canonical living dictionary of terminology, mathematical definitions, architectural metaphors, and ontology governance across Credence v2.0.0, organized across 5 cohesive thematic families and proportional complexity tiers."
since_version: v2.0.0
verified_version: v2.34.3
last_verified: 2026-12-21
last_edited: 2026-12-21
---

# Credence Ecosystem Terminology & Ontology Lexicon

*A unified, human-digestible semantic blueprint and architectural dictionary governing the Credence network.*

---

## 1. Executive Semantic Architecture

In an epistemic verification network where mathematical rigor determines whether an allegation is verified fact or deceptive astroturfing, **language is architecture**. Conceptual ambiguity leads to software defects, prompt dilution in AI agents, and cognitive friction for node operators.

In **Credence v2.0.0**, all system concepts adhere to two strict semantic laws:

1. **The Proportional Naming Law**:
   - **🟢 Basic Concepts (Level 1)**: Simple, everyday plain language (*Risk Score*, *Trust Bands*, *Exact Quote Check*, *1,000-Line Module Rail*, *Humor Shield*).
   - **🟡 Advanced Concepts (Level 2)**: Crisp, functional engineering names (*Verbatim Grounding*, *Feed Sifter*, *Token Governor*, *Curiosity Loop*, *Domain Credence Index*).
   - **🔴 Expert Concepts (Level 3)**: Formal mathematical formulations (*The Galileo Theorem*, *Expertise-Weighted Medians*, *Advertorial Separation Index*, *[Byzantine 3f + 1 Quorum](/docs/mathematics/formula-reference#formula-byzantine-quorum)*).
2. **The 5 Cohesive Thematic Families**:
   All 36 Credence-invented concepts are organized into **5 unified metaphors** to provide an intuitive, memorable mental model across the ecosystem.

---

## 2. Complexity & Origin Distribution

Across the **52 terms** governing Credence (16 Industry Standards + 36 Credence Inventions), the vocabulary forms an intentional **cognitive pyramid**:

| Complexity Level | Count (Share) | Target Audience | Primary Focus |
| :--- | :---: | :--- | :--- |
| **🟢 Basic (Level 1)** | 16 (30.8%) | Readers, news consumers, first-time devs | Clear verdicts, basic rules, intuitive UI metrics |
| **🟡 Advanced (Level 2)** | 21 (40.4%) | Node operators, agent engineers, architects | Workflows, protocol loops, telemetry, cost governance |
| **🔴 Expert (Level 3)** | 15 (28.8%) | Cryptographers, consensus researchers, auditors | Proofs, Byzantine consensus, byte encodings |
| **Total** | **52 (100.0%)** | **Complete Network Ecosystem** | **Full Semantic Alignment** |

---

## 3. The 5 Cohesive Thematic Families

### 🌿 Theme 1: Botanical Network & Lifecycle
*Core Metaphor: Decentralized nodes germinate from cryptographic seeds, sprout into sifters, and establish deep root anchors across the mesh.*

| 🟢 Plain / Level 1 | 🟡 Engineering / Level 2 | 🔴 Formal / Level 3 | Subsystem |
| :--- | :--- | :--- | :--- |
| **Genesis Seeds**: Trust Seeds | Bootstrap Seeds | Pinned Ed25519 Anchor State | `credence.mesh.discovery` |
| **Node Setup**: Quickstart Setup | Node Germination (`credence germinate`) | Identity & Genesis Handshake | `credence.germinate` |
| **Sprout Node**: New Node | Sprout Tier Node | Initial Leaf Node ([Q_i < 0.50](/docs/mathematics/formula-reference#formula-node-quality)) | `credence.models.EpistemicTier` |
| **Expanding Roots**: Trusted Relays | Expanding Roots Protocol | Dynamic Anchor Promotion Protocol | `credence.feeds.roots` |
| **Database Care**: Stale Data Cleanup | Database WAL Pruning | 30-Day Retention Vacuuming | `credence.db` |

---

### 🔭 Theme 2: Optical & Forensic Grounding
*Core Metaphor: Truth is brought into sharp focus through exact optical grounding, forensic inspection, and empirical specialist observation.*

| 🟢 Plain / Level 1 | 🟡 Engineering / Level 2 | 🔴 Formal / Level 3 | Subsystem |
| :--- | :--- | :--- | :--- |
| **Citation Matching**: Exact Quote Check | Verbatim Grounding | [Verbatim Grounding Ratio (G = 1.00)](/docs/mathematics/formula-reference#formula-grounding-ratio) | `credence.pipeline.scoring` |
| **Hallucination Penalty**: 50% Truth Slash | Anti-Hallucination Slashing | 50% Validator Slashing Protocol | `credence.mesh.merit` |
| **Asymmetric Truth**: Specialist Overrides Crowd | The Galileo Rule | Asymmetric Consensus Theorem | `credence.mesh.consensus` |
| **Publisher Trust**: Publisher Trust Score | Domain Credence Index (DCI) | Longitudinal Trust ([DCI in 0–100](/docs/mathematics/formula-reference#formula-dci)) | `credence.subjects.analytics` |
| **Article Risk**: Risk Score | Suspicion Score (S) | [Calibrated Risk (0–100)](/docs/mathematics/formula-reference#formula-calibrated-suspicion) | `credence.pipeline.scoring` |
| **Quality Ratings**: Quality Badges | Classification Bands & DCI Tiers | 4 article bands + SATIRE_PARODY; 5 DCI tiers | `credence.subjects.models` |
| **Sponsor Infiltration**: Sponsored Index | Advertorial Separation Index (ASI) | [Commercial Sponsoring Ratio (ASI)](/docs/mathematics/formula-reference#formula-asi) | `credence.subjects.models` |
| **Forensic Sourcing**: Sourcing Breakdown | Forensic Sourcing Suite | Quad-Factor (B_r, S_r, ASI, C_r) | `credence.subjects.models` |
| **Consensus Voting**: Quality-Weighted Vote | [Weighted Consensus Medians](/docs/mathematics/formula-reference#formula-weighted-median) | 0.20 Q_i + 0.80 E_i | `credence.mesh.consensus` |
| **Merit Over Titles**: Merit Over Titles | The Anti-Diploma Invariant | Multi-Domain Entropy Requirement | `credence.mesh.merit` |

*Article bands:* CLEAN, LOW_SUSPICION, SUSPICIOUS, DECEPTIVE, plus SATIRE_PARODY (score 0.0). *Publisher DCI tiers:* Tier A–Tier E.

---

### 🌤️ Theme 3: Meteorological Epistemics & Information Dynamics
*Core Metaphor: The web experiences atmospheric weather—clearing skies of truth, storms of viral deception, and gradual climate drift.*

| 🟢 Plain / Level 1 | 🟡 Engineering / Level 2 | 🔴 Formal / Level 3 | Subsystem |
| :--- | :--- | :--- | :--- |
| **Macro Telemetry**: Truth Forecast | Epistemic Weather | Category Atmospheric Health Index | `credence.subjects.weather` |
| **Trust Decay**: Trust Degradation | Epistemic Drift | Longitudinal Sourcing Concept Drift | `credence.subjects.analytics` |
| **Spam Defense**: Spam & PR Filter | Astroturf Entropy Defense | [Penalized MATTR](/docs/mathematics/formula-reference#formula-penalized-entropy) (< 0.30) | `credence.pipeline.entropy` |
| **Promo Hijacking**: Commercial Hijacking | "The Pizza Hut Problem" | Syndicated Promo Concentration Anomaly | `credence.feeds.boredom` |
| **Newsroom Partition**: News vs Viral Split | Newsroom Partition Principle | "BuzzFeed News Doctrine" Recovery | `credence.feeds.reputation` |
| **Humor Protection**: Satire Shield | Humor Shield & Malice Override | Satire Exception Engine (SPJ-1.6) | `credence.pipeline.scoring` |

*Penalized MATTR note:* See [Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy) and [Scaled MATTR](/docs/mathematics/formula-reference#formula-mattr) (window 50, quarantine below 0.30, neutral 0.5 fallback below 20 tokens).

---

### 🏛️ Theme 4: Sovereign Governance & Architectural Laws
*Core Metaphor: A living constitution strictly binding human developers and AI pair programmers to verifiable architectural constraints.*

| 🟢 Plain / Level 1 | 🟡 Engineering / Level 2 | 🔴 Formal / Level 3 | Subsystem |
| :--- | :--- | :--- | :--- |
| **Living Canon**: Core System Rules | The Invariant Bible | Living Canon of System Invariants | `docs/invariants.md` |
| **File Size Limit**: 1,000-Line Rail | 1,000-LOC Hard Rail (~500 soft) | Strict DAG Module Boundary Invariant | `tests.governance` |
| **Math Naming**: Math Function Naming | `compute_*` Naming Standard | Deterministic Computation Naming | `tests.governance` |
| **Human Eye Review**: Human Eyes First | Mk1 Eyeball Invariant | Mandatory Human-in-the-Loop Gate | `AGENTS.md` |
| **Delivery Cycle**: 5-Step Kaizen Cycle | 4-Phase Learning Lifecycle | Continuous Improvement Protocol | `AGENTS.md` |
| **Interface Symmetry**: Universal Parity | Universal 4-Way Parity | Multi-Interface Parity Invariant | `AGENTS.md` |
| **Vanilla Web**: Zero Build Tools | Zero-npm Web Invariant | Pure ES Modules & CSS Architecture | `tests.governance` |
| **Honest Telemetry**: Real-World Metrics | Telemetry-Simulation Boundary | Empirical Observability Invariant | `AGENTS.md` |
| **Script Readability**: Readable Scripts | Clean Scratch Script Invariant | Approval Transparency Gate | `AGENTS.md` |

---

### ⚡ Theme 5: Self-Regulating Engine & FinOps
*Core Metaphor: A physical engine equipped with autonomous flywheels, curiosity loops, governors, and high-voltage circuit breakers.*

| 🟢 Plain / Level 1 | 🟡 Engineering / Level 2 | 🔴 Formal / Level 3 | Subsystem |
| :--- | :--- | :--- | :--- |
| **Automated Ingestion**: Feed Filter | Zero-Trust Feed Sifter | Autonomous RSS/Atom Daemon | `credence.feeds.sifter` |
| **Idle Exploration**: Curiosity Loop | Autonomous Curiosity Loop | Adversarial Boredom Engine | `credence.feeds.boredom` |
| **Idle Capacity**: Spare Audit Capacity | Curiosity Headroom | Capacity Utilization (Q_boredom) | `credence.feeds.boredom` |
| **Spend Protection**: Spend Protection | Token Safety Governor | 30% [Token Headroom](/docs/mathematics/formula-reference#formula-token-headroom) Circuit Breaker | `credence.pipeline.governor` |
| **Reasoning Optimum**: Thinking Sweet Spot | Thinking-Level Calibration | Gemini 3.8/4 `thinkingLevel` Pareto | `credence.pipeline` |
| **P2P Work Sharing**: Shared Fact-Checks | BitTorrent Attestation Relay | [13-node ceiling](/docs/mathematics/formula-reference#formula-bittorrent-savings) (92.3%, 1 - 1/13) | `credence.mesh.relay` |
| **Swarm Activation**: Live Swarm | Swarm Quorum Transition | [Byzantine Quorum](/docs/mathematics/formula-reference#formula-byzantine-quorum) (N >= 4) | `credence.mesh.topology` |
| **3-Plane Cloud**: 3-Plane System | 3-Plane Sovereign Architecture | Edge / Compute / Infra Planes | `credence.server` |
| **Fast Cold Start**: Fast Serverless Boot | Scale-to-Zero Optimization | 5-Pillar Cold Start Engine | `credence.server` |

---

## 4. Complete Industry Standards Reference (16 Adopted Standards)

| Official Standard | Primary Authority | Formal Specification | Role in Credence |
| :--- | :--- | :--- | :--- |
| **Shannon Topic Entropy (H)** | Academic Information Theory | Claude Shannon (1948) | Foundations of lexical diversity and astroturfing detection. |
| **Watts-Strogatz Small-World Lattice**| Academic Graph Theory | Watts & Strogatz (1998) | Governs P2P gossip clustering and short network diameter. |
| **Byzantine Fault Tolerance (3f+1)** | Academic Distributed Systems | Lamport, Shostak, Pease (1982) | Mathematical basis of decentralized quorum safety. |
| **Rendezvous Hashing (HRW)** | ACM / IEEE Standard | Thaler & Ravishankar (1998) | Consistent feed partitioning without central master nodes. |
| **SimHash-64 & Hamming Distance** | ACM STOC Standard | Moses Charikar (2002) | Locality-sensitive fingerprinting for near-duplicate mirror detection. |
| **JSON Canonicalization Scheme (JCS)** | IETF Standards Track | RFC 8785 | Deterministic byte serialization for cross-platform signatures. |
| **Ed25519 Cryptography** | IETF Standards Track | RFC 8032 | High-speed public-key node identity and attestation custody. |
| **DNS SRV Peer Discovery** | IETF Standards Track | RFC 2782 | Decentralized relay autodiscovery via standard DNS records. |
| **Model Context Protocol (MCP)** | Open Standard (Anthropic) | MCP Specification | Open tool-calling standard (HTTP/SSE or stdio); FastMCP 2.0 is internal. |
| **Poe's Law** | Internet Cultural Canon | Nathan Poe (2005) | Sociological baseline for satire vs. disinformation ambiguity. |
| **SPJ Code of Ethics** | Society of Professional Journalists| SPJ Ethics Standards | Foundational taxonomy catalog for journalistic truth rules. |
| **ClaimReview Markup** | W3C / Schema.org | ClaimReview Fact Check Standard| Machine-readable structured fact-checking output schema. |
| **Workload Identity Federation (WIF)** | Google Cloud / OIDC | Keyless Cloud Security Standard | Automated least-privilege CI/CD without static secrets. |
| **Web Cryptography API (SubtleCrypto)**| W3C Recommendation | WebCrypto API Standard | Zero-npm in-browser attestation verification. |
| **SQLite Write-Ahead Logging (WAL)** | SQLite Consortium | SQLite WAL Concurrency Mode | In-memory and disk asynchronous non-blocking storage engine. |
| **"Pink Slime" News Typology** | Investigative Journalism | Tow Center / CJR Standard | Taxonomic classification of automated partisan pseudo-local sites. |

---

## 5. Key Semantic Polish Codified for v2.0.0

1. **Replaced Ambiguous "DEI" with "Domain Credence Index (DCI)"**:
   - Eliminates confusion with corporate Diversity, Equity & Inclusion acronyms while strengthening the core Credence brand.
2. **Replaced SEO-Confusing "Domain Authority" with "Expertise-Weighted Consensus"**:
   - Eliminates ambiguity with commercial Moz/Ahrefs SEO metrics in favor of pure node-level [subject expertise](/docs/mathematics/formula-reference#formula-empirical-bayes-expertise).
3. **Harmonized Coined Jargon with Clear Plain-Language Aliases**:
   - *Adversarial Boredom* → Accessible alias: **Autonomous Curiosity Loop**.
   - *Poe's Law Satire Cloak* → Accessible alias: **Humor Shield & Malice Override**.
   - *The BuzzFeed News Doctrine* → Subtitle: **The Newsroom Partition Principle**.
   - *Epistemic Verbatim Grounding* → Accessible alias: **Exact Quote Grounding**.

---

## 6. New Terms Coined in v2.1.0 (10 Terms)

| 🟢 Level 1 (Plain) | 🟡 Level 2 (Engineering) | 🔴 Level 3 (Formal) | Family & Subsystem |
| :--- | :--- | :--- | :--- |
| **The Information Pyramid**: 3-Tier Pyramid | Progressive Epistemic Hierarchy | Cognitive Load Inverse Density | 🏛️ `credence.web`, `credence.cli` |
| **Epistemic Lensing**: Zoom & Enhance | Epistemic Lensing Engine | Tri-Focal Resolution Function | 🔭 `credence.web.lensing`, `credence.tui` |
| **DOM Extraction Scrubber**: Badge Filter | `[data-credence-ignore]` Scrubber | Invariant Ingestion Sanitizer | ⚡ `credence.ingestion.extractor` |
| **Score Trajectory**: Score Timeline | Temporal Score Trajectory (ΔS_t) | Epistemic Velocity Vector | 🔭 `credence.storage.revisions` |
| **Content Evolution Forensics**: Edit Detector | Content Evolution Engine | Differential SimHash Classifier | 🌤️ `credence.pipeline.evaluator` |
| **Dogfood Attestation**: Docs Self-Audit | Self-Audited Provenance (`audit-docs`) | Reflexive Attestation Invariant | 🏛️ `credence.cli.commands.docs_audit` |
| **Differential Dogfooding**: Smart Re-check | Differential CI Dogfood Engine | Git Delta Attestation Loop | ⚡ `.github/workflows` |
| **Order-of-Operations Invariant**: Cart Before Horse | Dependency Order Law | Directed Acyclic Dependency Law | 🏛️ `AGENTS.md`, `tests.governance` |
| **Live DOM Hash**: Real-Time Badge Check | Client-Side DOM Attestation | WebCrypto Live NFKC Hash Gate | 🔭 `credence.web.assets` |
| **Badge Abuse Defense**: Anti-Tamper | Adversarial Badge Defense | Origin & Live Hash Binding | 🔭 `credence.web.assets` |

---

## 7. New Terms Coined in v2.2.0: Operator Security & SPA Workstation Architecture (4 Terms)

| 🟢 Level 1 (Plain) | 🟡 Level 2 (Engineering) | 🔴 Level 3 (Formal) | Family & Subsystem |
| :--- | :--- | :--- | :--- |
| **Public vs Admin**: Zero Login Wall | Public Read Transparency | Dual-Plane Authorization Membrane | 🏛️ `credence.server.middleware.security` |
| **Admin Command Deck**: Operator Cockpit | Web Deck (`credence.nexus#admin`) | Gated Operational Cockpit | ⚡ `credence.nexus`, `credence.server` |
| **Pluggable Auth**: Keys & OAuth Login | 3-Mode Operator Auth | Cryptographic Identity & OIDC | 🏛️ `credence.server.api.system` |
| **Zero-Build SPA**: Browser Workstation | Zero-Build SPA Architecture | Vanilla ES Module State Engine | 🔭 `credence.web.assets` |

---

## 8. Modern Domain Terms (`v2.22–v2.27`: Mempool, Workers, MCP, Cost Profiles & Replay)

| 🟢 Level 1 (Plain) | 🟡 Level 2 (Engineering) | 🔴 Level 3 (Formal) | Family & Subsystem |
| :--- | :--- | :--- | :--- |
| **Epistemic Mempool**: Shared Audit Queue | Mempool (25s timeout + fallback) | Async Pull Verification Queue | ⚡ `credence.server.api.queue` |
| **Mempool Job**: Unpaid Audit Job | `AuditJob` verification lease | Merit-only lease ($0.00 payout) | ⚡ `credence.server.api.queue` |
| **Volunteer Worker**: Helper Daemon | Stateless `credence worker` | Pull-based compute contributor | 🌿 `credence.worker.daemon` |
| **Worker Verdict vs Receipt**: Vote vs Proof | Staged pass vs signed receipt | Pre-quorum vote vs Ed25519 JCS | 🔭 `server.api.queue_persistence` |
| **Worker Quality**: Accuracy (0–10) | [Worker Quality Score](/docs/mathematics/formula-reference#formula-worker-quality) (0–1) | Consensus-aligned worker weight | 🔭 `credence.worker`, `api.workers` |
| **Model Diversity**: Independent Families | Cross-Family Model Diversity | `resolve_model_family` quorum | 🔭 `credence.mesh.consensus` |
| **Epistemic Brake**: Pause & Check Rule | Pre-citation rule (`AGENTS.md`) | Gate at S > 40 (vs manual MCP) | 🏛️ `agentic-epistemic-brake.md` |
| **MCP Modes**: Cloud vs Local Mode | Remote `/mcp` vs `serve --mcp` | Shared cache vs local stdio | ⚡ `credence.server.mcp` |
| **Confidence Score**: Certainty (0.0–1.0) | `confidence_score` metric | Calibration bound (<= 0.25 heur.) | 🔭 `credence.pipeline.scoring` |
| **Cost Profiles**: Spend Presets | `OFFLINE` to `ULTRA` presets | Daily governor token policy | ⚡ `config.py`, `governor.py` |
| **MATTR Entropy**: Topic Variety Score | Moving-Average TTR entropy | Window W=50, threshold 0.30 | 🌤️ `credence.pipeline.entropy` |
| **Audit Replay**: Historical Re-Audit | `credence replay` harness | Snapshot regression & Spearman | 🔭 `credence.pipeline.replay` |
| **Skill Overlays**: Project Skill Rules | `.agents/overrides/<skill>.md` | 3-section repo delta layer | 🏛️ `credence-agent/overrides/` |

*Cost profile note:* `FREE` targets Gemini free-tier quota (250k tok/day) and is not a paid-key shutoff; `OFFLINE` uses $0.00 heuristics on CLI/MCP/Node (not enforced by `credence worker`). *MATTR note:* scaled by 1.1 capped at 1.0 (`1.0` for N < 20, scaled global TTR for 20 <= N < 50).

---

## 9. Canonical `_Avoid_` & False-Friend Disambiguation

To prevent external-metaphor collisions and cognitive friction for `junior-engineer` and `vibe-coder` readers, use the canonical terms below and avoid the listed synonyms in Level 1/2 user-facing documentation:

| Canonical Term | Crisp Domain Meaning | `_Avoid_` Synonym | Why It Misleads Readers |
| :--- | :--- | :--- | :--- |
| **Mempool Audit Job** | Uncached URL queued for unpaid volunteer verification (merit badges only). | Unqualified **"bounty"** | Implies cash payouts to workers or per-audit consumer fees. |
| **Epistemic Brake** | Automatic pre-citation agent rule pausing before citing links with S > 40. | Raw manual MCP tools as "Brake" | Expects auto-checking without adding an instruction rule. |
| **Worker Verdict vs. Receipt** | Staged single-worker pass vs. Ed25519 + RFC 8785 quorum-finalized receipt. | Mixing receipt/verdict/report | Blurs staged votes with archived `credence.report` records. |
| **MCP** | Open tool-calling standard for Antigravity, Claude, Cursor, and Cline. | **`FastMCP 2.0`** in onboarding | Users think they must install a FastMCP plugin. |
| **Suspicion vs. Confidence** | Suspicion (0 clean → 100 deceptive) vs. certainty (<= 0.25 heuristic). | **"Credibility score"** | Inverted polarity vs. Suspicion Score; conflates certainty. |
| **Heuristics / Ollama / `FREE`** | Pattern rules ($0), local open weights, or Gemini free-tier quota. | "Offline AI"; "$0 guaranteed `FREE`" | Misleads on detection depth and paid-key billing safety. |
