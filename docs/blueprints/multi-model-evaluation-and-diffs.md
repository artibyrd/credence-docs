---
title: 'Technical Blueprint: Multi-Model Evaluation Comparison Matrix'
description: Longitudinal model provenance tracking, pairwise score deltas, taxonomy violation diffs, and multi-model sovereignty.
since_version: v2.18.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 23
last_edited: 2026-12-21
---

# Technical Blueprint: Multi-Model Evaluation Comparison Matrix

This technical blueprint specifies the **Multi-Model Evaluation Comparison Matrix** and cross-engine revision diffing protocol implemented in Credence `v2.18.0`.

---

## 1. Multi-Model Sovereignty ([`inv-multi-model-sovereignty`](/docs/invariants#inv-multi-model-sovereignty))

Credence firmly rejects single-model epistemic monopolies. Relying exclusively on any single proprietary AI model creates systemic blind spots, vendor lock-in, and susceptibility to model-specific hallucinations or alignment drifts.

In high-stakes news auditing, different AI model families and offline engines possess distinct analytical strengths:

| Engine / Model Adapter | Primary Strength | Typical Confidence | Compute Profile |
| :--- | :--- | :--- | :--- |
| **Offline Structural Heuristics (v1.1.0)** | Deterministic syntax patterns, generic bylines, undisclosed pass-throughs | Bounded at <= 25% | $0.00 token cost, offline execution |
| **Gemini 4 Hydrogen (`gemini-4-hydrogen`)** | Rapid contextual analysis & triage using `thinkingLevel` (minimal–medium) | 90%–98% | FREE/ECONOMY/BALANCED primary & ULTRA triage |
| **Gemini 4 Neon & Carbon (`gemini-4-neon` / `carbon`)** | Escalated reasoning & forensics using `thinkingLevel` (medium–high) | 93%–99% | BALANCED escalation & ULTRA primary/escalation |
| **Claude / GPT-4o** | Subtle dialectical fallacies, rhetorical nuance, cross-family arbitration | 92%–99% | Multi-family consensus diversity |
| **DeepSeek R1 / Ollama** | Open-weights sovereign verification, air-gapped forensic auditing | 88%–95% | Sovereign local compute |

*(API/Vertex-only models such as gemini-3.8-flash, gemini-4-argon, and gemini-3.5-flash-lite remain active for explicit overrides. Legacy models gemini-3.7-flash, gemini-2.5-flash-lite, gemini-2.0-flash-lite, and gemini-1.5-pro remain registered in `model_registry.py` as deprecated/retired solely for historical replay.)*

When an article snapshot undergoes multiple evaluation passes over time (for instance, an initial zero-cost heuristic pass followed by an evaluator LLM sweep), Credence records each pass immutably in SQLite and computes a **Model Comparison Matrix**.

---

## 2. Pairwise Comparison Mathematics

For any pair of evaluation passes A (baseline) and B (comparison) executed against the same article snapshot:

### 1. Score Delta Calculation
$$\Delta S_{A \to B} = S_B - S_A$$

