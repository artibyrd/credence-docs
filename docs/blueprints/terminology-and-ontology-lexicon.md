---
title: "Credence Ecosystem Terminology & Ontology Lexicon"
description: "Canonical living dictionary of terminology, mathematical definitions, architectural metaphors, and ontology governance across Credence v2.0.0, organized across 5 cohesive thematic families and proportional complexity tiers."
since_version: v2.0.0
verified_version: v2.33.1
last_verified: 2026-12-20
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
   - **🔴 Expert Concepts (Level 3)**: Formal mathematical formulations (*The Galileo Theorem*, *Expertise-Weighted Medians*, *Advertorial Separation Index*, *Byzantine $3f+1$ Quorum*).
2. **The 5 Cohesive Thematic Families**:
   All 36 Credence-invented concepts are organized into **5 unified metaphors** to provide an intuitive, memorable mental model across the ecosystem.

---

## 2. Complexity & Origin Distribution

Across the **52 terms** governing Credence (16 Industry Standards + 36 Credence Inventions), the vocabulary forms an intentional **cognitive pyramid**:

| Complexity Level | Count | Share | Target Audience | Primary Focus |
| :--- | :---: | :---: | :--- | :--- |
| **🟢 Basic (Level 1)** | 16 | 30.8% | Readers, news consumers, first-time devs | Clear verdicts, basic rules, intuitive UI metrics |
| **🟡 Advanced (Level 2)** | 21 | 40.4% | Node operators, agent engineers, architects | Workflows, protocol loops, telemetry, cost governance |
| **🔴 Expert (Level 3)** | 15 | 28.8% | Cryptographers, consensus researchers, auditors | Mathematical proofs, Byzantine consensus, byte encodings |
| **Total** | **52** | **100.0%** | **Complete Network Ecosystem** | **Full Semantic Alignment** |

---

## 3. The 5 Cohesive Thematic Families

### 🌿 Theme 1: Botanical Network & Lifecycle
*Core Metaphor: Decentralized nodes germinate from cryptographic seeds, sprout into sifters, and establish deep root anchors across the mesh.*

| Concept | 🟢 Plain / Friendly Name | 🟡 Protocol / Engineering Name | 🔴 Mathematical / Formal Name | Implementation Subsystem |
| :--- | :--- | :--- | :--- | :--- |
| **Genesis Seeds** | Trust Seeds | Bootstrap Seeds | Pinned Ed25519 Anchor State | `credence.mesh.discovery` |
| **Node Setup** | Quickstart Setup | Node Germination (`credence germinate`) | Identity & Genesis Handshake | `credence.germinate` |
| **Sprout Node** | New Node | Sprout Tier Node | Initial Leaf Node ($Q_i < 0.50$) | `credence.models.EpistemicTier` |
| **Expanding Roots** | Trusted Relays | Expanding Roots Protocol | Dynamic Anchor Promotion Protocol | `credence.feeds.roots` |
| **Database Care** | Stale Data Cleanup | Database WAL Pruning | 30-Day Retention Vacuuming | `credence.db` |

---

### 🔭 Theme 2: Optical & Forensic Grounding
*Core Metaphor: Truth is brought into sharp focus through exact optical grounding, forensic inspection, and empirical specialist observation.*