Here S (0.0 to 100.0) is the [Calibrated Suspicion Score](/docs/mathematics/formula-reference#formula-calibrated-suspicion). A negative delta indicates an improvement in epistemic standing, while a positive delta reflects additional detected violations.

### 2. Taxonomy Violation Set Operations
Let V_A and V_B denote the sets of detected rule IDs in passes A and B, respectively:

$$\text{Violations Overlap} = V_A \cap V_B$$

$$\text{Violations Added} = V_B \setminus V_A$$

$$\text{Violations Removed} = V_A \setminus V_B$$

### 3. Jaccard Epistemic Similarity Index
The concordance between two evaluation passes is quantified using the Jaccard similarity coefficient:

$$J(V_A, V_B) = \frac{|V_A \cap V_B|}{|V_A \cup V_B|}$$

When both models detect zero violations (empty union), the index defaults to J = 1.00.

### 4. Confidence-Weighted Epistemic Distance
To account for varying model confidences (0.0 to 1.0), Credence computes the normalized epistemic distance:

$$D(A, B) = \frac{|\Delta S_{A \to B}|}{100.0} \times \left(1.0 - \frac{c_A + c_B}{2}\right)$$

---

## 3. Epistemic Discrepancy Categorization

Discrepancies between model passes are categorized into three distinct operational bands:

| Discrepancy Band | Threshold (abs ΔS) | Interpretation & Operator Action |
| :--- | :--- | :--- |
| **Consensus Agreement** | abs ΔS < 10.0 | High cross-model alignment. Both engines agree on the core factual integrity or violation status of the text. |
| **Rhetorical Nuance** | 10.0 <= abs ΔS < 25.0 | Moderate divergence on secondary fallacies (e.g., slippery slope vs. causal claim). |
| **Epistemic Divergence** | abs ΔS >= 25.0 | Large disagreement; triggers Mk1 Eyeball review or third-family re-evaluation. |

When an epistemic divergence is identified in an active newsroom pipeline, Credence marks the attestation with a divergence warning badge and queues the document for editorial arbitration.

---

## 4. Multi-Interface Tooling & Usage

The model comparison matrix is fully integrated across all Credence interfaces:

### CLI Comparison Command
```bash
# Compare all evaluation passes for a URL in a formatted terminal table
$ credence compare https://example.com/investigative-report

# Output raw structured JSON matrix for CI/CD pipelines
$ credence compare https://example.com/investigative-report --json
```

### FastMCP 2.0 Integration
```json
{
  "tool": "credence_compare_models",
  "arguments": {
    "url": "https://example.com/investigative-report"
  }
}
```

### Zero-Build Web UI Visualization
In `web/credence.report/viewer.html`, the report viewer dynamically renders a **Multi-Model Comparison Tab** when multiple passes are detected, highlighting rule additions, subtractions, and score trajectories in real time.

---

## 5. Temporal Evolution & Revision Trajectories

In addition to static pairwise diffs, the matrix tracks longitudinal article revisions over time. When newsrooms issue silent edits, retractions, or substantive factual updates, Credence links consecutive snapshot revisions:

- **Revision Index (k)**: Sequential integer ordering of captured snapshots.
- **Token Drift (δ_T)**: Normalized Levenshtein and [SimHash-64 Hamming Distance](/docs/mathematics/formula-reference#formula-simhash-hamming) between article revisions.
- **Lifetime Trajectory Status**: Classified as IMPROVING (ΔS <= -5.0), DEGRADING (ΔS >= +5.0), or STABLE.

This longitudinal model matrix ensures that news organizations receive verifiable credit for substantive editorial corrections.

---

## 6. Granular Cluster-Level Micro-Agent Swarm Topology

Monolithic evaluation passes (dumping 25+ logical fallacies or 15+ ethics rules into a single giant LLM prompt) introduce severe attention dilution, missed violations, and cognitive hallucinations.

Credence partitions evaluations at the **`TaxonomyCluster`** semantic boundary, restricting each specialist micro-agent pass to **3–6 bounded rules**:

```
[Evaluator Dispatcher]
  ├── Fallacy Cluster 1: Relevance & Personal Attacks (FALLACY-1.1 to 1.4)
  ├── Fallacy Cluster 2: Presumption & Circularity (FALLACY-2.1 to 2.4)
  ├── Fallacy Cluster 3: Causal & Inductive Reasoning (FALLACY-3.1 to 3.4)
  ├── Fallacy Cluster 4: Rhetorical Distortion & Evasion (FALLACY-4.1 to 4.4)
  ├── Ethics Cluster 1: Truth & Sourcing Provenance (SPJ-1.1 to 1.6)
  ├── Ethics Cluster 2: Independence & Governance COI (SPJ-3.1 to 3.4)
  ├── Ethics Cluster 3: Harm & Accountable Transparency (SPJ-2.x, SPJ-4.x)
  ├── Deception Cluster 1: Commercial Camouflage (DEC-1.1 to 1.3)
  ├── Deception Cluster 2: Urgency & Astroturfing (DEC-1.4, AST-1.x)
  └── Domain Clusters: Municipal Governance, Clinical Evidence, etc.
```

Each micro-agent focuses exclusively on its assigned rubric, returning structured violation objects that undergo strict [Verbatim Grounding Ratio (G = 1.00)](/docs/mathematics/formula-reference#formula-grounding-ratio) DOM verification.

---

## 7. Dual Execution Driver Architecture

To ensure operational resilience and zero external quota dependency, Credence implements a co-equal dual execution driver layer:

1. **Google AI Studio / Cloud LLM API Driver**:
   - Uses `GEMINI_API_KEY`, Claude, or OpenAI endpoints for standard CLI, FastMCP, and production server daemon deployments.
2. **Antigravity-Native Agent Driver**:
   - Executes audits directly within Antigravity's cognitive agent session using internal reasoning tokens.
   - Eliminates external 429 rate limit exceptions and token quota costs during development and operator-driven research workflows.

---

## 8. Open Mempool Multi-Model Consensus Architecture

In Credence `v2.22.0`, multi-model evaluation scales from local passes to a distributed, decentralized **Epistemic Mempool**:

1. **Concurrent Distinct Family Leases**:
   - The mempool allows multiple workers running distinct model families (`google/gemini`, `anthropic/claude`, `deepseek/reasoner`, `alibaba/qwen`) to claim the exact same URL concurrently.
   - Redundant claims from the same model family are blocked, maximizing cognitive diversity.
2. **Blind Evaluation Invariant**:
   - Each worker receives only the raw snapshot DOM and prose.
   - Workers never see findings from earlier passes, preventing cognitive anchoring or cross-model copycatting.
3. **Bayesian Consensus Aggregation (`compute_consensus_verdict`)**:
   - Passes are weighted by model reliability and [Volunteer Worker Quality Score](/docs/mathematics/formula-reference#formula-worker-quality).
   - Consensus requires agreement across >= 3 distinct model families and distinct cryptographic keys.
   - Grounded findings ([G = 1.00](/docs/mathematics/formula-reference#formula-grounding-ratio)) from specialist models are protected via the [Galileo Rule override](/docs/mathematics/formula-reference#formula-galileo-override), ensuring authentic discoveries cannot be silenced by ungrounded majorities.

---

## 9. Canonical Model Registry, Gemini 4 `thinkingLevel` & Offline Freshness Gate

Rapid model deprecations and API schema changes (such as the Gemini 4 cutover from integer `thinkingBudget` to qualitative `thinkingLevel`) require deterministic, shift-left lifecycle governance rather than scattered hardcoded strings.

### 1. Single Source of Truth (`credence/pipeline/model_registry.py`)
Every supported and historical model is declared once in `credence/pipeline/model_registry.py` with structured metadata:
* **Supported surfaces**: Active availability across gemini-api, vertex-model-garden, antigravity-harness, anthropic, openai, and ollama.
* **Thinking mode**: level (Gemini 4 & 3.8), budget (legacy Gemini 2.5 / 3.7 replay), or none.
* **Pricing per million (`pricing_per_million`)**: Prompt, completion, and thinking token rates—`MODEL_PRICING_PER_MILLION` in `credence/pipeline/governor.py` is derived directly from `model_registry.py` so pricing and lifecycle metadata never drift.
* **Status, sunset date, replacement**: Marks active, deprecated, or retired status and tracks approaching provider cutover horizons.

### 2. Strict `thinkingLevel` vs. `thinkingBudget` Mutual Exclusion
Modern Gemini 4 and Gemini 3.8 APIs reject payloads containing both `thinkingLevel` and `thinkingBudget` with HTTP 400 Bad Request.

`compute_thinking_config()` in `credence/pipeline/adapters.py` consults `model_registry.py` and enforces strict mutual exclusion:

| Model Generation | `thinking_mode` | Emitted `thinkingConfig` Payload | Legacy Budget Mapping |
| :--- | :---: | :--- | :--- |
| **Gemini 4 & Gemini 3.8** (`gemini-3.8-flash`, `gemini-4-hydrogen`, `gemini-4-neon`, `gemini-4-carbon`) | `"level"` | `{"thinkingLevel": "minimal" \| "low" \| "medium" \| "high"}` (never emits `thinkingBudget`) | `0` → `"minimal"`, `<= 1024` → `"low"`, `<= 4096` → `"medium"`, `> 4096` → `"high"` |
| **Legacy Gemini 2.5 / 3.7** (historical replay & Vertex Model Garden) | `"budget"` | `{"thinkingBudget": N}` when `thinking_budget > 0` and no `thinking_level` is set | Preserves integer token budget directly |

### 3. Antigravity-Aligned Active `COST_PROFILES`
All four active presets in `credence/config.py` align 100% with both the Gemini API and Google's active Antigravity model catalog (other registered API or Vertex Model Garden models such as `gemini-3.5-flash-lite` or `gemini-4-argon` remain selectable via explicit env/CLI override):

| Cost Profile | Primary Model (`thinkingLevel`) | Escalation Model (`thinkingLevel`) | Triage Model (`thinkingLevel`) |
| :--- | :--- | :--- | :--- |
| **`FREE`** | `gemini-4-hydrogen` (`minimal`) | `gemini-4-hydrogen` (`minimal`) | `gemini-4-hydrogen` (`minimal`) |
| **`ECONOMY`** | `gemini-4-hydrogen` (`low`) | `gemini-4-hydrogen` (`low`) | `gemini-4-hydrogen` (`minimal`) |
| **`BALANCED`** | `gemini-4-hydrogen` (`medium`) | `gemini-4-neon` (`medium`) | `gemini-4-hydrogen` (`minimal`) |
| **`ULTRA`** | `gemini-4-neon` (`high`) | `gemini-4-carbon` (`high`) | `gemini-4-hydrogen` (`low`) |

### 4. Offline Tier 2 Sunset Gate & On-Demand Catalog Check
* **Hermetic CI Gate (`test_model_catalog_freshness_and_sunset_dates`):** Runs automatically on every `just check` in <0.1 s with zero network I/O. It fails immediately if any active cost-profile preset or CLI default references a non-active model, a model within 30 days of `sunset_date`, a model missing antigravity-harness surface alignment, or a model absent from `MODEL_PRICING_PER_MILLION`.
* **On-Demand CLI & Justfile Recipe:** Operators audit active presets, pricing parity, and sunset horizons offline at any time via `credence models check` (or `just check-models`), and can append `--live` when `GEMINI_API_KEY` is configured to query Google's live models endpoint for newly released or retired IDs.