| Concept | 🟢 Plain / Friendly Name | 🟡 Protocol / Engineering Name | 🔴 Mathematical / Formal Name | Implementation Subsystem |
| :--- | :--- | :--- | :--- | :--- |
| **Citation Matching** | Exact Quote Check | Verbatim Grounding | Canonical Grounding Ratio ($G = 1.00$) | `credence.pipeline.scoring` |
| **Hallucination Penalty**| 50% Truth Slash | Anti-Hallucination Slashing | 50% Validator Slashing Protocol | `credence.mesh.merit` |
| **Asymmetric Truth** | Specialist Overrides Crowd | The Galileo Rule | Asymmetric Consensus Theorem | `credence.mesh.consensus` |
| **Publisher Trust** | Publisher Trust Score | Domain Credence Index (DCI) | Longitudinal Trust Rating ($DCI \in [0, 100]$) | `credence.subjects.analytics` |
| **Article Risk** | Risk Score | Suspicion Score ($S$) | Calibrated Suspicion Function ($S \in [0, 100]$) | `credence.pipeline.scoring` |
| **Quality Ratings** | Quality Badges | Classification Bands & DCI Tiers | 4 Monotonic Article Bands (`CLEAN`, `LOW_SUSPICION`, `SUSPICIOUS`, `DECEPTIVE`) + `SATIRE_PARODY` (`0.0`); 5-Tier Publisher DCI (`Tier A`–`Tier E`) | `credence.subjects.models` |
| **Sponsor Infiltration**| Sponsored Content Index | Advertorial Separation Index (ASI) | Forensic Commercial Sponsoring Ratio ($ASI$) | `credence.subjects.models` |
| **Forensic Sourcing** | Sourcing Breakdown | Forensic Sourcing Suite | Quad-Factor Sourcing Metrics ($B_r, S_r, ASI, C_r$) | `credence.subjects.models` |
| **Consensus Voting** | Quality-Weighted Vote | Weighted Consensus Medians | Expertise-Weighted Medians ($W_i = 0.2 Q_i + 0.8 E_i$) | `credence.mesh.consensus` |
| **Merit Over Titles** | Merit Over Titles | The Anti-Diploma Invariant | Multi-Domain Empirical Entropy Requirement | `credence.mesh.merit` |

---

### 🌤️ Theme 3: Meteorological Epistemics & Information Dynamics
*Core Metaphor: The web experiences atmospheric weather—clearing skies of truth, storms of viral deception, and gradual climate drift.*

| Concept | 🟢 Plain / Friendly Name | 🟡 Protocol / Engineering Name | 🔴 Mathematical / Formal Name | Implementation Subsystem |
| :--- | :--- | :--- | :--- | :--- |
| **Macro Telemetry** | Truth Forecast | Epistemic Weather | Category Atmospheric Health Index | `credence.subjects.weather` |
| **Trust Decay** | Trust Degradation | Epistemic Drift | Longitudinal Sourcing Concept Drift | `credence.subjects.analytics` |
| **Spam Defense** | Spam & PR Filter | Astroturf Entropy Defense | Penalized MATTR Topic Entropy ($H_{\text{penalized}} = H_{\text{norm}}(1 - C_{\text{top3}}) \min(1.0, \text{MATTR}_{W=50} \times 1.1)$, quarantine `< 0.30`, `< 20` token fallback `0.5`) | `credence.pipeline.entropy` |
| **Promo Hijacking** | Commercial Hijacking | "The Pizza Hut Problem" | Syndicated Promo Concentration Anomaly | `credence.feeds.boredom` |
| **Newsroom Partition** | News vs Viral Split | The Newsroom Partition Principle| "BuzzFeed News Doctrine" Recovery Function | `credence.feeds.reputation` |
| **Humor Protection** | Satire Shield | Humor Shield & Malice Override | Algorithmic Satire Exception Engine (`SPJ-1.6`) | `credence.pipeline.scoring` |

---

### 🏛️ Theme 4: Sovereign Governance & Architectural Laws
*Core Metaphor: A living constitution strictly binding human developers and AI pair programmers to verifiable architectural constraints.*

| Concept | 🟢 Plain / Friendly Name | 🟡 Protocol / Engineering Name | 🔴 Mathematical / Formal Name | Implementation Subsystem |
| :--- | :--- | :--- | :--- | :--- |
| **Living Canon** | Core System Rules | The Invariant Bible | Living Canon of System Invariants | `docs/invariants.md` |
| **File Size Limit** | 1,000-Line Module Rail | 1,000-LOC Hard Rail (`~500 LOC` Soft Trigger) | Strict DAG Module Boundary Invariant | `tests.governance` |
| **Math Naming** | Math Function Naming | `compute_*` Naming Standard | Deterministic Computation Naming Standard | `tests.governance` |
| **Human Eye Review** | Human Eyes First | Mk1 Eyeball Invariant | Mandatory Human-in-the-Loop Gate | `AGENTS.md` |
| **Delivery Cycle** | 5-Step Kaizen Cycle | 4-Phase Learning Lifecycle | Continuous Improvement Protocol | `AGENTS.md` |
| **Interface Symmetry** | Universal Parity | Universal 4-Way Parity | Multi-Interface Parity Invariant | `AGENTS.md` |
| **Vanilla Web** | Zero Build Tools | Zero-npm Web Invariant | Pure ES Modules & CSS Web Architecture | `tests.governance` |
| **Honest Telemetry** | Real-World Telemetry | Telemetry-Simulation Boundary | Empirical Observability Invariant | `AGENTS.md` |
| **Script Readability** | Readable Scripts | Clean Scratch Script Invariant | Standalone Approval Transparency Gate | `AGENTS.md` |

---

### ⚡ Theme 5: Self-Regulating Engine & FinOps
*Core Metaphor: A physical engine equipped with autonomous flywheels, curiosity loops, governors, and high-voltage circuit breakers.*

| Concept | 🟢 Plain / Friendly Name | 🟡 Protocol / Engineering Name | 🔴 Mathematical / Formal Name | Implementation Subsystem |
| :--- | :--- | :--- | :--- | :--- |
| **Automated Ingestion** | Feed Filter | Zero-Trust Feed Sifter | Autonomous RSS/Atom Ingestion Daemon | `credence.feeds.sifter` |
| **Idle Exploration** | Curiosity Loop | Autonomous Curiosity Loop | Adversarial Boredom Engine | `credence.feeds.boredom` |
| **Idle Capacity** | Spare Audit Capacity | Curiosity Headroom | Capacity Utilization Ratio ($Q_{\text{boredom}}$) | `credence.feeds.boredom` |
| **Spend Protection** | Spend Protection | Token Safety Governor | Real-Time Headroom Circuit Breaker (30%) | `credence.pipeline.governor` |
| **Reasoning Optimum** | Thinking Budget Sweet Spot | Thinking-Level Pareto Calibration | Gemini 3.8 / 4 `thinkingLevel` Pareto Calibration | `credence.pipeline` |
| **P2P Work Sharing** | Shared Fact-Checking | BitTorrent Attestation Relay | Distributed P2P Audit Reuse Model (up to 92.3% theoretical 13-node ceiling, $1 - 1/13$) | `credence.mesh.relay` |
| **Swarm Activation** | Live Swarm Activation | Swarm Quorum Transition | Byzantine Quorum Threshold ($N \ge 4$) | `credence.mesh.topology` |
| **3-Plane Sovereign Cloud**| 3-Plane System | 3-Plane Sovereign Architecture | Decoupled Edge / Compute / Infra Planes | `credence.server` |
| **Fast Cold Start** | Fast Serverless Boot | Scale-to-Zero Optimization | 5-Pillar Cold Start Engineering Engine | `credence.server` |

---

## 4. Complete Industry Standards Reference (16 Adopted Standards)

| Official Standard | Primary Authority | Formal Specification | Role in Credence |
| :--- | :--- | :--- | :--- |
| **Shannon Topic Entropy ($H$)** | Academic Information Theory | Claude Shannon (1948) | Foundations of lexical diversity and astroturfing detection. |
| **Watts-Strogatz Small-World Lattice**| Academic Graph Theory | Watts & Strogatz (1998) | Governs P2P gossip clustering and short network diameter. |
| **Byzantine Fault Tolerance ($3f+1$)** | Academic Distributed Systems | Lamport, Shostak, Pease (1982) | Mathematical basis of decentralized quorum safety. |
| **Rendezvous Hashing (HRW)** | ACM / IEEE Standard | Thaler & Ravishankar (1998) | Consistent feed partitioning without central master nodes. |
| **SimHash-64 & Hamming Distance** | ACM STOC Standard | Moses Charikar (2002) | Locality-sensitive fingerprinting for near-duplicate mirror detection. |
| **JSON Canonicalization Scheme (JCS)** | IETF Standards Track | RFC 8785 | Deterministic byte serialization for cross-platform signatures. |
| **Ed25519 Cryptography** | IETF Standards Track | RFC 8032 | High-speed public-key node identity and attestation custody. |
| **DNS SRV Peer Discovery** | IETF Standards Track | RFC 2782 | Decentralized relay autodiscovery via standard DNS records. |
| **Model Context Protocol (MCP)** | Open Standard (Anthropic) | Model Context Protocol Specification | Open tool-calling standard letting AI assistants invoke Credence over Hosted Remote HTTP/SSE or Local Stdio *(Credence's Python server uses the FastMCP 2.0 library internally; clients never install FastMCP)*. |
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
   - Eliminates ambiguity with commercial Moz/Ahrefs SEO metrics in favor of pure node-level subject authority ($E_i$).
3. **Harmonized Coined Jargon with Clear Plain-Language Aliases**:
   - *Adversarial Boredom* $\rightarrow$ Accessible alias: **Autonomous Curiosity Loop**.
   - *Poe's Law Satire Cloak* $\rightarrow$ Accessible alias: **Humor Shield & Malice Override**.
   - *The BuzzFeed News Doctrine* $\rightarrow$ Subtitle: **The Newsroom Partition Principle**.
   - *Epistemic Verbatim Grounding* $\rightarrow$ Accessible alias: **Exact Quote Grounding**.

---

## 6. New Terms Coined in v2.1.0 (10 Terms)

| Concept | 🟢 Level 1 (Plain / Everyday) | 🟡 Level 2 (Engineering / Protocol) | 🔴 Level 3 (Formal / Mathematical) | Thematic Family | Subsystem |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **The Information Pyramid** | 3-Tier Information Pyramid | Progressive Epistemic Hierarchy | Cognitive Load Inverse Density Invariant | 🏛️ Sovereign Governance | `credence.web`, `credence.cli` |
| **Epistemic Lensing ("Enhance!")** | Zoom & Enhance Control | Epistemic Lensing Engine | Tri-Focal Dynamic Resolution Function | 🔭 Optical Grounding | `credence.web.lensing`, `credence.tui` |
| **DOM Extraction Scrubber** | Badge Filter & Rescore Bypass | DOM Extraction Scrubber (`[data-credence-ignore]`) | Invariant Ingestion Sanitizer | ⚡ Self-Regulating Engine | `credence.ingestion.extractor` |
| **Temporal Score Trajectory** | Score History Timeline | Temporal Score Trajectory ($\Delta S_t$) | Discrete Epistemic Score Velocity Vector ($\vec{\Delta S}$) | 🔭 Optical Grounding | `credence.storage.revisions` |
| **Content Evolution Forensics** | Stealth Edit & Correction Detector | Content Evolution Forensic Engine | Differential SimHash Mutation Classifier | 🌤️ Meteorological Epistemics | `credence.pipeline.evaluator` |
| **Dogfood Attestation** | Docs Self-Audit / Practice What We Preach | Self-Audited Provenance (`audit-docs`) | Reflexive Cryptographic Attestation Invariant | 🏛️ Sovereign Governance | `credence.cli.commands.docs_audit` |
| **Differential Dogfooding** | Smart Docs Re-check | Differential CI/CD Dogfood Engine | Git Tree Delta-Driven Attestation Loop | ⚡ Self-Regulating Engine | `.github/workflows` |
| **Order-of-Operations Invariant** | Dependency Order Check / Cart Before Horse | Order-of-Operations Dependency Law | Directed Acyclic Execution Dependency Law | 🏛️ Sovereign Governance | `AGENTS.md`, `tests.governance` |
| **Live DOM Hash Attestation** | Real-Time Badge Verification | Client-Side In-Browser DOM Attestation | Browser WebCrypto Live NFKC Hash Gate | 🔭 Optical Grounding | `credence.web.assets` |
| **Badge Abuse Neutralization** | Anti-Tamper Badge Defenses | Adversarial Badge Evasion Defense | Cryptographic Origin & Live Hash Binding | 🔭 Optical Grounding | `credence.web.assets` |

---

## 7. New Terms Coined in v2.2.0: Operator Security & SPA Workstation Architecture (4 Terms)

| Concept | 🟢 Level 1 (Plain / Everyday) | 🟡 Level 2 (Engineering / Protocol) | 🔴 Level 3 (Formal / Mathematical) | Thematic Family | Subsystem |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Public Transparency vs. Admin Gating** | Public Reading / Zero Login Wall | Public Read Transparency Invariant | Dual-Plane Access Control & Authorization Membrane | 🏛️ Sovereign Governance | `credence.server.middleware.security` |
| **Admin Command Deck** | Operator Cockpit / Admin Dashboard | Web Admin Command Deck (`credence.nexus#admin`) | Gated Node Telemetry & Mutative Operational Control Cockpit | ⚡ Self-Regulating Engine | `credence.nexus`, `credence.server` |
| **Pluggable Operator Auth** | Operator Login (Keys & Google/GitHub) | Pluggable 3-Mode Operator Authentication | Multi-Provider Cryptographic Identity & OIDC Federation Gate | 🏛️ Sovereign Governance | `credence.server.api.system` |
| **Zero-Build SPA Workstations** | Full-Screen Browser Workstation / TUI Mode | Zero-Build SPA Workstation Architecture | Vanilla ES Module & Custom Property Terminal State Engine | 🔭 Optical Grounding | `credence.web.assets` |

---

## 8. Modern Domain Terms (`v2.22–v2.27`: Mempool, Workers, MCP, Cost Profiles & Replay)

| Concept | 🟢 Level 1 (Plain / Everyday) | 🟡 Level 2 (Engineering / Protocol) | 🔴 Level 3 (Formal / Mathematical) | Thematic Family | Subsystem |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Open Epistemic Mempool** | Shared Volunteer Audit Queue | Open Epistemic Mempool (`25s` dispatch timeout + coordinator fallback) | Asynchronous Pull-Based Volunteer Verification Queue | ⚡ Self-Regulating Engine | `credence.server.api.queue` |
| **Mempool Audit Job** | Unpaid Volunteer Audit Job | Mempool Audit Job (`AuditJob` lease) | Content-Anchored Verification Lease (merit-only, `$0.00` payout) | ⚡ Self-Regulating Engine | `credence.server.api.queue` |
| **Volunteer Worker** | Background Volunteer Helper | Stateless Volunteer Worker (`credence worker`) | Pull-Based Multi-Family Compute Contributor (distinct from Coordinator Node) | 🌿 Botanical Network | `credence.worker.daemon` |
| **Worker Verdict vs. Signed Receipt** | Staged Single-Worker Vote vs. Final Tamper-Proof Consensus Receipt | Staged Worker Verdict (held pre-quorum) vs. Quorum-Finalized Attestation (`AttestationEnvelope`) | Single-Signature Staged Pass vs. Ed25519 + RFC 8785 Archived Consensus Receipt | 🔭 Optical Grounding | `credence.server.api.queue_persistence` |
| **Worker Quality ($Q_w$)** | Volunteer Accuracy Score (`0.0–10.0`) | Worker Quality Metric ($Q_w \in [0, 1.0]$) | Empirical Consensus-Aligned Worker Weight (distinct from Node Quality $Q_i$) | 🔭 Optical Grounding | `credence.worker`, `credence.server.api.workers` |
| **Model-Family Diversity** | Independent AI Model Families | Cross-Family Model Diversity | Multi-Family Quorum Independence Constraint (`resolve_model_family`) | 🔭 Optical Grounding | `credence.mesh.consensus` |
| **Epistemic Brake** | Automatic "Pause & Check" AI Rule | Agentic Epistemic Brake (`AGENTS.md` / Project Instructions / `.cursor/rules`) | Pre-Citation Policy Gate (`S > 40` warning; distinct from manual MCP Fact-Check Tools) | 🏛️ Sovereign Governance | `docs/cookbooks/agentic-epistemic-brake.md` |
| **MCP Connection Modes** | Free Cloud Mode vs. Private Local Mode | Hosted Remote MCP (`https://mcp.credence.run/mcp`) vs. Local Stdio (`credence serve --mcp`) | Shared-Cache Remote Transport vs. Single-User Local JSON-RPC Process | ⚡ Self-Regulating Engine | `credence.server.mcp` |
| **Confidence Score** | Checker Certainty (`0.0–1.0`) | Evaluation Confidence Score (`confidence_score`) | Calibration Certainty Bound ($\le 0.25$ cap in heuristic-only mode; distinct from Suspicion Score) | 🔭 Optical Grounding | `credence.pipeline.scoring` |
| **Cost Profiles** | Spend Presets (`OFFLINE` to `ULTRA`) | Cost Profiles (`OFFLINE`, `FREE`, `ECONOMY`, `BALANCED`, `ULTRA`) | Daily Token Governor Policy (`FREE` = Gemini free-tier `250k tok/day` quota, not a paid-key shutoff; `OFFLINE` = `$0.00` heuristics on CLI/MCP/Node, not enforced by `credence worker`) | ⚡ Self-Regulating Engine | `credence.config`, `credence.pipeline.governor` |
| **MATTR Topic Entropy** | Article Topic Variety Score | Moving-Average Type-Token Ratio (MATTR) Entropy | Scaled Moving-Window Lexical Diversity ($\min(1.0, \text{MATTR}_{W=50} \times 1.1)$, `1.0` for $N < 20$, scaled global TTR for $20 \le N < 50$, threshold `0.30`) | 🌤️ Meteorological Epistemics | `credence.pipeline.entropy` |
| **Longitudinal Audit Replay** | Historical Re-Audit Check | Longitudinal Audit Replay (`credence replay`) | Deterministic Archived-Snapshot Regression & Spearman Rank-Correlation Gate | 🔭 Optical Grounding | `credence.pipeline.replay` |
| **Skill Overlays** | Project-Specific Skill Rules | Portable Skill Overlays (`.agents/overrides/<skill>.md`) | 3-Section (`Overrides` / `Extensions` / `Disabled`) Repo-Local Delta Layer | 🏛️ Sovereign Governance | `credence-agent/overrides/` |

---

## 9. Canonical `_Avoid_` & False-Friend Disambiguation

To prevent external-metaphor collisions and cognitive friction for `junior-engineer` and `vibe-coder` readers, use the canonical terms below and avoid the listed synonyms in Level 1/2 user-facing documentation:

| Canonical Term | Crisp Domain Meaning | `_Avoid_` (Rejected / Confusing Synonyms) | Why It Misleads Readers |
| :--- | :--- | :--- | :--- |
| **Mempool Audit Job** | Uncached URL queued by a coordinator for unpaid volunteer verification (earning merit badges only). | Unqualified **"bounty"** | Implies monetary payouts to workers or per-audit charges to consumers. |
| **Epistemic Brake** | Automatic pre-citation agent rule (`AGENTS.md`, Project Instructions, `.cursor/rules`) that pauses before citing links above `S > 40`. | Calling the raw manual MCP tools (`credence_check_url`, `credence_evaluate_text`) an "Epistemic Brake" on their own | Leads beginners to expect automatic fact-checking immediately after pasting the MCP URL without adding an instruction rule. |
| **Worker Verdict** vs. **Signed Receipt (Attestation)** | **Worker Verdict:** single-worker signed pass held in staging until consensus quorum is met (never returned pre-quorum on public jobs). **Signed Receipt / Attestation:** Ed25519 + RFC 8785 signed consensus record stored locally or archived after quorum. | Mixing "receipt", "attestation", "verdict", and "report" interchangeably | Confuses readers about whether a staged single-worker vote is already finalized and archived in the public `credence.report` catalog. |
| **Model Context Protocol (MCP)** | Open tool-calling standard supported by Antigravity, Claude Desktop, Cursor, and Cline. | **`FastMCP 2.0`** in user-facing onboarding prose | FastMCP 2.0 is Credence's internal Python server library; naming it in beginner steps makes users think they must install a FastMCP plugin. |
| **Suspicion Score** (`0–100`) vs. **Confidence Score** (`0.0–1.0`) | **Suspicion Score:** how deceptive an article looks (`0` clean → `100` deceptive). **Confidence Score:** how certain the checker is (`<= 0.25` in heuristic-only mode). | **"Credibility score"** for Suspicion Score; conflating confidence with suspicion | "Credibility score" has inverted polarity (higher credibility = better, whereas higher Suspicion Score = worse). |
| **Offline Heuristics** vs. **Local LLM (Ollama)** vs. **`FREE` Profile** | **Offline Heuristics:** `$0.00` deterministic pattern rules (no LLM). **Local Ollama:** local open-weights LLM on your hardware. **`FREE` profile:** Gemini free-tier quota (`250k tok/day`), not a spend cap on paid keys. | Calling heuristics **"offline AI"**; implying `FREE` guarantees `$0` spend on a paid API key | Misleads operators about both detection depth and cloud billing safety. |
