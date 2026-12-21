---
title: Interactive Zero-Build Playgrounds
description: In-browser WebCrypto verification, 13-node mesh gossip simulator, epistemic
  text scanner, and consensus engine.
since_version: v1.11.0
verified_version: v2.34.4
last_verified: 2026-12-21
last_edited: 2026-12-21
---

# Interactive Zero-Build Playgrounds 🎮

Experience Credence's core mathematical models, cryptographic verification, epistemic text heuristics, and distributed consensus in real time directly inside your browser. All tools below run **100% client-side** using standard W3C Web APIs with **zero backend roundtrips and zero external dependencies**.

:::tabs
=== 🎛️ Client-Side Runtime Guarantees
| Guarantee | Mechanism | Specification |
| :--- | :--- | :--- |
| **Zero Backend Roundtrips** | 100% Client-Side Evaluation | W3C Standard WebCrypto (`crypto.subtle`), SVG & ES Modules |
| **Hermetic Privacy** | Zero Telemetry / Analytics | No data, tokens, or plaintext leaves your browser session |
| **Deterministic Math** | Bit-for-Bit Engine Equivalence | Identical SimHash-64, saturation curves & Ed25519 verification as the Python CLI |
:::

---

### Interactive Playground Directory

| Widget | Interactive Model | Core Web Standard |
| :--- | :--- | :--- |
| **1. 13-Node Mesh Gossip** | Watts-Strogatz epidemic diffusion & splits | SVG Canvas & DOM Event Animation |
| **2. SimHash-64 & Bit-Diff** | 64-bit locality-sensitive hashing | Bitwise XOR & 64-Tile Graphical Matrix |
| **3. Grounding Validator** | [Grounding 1.00](/docs/mathematics/formula-reference#formula-grounding-ratio) character-offset substring locator | Live DOM Highlight & Whitespace Collapser |
| **4. Saturation Calculator** | Exponential asymptotic score curve | Interactive SVG Calibration Curve Plot |
| **5. WebCrypto Verifier** | RFC 8785 Ed25519 signature checks | W3C `window.crypto.subtle` & Anti-Tamper |
| **6. Taxonomy Explorer** | Real-time fuzzy rule & domain filter | JSON Catalog Client Filter Chips |
| **7. Multi-Model Comparator** | Pareto frontier cost & thinking budget | Multi-Slider Token Pricing Model |
| **8. Feed Sifter Simulator** | 4-factor dynamic feed score (F_j) | Real-time Slider Formula Engine |
| **9. The Galileo Rule Consensus** | Domain Authority Weighted Median vs Sybils | Weighted Median & Histogram Engine |
| **10. Epistemic Text Scanner** | Live clickbait, fallacy & urgency auditor | Client-Side Regex Pattern Tokenizer |
| **11. ClaimReview & RFC 8785** | Google Fact-Check JSON-LD & envelope builder | Schema.org JSON & Canonical RFC 8785 |
| **12. Token Governor & Circuit Breaker** | 30% Headroom quota preservation meter | Real-time Headroom Gauge & Circuit Breaker |
| **13. Astroturf Entropy Collapse Lab** | Live [Penalized Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy) & MATTR collapse | Sliding-Window Client Tokenizer |
| **14. Open Epistemic Mempool Lab** | Model-lineage Sybil defense & [Galileo Override](/docs/mathematics/formula-reference#formula-galileo-override) | Weighted Median & Lease TTL Engine |
| **15. Read-Time & Attestation Estimator** | Persona density estimator & SHA-256 content hash | Shared `read-time.js` & W3C WebCrypto |
| **[Content Evolution Lab](#docs/lab-content-evolution)** *(Standalone)* | Live token drift, SimHash-64 distance & SPJ revision shifts | Real-time Text Diff & Score Trajectory |
| **[Adversarial Badge Lab](#docs/lab-badge-security)** *(Standalone)* | Break the Badge: DOM tampering, Ed25519 forgery & cloaking | W3C WebCrypto DOM Digest & Anti-Tamper |

> ⚡ **Looking for the Live Swarm Observatory?** Visit the zero-build **[Credence Nexus NOC Workstation](https://credence.nexus)** to inspect first-person node health, BitTorrent work-sharing compute savings, and category score breakdowns across the peer-to-peer network.

<div id="playground-category-bar" class="pg-category-bar" role="toolbar" aria-label="Filter playgrounds by category">
  <div class="pg-category-chips">
    <button type="button" class="pg-cat-chip active" data-pg-filter="all" aria-pressed="true">All (15)</button>
    <button type="button" class="pg-cat-chip" data-pg-filter="forensics" aria-pressed="false">Core Forensics</button>
    <button type="button" class="pg-cat-chip" data-pg-filter="crypto" aria-pressed="false">Crypto &amp; Badges</button>
    <button type="button" class="pg-cat-chip" data-pg-filter="mesh" aria-pressed="false">Mesh &amp; Consensus</button>
    <button type="button" class="pg-cat-chip" data-pg-filter="models" aria-pressed="false">Models &amp; FinOps</button>
  </div>
  <span id="pg-filter-status" class="pg-filter-status">Showing 15 of 15 playgrounds</span>
</div>

---

<section class="pg-section" data-pg-category="mesh">

## 1. 13-Node Watts-Strogatz Mesh Gossip Simulator

Interact with a canonical [Watts-Strogatz small-world benchmark network](/docs/mathematics/formula-reference#formula-watts-strogatz-clustering) (13 nodes, degree 4, rewiring p=0.20). Test real-time [Byzantine fault tolerance](/docs/mathematics/formula-reference#formula-byzantine-quorum) (up to f=4 faulty nodes), simulate transatlantic Barbell network splits, quarantine Sybil cartels, and trigger high-throughput epidemic gossip bursts:

<div class="interactive-widget" id="mesh-simulator-widget">
  <div class="filter-chip-group" style="margin-bottom: 1rem; flex-wrap: wrap;">
    <button type="button" id="btn-scen-normal" class="filter-chip active">🟢 1. Normal Watts-Strogatz</button>
    <button type="button" id="btn-scen-partition" class="filter-chip">✂️ 2. Barbell Network Split</button>
    <button type="button" id="btn-scen-sybil" class="filter-chip">👾 3. 3f+1 Sybil Cartel Eclipse</button>
    <button type="button" id="btn-scen-failover" class="filter-chip">🔄 4. Genesis Seed Failover</button>
    <button type="button" id="btn-scen-burst" class="filter-chip">⚡ 5. Epidemic Gossip Burst</button>
  </div>

  <div class="widget-toolbar">
    <button type="button" id="btn-broadcast-gossip" class="widget-btn primary">Broadcast Attestation from Node 1</button>
    <button type="button" id="btn-reset-mesh" class="widget-btn">Reset Cluster</button>
  </div>

  <div class="mesh-visualizer-container" style="background: #0b0f19; border: 1px solid #1e293b; border-radius: 8px; padding: 0.5rem; margin-top: 0.75rem;">
    <svg id="mesh-svg" viewBox="0 0 600 360" class="mesh-svg-canvas" style="width: 100%; height: 320px;">
      <!-- Injected dynamically by app.js -->
    </svg>
  </div>

  <div id="mesh-node-inspector" class="node-inspector-card" style="display: none; margin-top: 0.75rem; background: #0f172a; border: 1px solid #334155; border-radius: 6px; padding: 0.75rem;">
    <div><strong>Selected: <span id="inspector-node-id" style="color: #38bdf8;">Node 1</span></strong> | Status: <span id="inspector-node-status" style="color: #4ade80;">Healthy Peer</span> | Role: <span id="inspector-node-role" style="color: #c084fc;">ROOT_ANCHOR</span></div>
    <div style="margin-top: 0.25rem; font-size: 0.85rem;">Quality (Qᵢ): <strong id="inspector-node-qi" style="color: #38bdf8;">0.995</strong> | Region: <strong id="inspector-node-region">us-central1</strong> | Connected Peers: <strong id="inspector-node-links">3 edges</strong></div>
  </div>

  <div id="mesh-event-log" class="widget-status idle" style="margin-top: 0.75rem;">
    <span>Ready. Select a chaos scenario or click "Broadcast Attestation from Node 1" to observe diffusion.</span>
  </div>
</div>

</section>

<section class="pg-section" data-pg-category="forensics">

---

## 2. SimHash-64 & Hamming Distance Bit-Diff Visualizer

Compare two text snippets to compute their 64-bit SimHash fingerprints, [Hamming Distance](/docs/mathematics/formula-reference#formula-simhash-hamming), and inspect the exact bit flips across all 64 bits:

<div class="interactive-widget" id="simhash-calculator-widget">
  <div class="filter-chip-group">
    <button type="button" id="btn-preset-mirror" class="filter-chip active">Scenario: Syndicated Mirror (distance &lt;= 3)</button>
    <button type="button" id="btn-preset-plagiarism" class="filter-chip">Scenario: Paraphrased Content (distance = 6)</button>
    <button type="button" id="btn-preset-distinct" class="filter-chip">Scenario: Distinct Article (distance &gt; 15)</button>
  </div>

  <div class="widget-row">
    <div class="widget-col">
      <label class="widget-label">Article A (Original Text):</label>
      <textarea id="simhash-text-a" class="widget-textarea" style="height: 90px;">The international monetary conference reached a historic agreement today on cross-border liquidity standards.</textarea>
    </div>
    <div class="widget-col">
      <label class="widget-label">Article B (Mirror / Revision):</label>
      <textarea id="simhash-text-b" class="widget-textarea" style="height: 90px;">The international monetary conference reached a historic agreement today on cross-border liquidity standards. [Updated with comments]</textarea>
    </div>
  </div>

  <div class="widget-toolbar" style="margin-top: 1rem;">
    <button type="button" id="btn-calc-simhash" class="widget-btn primary">Compute 64-Bit SimHash &amp; Bit-Diff</button>
  </div>

  <div id="simhash-result-box" class="widget-result-box" style="margin-top: 1rem; text-align: left;">
    <div style="display: flex; justify-content: space-between; align-items: center;">
      <div>
        <div class="widget-metric-title">Hamming Distance (D_H)</div>
        <div id="simhash-dh-val" class="widget-score-big" style="font-size: 2.25rem;">--</div>
      </div>
      <div id="simhash-verdict-badge" class="verdict-tag reliable">AWAITING INPUT</div>
    </div>

    <div style="font-size: 0.85rem; margin-top: 0.5rem; color: #cbd5e1;">
      <div>Fingerprint A: <code id="simhash-fp-a" style="font-size: 0.75rem;">--</code></div>
      <div style="margin-top: 0.25rem;">Fingerprint B: <code id="simhash-fp-b" style="font-size: 0.75rem;">--</code></div>
    </div>

    <div style="margin-top: 0.85rem;">
      <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.05em;">64-Bit Binary Differential (<span style="color: #10b981;">■ Match</span> / <span style="color: #ef4444;">■ Flip</span>)</div>
      <div id="simhash-bitdiff-grid" class="bit-diff-grid">
        <!-- 64 bit tiles injected dynamically -->
      </div>
    </div>
  </div>
</div>

</section>

<section class="pg-section" data-pg-category="forensics">

---

## 3. Verbatim Quote Grounding Validator (G = 1.00)

Test character-offset substring matching and Unicode normalization. If an AI model hallucinates or paraphrases even a single word, the citation is rejected ([Verbatim Grounding Ratio](/docs/mathematics/formula-reference#formula-grounding-ratio) = 0.00):

<div class="interactive-widget" id="grounding-tester-widget">
  <div class="filter-chip-group">
    <button type="button" id="btn-preset-verbatim" class="filter-chip active">Preset: Exact Verbatim Match (G = 1.00)</button>
    <button type="button" id="btn-preset-paraphrase" class="filter-chip">Preset: Hallucinated Paraphrase (G = 0.00)</button>
  </div>

  <label class="widget-label">Source DOM Prose Text:</label>
  <textarea id="grounding-source-text" class="widget-textarea" style="height: 75px;">The company reported revenue of $4.2 billion, but declined to provide second-quarter guidance due to supply chain headwinds.</textarea>

  <label class="widget-label" style="margin-top: 0.85rem;">Candidate Violation Quote to Verify:</label>
  <input type="text" id="grounding-quote-input" class="search-input" value="declined to provide second-quarter guidance">

  <div class="widget-toolbar" style="margin-top: 1rem;">
    <button type="button" id="btn-test-grounding" class="widget-btn primary">Validate Verbatim Grounding</button>
  </div>

  <label class="widget-label" style="margin-top: 0.85rem;">Live DOM Text Highlight Preview:</label>
  <div id="grounding-preview-display" class="grounding-preview-box">
    <!-- Live highlighted source text injected here -->
  </div>

  <div id="grounding-status" class="widget-status idle">
    <span>Click "Validate Verbatim Grounding" to calculate character offsets and precision score.</span>
  </div>
</div>

</section>

<section class="pg-section" data-pg-category="forensics">

---

## 4. Calibrated Saturation Curve Calculator

Credence uses an exponential saturation curve ([Calibrated Suspicion Score](/docs/mathematics/formula-reference#formula-calibrated-suspicion)) to prevent score clipping and ensure severe violations compound non-linearly:

$$S_{\text{calibrated}} = 100 \times \left(1 - e^{-S_{\text{raw}} / 12}\right)$$

<div class="interactive-widget" id="saturation-calculator-widget">
  <div class="widget-row">
    <div class="widget-col">
      <label for="calc-violations" class="widget-label">Number of Violations: <span id="val-violations" class="widget-val">3</span></label>
      <input type="range" id="calc-violations" min="1" max="10" value="3" class="widget-slider">
      
      <label for="calc-severity" class="widget-label">Average Severity (1–5): <span id="val-severity" class="widget-val">3.0</span></label>
      <input type="range" id="calc-severity" min="1.0" max="5.0" step="0.5" value="3.0" class="widget-slider">
      
      <label for="calc-confidence" class="widget-label">Model Confidence (0–1.0): <span id="val-confidence" class="widget-val">0.90</span></label>
      <input type="range" id="calc-confidence" min="0.1" max="1.0" step="0.05" value="0.90" class="widget-slider">
    </div>

    <div class="widget-col widget-result-box">
      <div class="widget-metric-title">Calibrated Suspicion Score</div>
      <div id="calc-result-score" class="widget-score-big">48.6</div>
      <div id="calc-result-badge" class="verdict-tag mixed">MIXED / QUESTIONABLE</div>
      <div class="widget-submetrics">
        <div>Raw Score (S_raw): <strong id="calc-raw-score">8.10</strong></div>
        <div>Saturation: <strong id="calc-saturation-pct">48.6%</strong></div>
      </div>
    </div>
  </div>

  <div style="margin-top: 1.5rem; background: rgba(5, 10, 20, 0.8); border: 1px solid rgba(56, 189, 248, 0.2); border-radius: 8px; padding: 0.75rem;">
    <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.05em; margin-bottom: 0.25rem;">Live Asymptotic Saturation Plot (exponential curve, k=12)</div>
    <svg id="calc-curve-svg" viewBox="0 0 500 160" style="width: 100%; height: 160px;">
      <!-- Dynamic SVG Plot injected here -->
    </svg>
  </div>
</div>

</section>

<section class="pg-section" data-pg-category="crypto">

---

## 5. In-Browser Ed25519 WebCrypto Verifier & Anti-Tamper Test

Verify cryptographically signed audit envelopes using standard W3C WebCrypto. Test how altering a single score value causes signature verification to fail instantly:

<div class="interactive-widget" id="webcrypto-verifier-widget">
  <div class="widget-toolbar">
    <button type="button" id="btn-load-sample" class="widget-btn">Load Valid Signed Attestation</button>
    <button type="button" id="btn-tamper-sample" class="widget-btn">Tamper Payload (Inject Fake Score)</button>
    <button type="button" id="btn-verify-crypto" class="widget-btn primary">Verify Signature In-Browser</button>
  </div>

  <textarea id="crypto-json-input" class="widget-textarea" placeholder="Paste signed JSON here..."></textarea>
  
  <div id="crypto-status" class="widget-status idle">
    <span>Ready to verify. Paste JSON or load sample above.</span>
  </div>
</div>

</section>

<section class="pg-section" data-pg-category="forensics">

---

## 6. Live Namespaced Taxonomy Rule Explorer

Filter and inspect rules across the Society of Professional Journalists (SPJ), Internet Encyclopedia of Philosophy (IEP) Fallacies, Deceptive UI Patterns, and Medical claims:

<div class="interactive-widget" id="taxonomy-explorer-widget">
  <div class="filter-chip-group">
    <button type="button" id="chip-tax-all" class="filter-chip active">All Catalogs (<span id="count-tax-all">46</span>)</button>
    <button type="button" id="chip-tax-spj" class="filter-chip">SPJ Journalism (<span id="count-tax-spj">12</span>)</button>
    <button type="button" id="chip-tax-iep" class="filter-chip">IEP Fallacies (<span id="count-tax-iep">21</span>)</button>
    <button type="button" id="chip-tax-deceptive" class="filter-chip">Deceptive UI (<span id="count-tax-deceptive">9</span>)</button>
    <button type="button" id="chip-tax-domain" class="filter-chip">Domain Extensions (<span id="count-tax-domain">4</span>)</button>
  </div>

  <div class="taxonomy-controls-bar">
    <div style="flex: 1; min-width: 260px;">
      <input type="text" id="taxonomy-search-input" class="search-input" placeholder="Search rules by ID, keyword, cluster, or detection signal...">
    </div>
    <div style="display: flex; gap: 0.5rem; align-items: center;">
      <select id="taxonomy-severity-filter" class="widget-select" style="padding: 0.65rem 0.85rem; background: #020617; border: 1px solid rgba(56, 189, 248, 0.2); border-radius: 6px; color: #f8fafc; font-size: 0.85rem;">
        <option value="ALL">All Severities</option>
        <option value="5">Sev 5 (Critical)</option>
        <option value="4">Sev 4 (High)</option>
        <option value="3">Sev 3 (Moderate)</option>
        <option value="2">Sev 2 (Minor)</option>
      </select>
    </div>
  </div>

  <div class="taxonomy-stats-bar">
    <div id="taxonomy-results-count" style="font-size: 0.85rem; color: var(--text-muted);">Showing <strong style="color: var(--accent-cyan);" id="tax-visible-count">46</strong> rules</div>
    <div style="font-size: 0.78rem; color: var(--text-muted);">Click <strong>Copy URI</strong> to copy canonical namespaced URI for CLI &amp; Prompts</div>
  </div>

  <div id="taxonomy-cards-container" class="taxonomy-cards-list">
    <!-- Injected via JavaScript -->
  </div>

  <div class="taxonomy-pagination-bar" id="taxonomy-pagination">
    <button type="button" id="tax-prev-btn" class="widget-btn" disabled>← Previous</button>
    <span id="tax-page-indicator" style="font-size: 0.85rem; color: var(--text-muted); font-weight: 600;">Page 1 of 6</span>
    <button type="button" id="tax-next-btn" class="widget-btn">Next →</button>
    <button type="button" id="tax-show-all-btn" class="widget-btn" style="margin-left: 0.5rem;">Show All</button>
  </div>
</div>

</section>

<section class="pg-section" data-pg-category="models">

---

## 7. Multi-Model Cost, Latency & Sovereignty Comparator

Compare estimated monthly operational costs, latency (TTFT), and cloud sovereignty across different frontier APIs and local models with adjustable thinking token budgets:

<div class="interactive-widget" id="model-comparator-widget">
  <div class="widget-row">
    <div class="widget-col">
      <label for="comp-articles-slider" class="widget-label">Daily Audited Articles: <span id="comp-articles-val" class="widget-val">500</span></label>
      <input type="range" id="comp-articles-slider" min="10" max="2000" step="10" value="500" class="widget-slider">

      <label for="comp-length-slider" class="widget-label">Average Article Length (Words): <span id="comp-length-val" class="widget-val">1,500</span></label>
      <input type="range" id="comp-length-slider" min="500" max="5000" step="250" value="1500" class="widget-slider">

      <label for="comp-thinking-slider" class="widget-label">Thinking Token Budget / Audit: <span id="comp-thinking-val" class="widget-val">4,096 tokens</span></label>
      <input type="range" id="comp-thinking-slider" min="0" max="16384" step="1024" value="4096" class="widget-slider">
    </div>
  </div>

  <div class="model-cards-grid" id="model-cards-container" style="margin-top: 1.5rem;">
    <!-- Injected dynamically by app.js -->
  </div>
</div>

</section>

<section class="pg-section" data-pg-category="forensics">

---

## 8. Zero-Trust Dynamic Feed Discovery & Quality (F_j) Simulator

Test how Credence dynamically evaluates candidate feeds, calculates [Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy), detects commercial astroturfing (The "Pizza Hut Test"), and determines whether a feed is approved for active mesh rotation:

$$F_j = 0.35 (1.0 - \bar{S}_j/100) + 0.25 G_j + 0.20 H_{\text{topic}} + 0.20 T_{\text{freshness}}$$

<div class="interactive-widget" id="feed-simulator-widget">
  <div class="filter-chip-group">
    <button type="button" id="btn-preset-investigative" class="filter-chip active">Preset: High-Entropy Investigative Feed</button>
    <button type="button" id="btn-preset-astroturf" class="filter-chip">Preset: Single-Topic Astroturfing Pivot (H &lt; 0.30)</button>
  </div>

  <div class="widget-row">
    <div class="widget-col">
      <label for="feed-suspicion-slider" class="widget-label">Average Suspicion (mean S_j): <span id="feed-suspicion-val" class="widget-val">12.0</span> / 100</label>
      <input type="range" id="feed-suspicion-slider" min="0" max="100" step="1" value="12" class="widget-slider">

      <label for="feed-grounding-slider" class="widget-label">Verbatim Grounding Precision (G_j): <span id="feed-grounding-val" class="widget-val">95%</span></label>
      <input type="range" id="feed-grounding-slider" min="0" max="100" step="5" value="95" class="widget-slider">

      <label for="feed-entropy-slider" class="widget-label">Topic Entropy / Diversity (H_topic): <span id="feed-entropy-val" class="widget-val">0.85</span></label>
      <input type="range" id="feed-entropy-slider" min="0.0" max="1.0" step="0.05" value="0.85" class="widget-slider">

      <label for="feed-freshness-slider" class="widget-label">Cadence Freshness Index (T_freshness): <span id="feed-freshness-val" class="widget-val">0.90</span></label>
      <input type="range" id="feed-freshness-slider" min="0.1" max="1.0" step="0.05" value="0.90" class="widget-slider">
    </div>

    <div class="widget-col widget-result-box">
      <div class="widget-metric-title">Composite Feed Quality Score (F_j)</div>
      <div id="feed-result-score" class="widget-score-big" style="color: #4ade80;">0.89</div>
      <div id="feed-result-badge" class="verdict-tag reliable">ACTIVE ROTATION (APPROVED)</div>
      <div class="widget-submetrics" style="margin-top: 1rem;">
        <div>Astroturfing Alert: <strong id="feed-astroturf-status" style="color: #4ade80;">NONE (Diverse Coverage)</strong></div>
        <div>Mesh Seeding: <strong style="color: #38bdf8;">ENABLED (0-Token Work-Sharing)</strong></div>
      </div>
    </div>
  </div>
</div>

</section>

<section class="pg-section" data-pg-category="mesh">

---

## 9. "The Galileo Rule" Consensus Engine Simulator (Asymmetric Grounding)

Simulate how Credence defeats Byzantine Sybil cartel attacks. In standard democratic voting, 20 ungrounded bot nodes reporting score 0.0 would overpower 2 domain experts reporting fraud (score 75.0). Under **[The Galileo Rule](/docs/mathematics/formula-reference#formula-galileo-override)**, verified domain experts with 100% grounded citations ([Verbatim Grounding Ratio 1.00](/docs/mathematics/formula-reference#formula-grounding-ratio)) cannot be outlier-dismissed:

<div class="interactive-widget" id="galileo-consensus-widget">
  <div class="widget-toolbar">
    <button type="button" id="btn-toggle-galileo" class="widget-btn primary">Mode: Galileo Rule ON (Asymmetric Grounding)</button>
  </div>

  <div class="widget-row">
    <div class="widget-col">
      <label for="galileo-sybil-slider" class="widget-label">Sybil / Bot Nodes Reporting Score 0 (Ungrounded): <span id="galileo-sybil-val" class="widget-val">12 nodes</span></label>
      <input type="range" id="galileo-sybil-slider" min="1" max="25" value="12" class="widget-slider">

      <label for="galileo-expert-slider" class="widget-label">Verified Domain Authorities Reporting Score 75 (100% Grounded): <span id="galileo-expert-val" class="widget-val">2 nodes</span></label>
      <input type="range" id="galileo-expert-slider" min="1" max="10" value="2" class="widget-slider">
    </div>

    <div class="widget-col widget-result-box">
      <div class="widget-metric-title">Resolved Consensus Score</div>
      <div id="galileo-consensus-score" class="widget-score-big" style="color: #fb923c;">75.0</div>
      <div id="galileo-verdict-badge" class="verdict-tag suspicious">SUSPICIOUS (GROUNDED EXPERTS UPHELD)</div>
      <div class="widget-submetrics" style="margin-top: 0.85rem;">
        <div>Cartel Status: <strong id="galileo-rule-status" style="color: #4ade80;">Sybil Attack Neutralized</strong></div>
      </div>
    </div>
  </div>

  <div style="margin-top: 1rem;">
    <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.05em;">Consensus Attestation Distribution Histogram</div>
    <div id="galileo-histogram" class="consensus-histogram">
      <!-- Dynamic histogram bars injected here -->
    </div>
  </div>
</div>

</section>

<section class="pg-section" data-pg-category="forensics">

---

## 10. Real-Time Epistemic Heuristic Text Scanner

Type or paste any headline, promotional copy, or news excerpt below. The client-side heuristic engine parses syntax patterns in real time to spot clickbait hooks, emotional superlatives, fake urgency, and weasel words:

<div class="interactive-widget" id="epistemic-scanner-widget">
  <div class="filter-chip-group">
    <button type="button" id="btn-scan-clickbait" class="filter-chip active">Sample: Clickbait Curiosi-Trap</button>
    <button type="button" id="btn-scan-urgency" class="filter-chip">Sample: Deceptive Urgency &amp; Superlatives</button>
    <button type="button" id="btn-scan-clean" class="filter-chip">Sample: Neutral Factual Reporting</button>
  </div>

  <label class="widget-label">Input Text to Scan:</label>
  <textarea id="scanner-text-input" class="widget-textarea" style="height: 80px;">Scientists are baffled by this shocking discovery! Everyone knows you won't believe what happens next. Act now before it's banned!</textarea>

  <div class="widget-row" style="margin-top: 1rem;">
    <div class="widget-col" style="flex: 2;">
      <label class="widget-label">Live Analyzed Syntax with Highlighted Violations:</label>
      <div id="scanner-highlight-output" class="scanner-highlight-pane">
        <!-- Live highlighted output with colored spans -->
      </div>
    </div>

    <div class="widget-col widget-result-box" style="flex: 1;">
      <div class="widget-metric-title">Heuristic Suspicion</div>
      <div id="scanner-heuristic-score" class="widget-score-big" style="color: #ef4444;">68.4</div>
      <div id="scanner-verdict-badge" class="verdict-tag suspicious">SUSPICIOUS (4 PATTERNS)</div>
      <div class="widget-submetrics" style="margin-top: 0.75rem;">
        <div>Detected: <strong id="scanner-rules-detected">4 triggers</strong></div>
      </div>
    </div>
  </div>
</div>

</section>

<section class="pg-section" data-pg-category="crypto">

---

## 11. Schema.org `ClaimReview` & RFC 8785 Receipt Generator

Generate Google Search-ready Schema.org `ClaimReview` JSON-LD and deterministic RFC 8785 canonical signed envelopes for any fact-checked assertion:

<div class="interactive-widget" id="claimreview-generator-widget">
  <div class="widget-row">
    <div class="widget-col">
      <label class="widget-label">Claim Text Checked:</label>
      <input type="text" id="cr-claim-text" class="search-input" value="The Mediterranean Sea dried up completely last Tuesday.">

      <label class="widget-label" style="margin-top: 0.75rem;">Claim Author / Source:</label>
      <input type="text" id="cr-author-input" class="search-input" value="Anonymous Social Post">
    </div>

    <div class="widget-col">
      <label class="widget-label">Credence Fact-Check Verdict:</label>
      <select id="cr-verdict-select" class="search-input" style="height: 42px;">
        <option value="False">False / Flagrant Disinformation</option>
        <option value="Misleading">Misleading / Deceptive Framing</option>
        <option value="Satire">Satire / Parody</option>
        <option value="True">True / Factual Reporting</option>
      </select>

      <label class="widget-label" style="margin-top: 0.75rem;">Article Source URL:</label>
      <input type="text" id="cr-source-url" class="search-input" value="https://example.com/viral-post-109">
    </div>
  </div>

  <div class="widget-toolbar" style="margin-top: 1.25rem;">
    <button type="button" id="btn-tab-claimreview" class="widget-btn primary">Schema.org ClaimReview JSON-LD</button>
    <button type="button" id="btn-tab-rfc8785" class="widget-btn">RFC 8785 Canonical Envelope</button>
    <button type="button" id="btn-cr-copy" class="widget-btn">📋 Copy JSON</button>
    <button type="button" id="btn-cr-download" class="widget-btn">💾 Download .credence.json</button>
  </div>

  <div style="margin-top: 1rem; border: 1px solid rgba(56, 189, 248, 0.2); border-radius: 8px; background: #020617; overflow: hidden;">
    <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0.85rem; background: rgba(15, 23, 42, 0.9); border-bottom: 1px solid rgba(56, 189, 248, 0.15); font-size: 0.78rem; color: var(--text-muted);">
      <span id="cr-header-badge" style="font-weight: 600; color: #38bdf8;">Schema.org ClaimReview JSON-LD</span>
      <span style="font-family: var(--font-mono, monospace);">RFC 8785 Canonical Serialization</span>
    </div>
    <pre id="cr-json-output" style="margin: 0; padding: 0.85rem 1rem; color: #38bdf8; font-family: var(--font-mono, monospace); font-size: 0.82rem; line-height: 1.45; overflow-x: auto; max-height: 380px;"></pre>
  </div>
</div>

</section>

<section class="pg-section" data-pg-category="models">

---

## 12. Token Governor & 30% Headroom Circuit Breaker Simulator

Simulate monthly API token burn and observe the automatic circuit breaker tripping into `QUOTA_PRESERVED` mode at 30% remaining headroom:

<div class="interactive-widget" id="token-governor-widget">
  <div class="widget-row">
    <div class="widget-col">
      <label for="gov-budget-slider" class="widget-label">Monthly Token Budget: <span id="gov-budget-val" class="widget-val">$15.00</span></label>
      <input type="range" id="gov-budget-slider" min="5" max="50" step="5" value="15" class="widget-slider">

      <label for="gov-burn-slider" class="widget-label">Current Monthly Spend: <span id="gov-burn-val" class="widget-val">$11.25</span></label>
      <input type="range" id="gov-burn-slider" min="0" max="50" step="0.25" value="11.25" class="widget-slider">
    </div>

    <div class="widget-col widget-result-box">
      <div class="widget-metric-title">Remaining Budget Headroom</div>
      <div id="gov-headroom-pct" class="widget-score-big" style="color: #facc15;">25.0%</div>
      <div id="gov-state-badge" class="verdict-tag mixed">QUOTA_PRESERVED (CIRCUIT TRIPPED)</div>
      <div class="widget-submetrics" style="margin-top: 0.75rem;">
        <div id="gov-status-desc">Mode: 100% Offline Structural Heuristics ($0.00 Spend)</div>
      </div>
    </div>
  </div>

  <div style="margin-top: 1.25rem;">
    <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.25rem;">
      <span>0% (Exhausted)</span>
      <span style="color: #ef4444; font-weight: 700;">30% Safety Trip Point</span>
      <span>100% (Full Budget)</span>
    </div>
    <div class="headroom-gauge-track">
      <div class="headroom-threshold-marker"></div>
      <div id="gov-headroom-fill" class="headroom-gauge-fill" style="width: 25%; background: #f59e0b;"></div>
    </div>
  </div>
</div>

</section>

<section class="pg-section" data-pg-category="forensics">

---

## 13. Astroturf Topic Entropy Collapse Lab

Paste raw headlines or toggle presets to watch [Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy) and [Scaled MATTR](/docs/mathematics/formula-reference#formula-mattr) detect promotional feed collapse ("The Pizza Hut Test") when the score drops below 0.30:

<div class="interactive-widget" id="playground-entropy-lab">
  <div class="filter-chip-group">
    <button type="button" id="btn-entropy-balanced" class="filter-chip active" data-entropy-preset="balanced">Balanced Civic Beat</button>
    <button type="button" id="btn-entropy-pizzahut" class="filter-chip" data-entropy-preset="pizzahut">Pizza Hut Promo Flood</button>
    <button type="button" id="btn-entropy-spin" class="filter-chip" data-entropy-preset="spin">Syndicated Spin Cycle</button>
  </div>

  <label for="entropy-lab-input" class="widget-label">Feed Corpus / Headline Batch (Editable):</label>
  <textarea id="entropy-lab-input" class="widget-textarea" style="height: 115px;" placeholder="Paste headlines or articles to evaluate penalized topic entropy..."></textarea>

  <div class="pg-metrics-grid">
    <div class="pg-metric-card pg-metric-primary">
      <span class="pg-metric-label">Penalized Entropy (H_pen)</span>
      <strong id="entropy-hpen-val" class="pg-metric-value">--</strong>
    </div>
    <div class="pg-metric-card">
      <span class="pg-metric-label">Normalized H (H_norm)</span>
      <strong id="entropy-hnorm-val" class="pg-metric-value">--</strong>
    </div>
    <div class="pg-metric-card">
      <span class="pg-metric-label">Top-3 Share (C_top3)</span>
      <strong id="entropy-ctop3-val" class="pg-metric-value">--</strong>
    </div>
    <div class="pg-metric-card">
      <span class="pg-metric-label">Richness (MATTR)</span>
      <strong id="entropy-mattr-val" class="pg-metric-value">--</strong>
    </div>
  </div>

  <div class="pg-entropy-meter-wrap">
    <div class="pg-entropy-header">
      <span id="entropy-verdict-badge" class="verdict-tag reliable">HEALTHY SEMANTIC DIVERSITY (&gt;= 0.30)</span>
      <span class="pg-token-meta">Content tokens: <strong id="entropy-tokens-val">0</strong></span>
    </div>
    <div class="pg-entropy-track">
      <div class="pg-entropy-threshold" title="0.30 Astroturf Quarantine Threshold"></div>
      <div id="entropy-meter-fill" class="pg-entropy-fill" style="width: 70%;"></div>
    </div>
    <div class="pg-entropy-scale">
      <span>0.00 (Collapsed)</span>
      <span class="pg-threshold-callout">0.30 Quarantine Line</span>
      <span>1.00 (Diverse)</span>
    </div>
  </div>

  <div class="pg-terms-panel">
    <div class="widget-metric-title" style="text-align: left;">Top-3 Term Concentration Breakdown</div>
    <div id="entropy-top-terms" class="pg-term-bars"></div>
  </div>
</div>

</section>

<section class="pg-section" data-pg-category="mesh">

---

## 14. Open Epistemic Mempool & Model-Lineage Sybil Lab

Simulate how the Open Epistemic Mempool defends against cloned same-lineage Sybil bots using [Domain-Authority Weighted Medians](/docs/mathematics/formula-reference#formula-weighted-median), 1/N per-family lineage down-weighting, atomic lease expiry, and [Galileo Override](/docs/mathematics/formula-reference#formula-galileo-override):

<div class="interactive-widget" id="playground-mempool-lab">
  <div class="pg-family-toggles">
    <label class="pg-toggle-card">
      <input type="checkbox" id="mempool-fam-gemini" checked>
      <span><strong>Gemini 4</strong> <small>Score 76 · Grounded</small></span>
    </label>
    <label class="pg-toggle-card">
      <input type="checkbox" id="mempool-fam-claude" checked>
      <span><strong>Claude 5.5</strong> <small>Score 74 · Grounded</small></span>
    </label>
    <label class="pg-toggle-card">
      <input type="checkbox" id="mempool-fam-deepseek" checked>
      <span><strong>DeepSeek-R1</strong> <small>Score 72 · Grounded</small></span>
    </label>
  </div>

  <div class="pg-mempool-slider-row">
    <label for="mempool-sybil-slider" class="widget-label">Cloned Same-Lineage Sybil Workers (Score 4, Ungrounded): <span id="mempool-sybil-val" class="widget-val">6 clones</span></label>
    <input type="range" id="mempool-sybil-slider" min="0" max="12" step="1" value="6" class="widget-slider">
  </div>

  <div class="widget-toolbar">
    <button type="button" id="mempool-lease-toggle" class="widget-btn primary">Atomic Lease Expiry (TTL 300s): ON</button>
    <button type="button" id="mempool-galileo-toggle" class="widget-btn primary">Galileo Grounded Override: ON</button>
  </div>

  <div class="pg-mempool-compare">
    <div class="widget-result-box pg-compare-card">
      <div class="widget-metric-title">Naive Raw Median</div>
      <div id="mempool-raw-score" class="widget-score-big" style="color: #f87171;">4.0</div>
      <div class="pg-compare-caption">1 worker = 1 vote (vulnerable to clones)</div>
    </div>
    <div class="widget-result-box pg-compare-card">
      <div class="widget-metric-title">Defended Mempool Consensus</div>
      <div id="mempool-final-score" class="widget-score-big" style="color: #4ade80;">74.0</div>
      <div class="pg-compare-caption">Defense delta: <strong id="mempool-delta-val">+70.0 pts</strong></div>
    </div>
  </div>

  <div class="pg-mempool-status-row">
    <span id="mempool-verdict-badge" class="verdict-tag reliable">GALILEO OVERRIDE + LINEAGE GUARD ACTIVE</span>
  </div>

  <div class="pg-terms-panel">
    <div class="widget-metric-title" style="text-align: left;">Active Model-Lineage Weight Allocation</div>
    <div id="mempool-lineage-chips" class="pg-lineage-chips"></div>
  </div>
</div>

</section>

<section class="pg-section" data-pg-category="crypto">

---

## 15. Live Read-Time & Content Attestation Estimator

Test Credence's mechanized density-aware read-time estimator directly via `computeReadTime()` from `modules/read-time.js` alongside a live W3C WebCrypto `crypto.subtle.digest()` SHA-256 content hash used for tamper-evident documentation receipts:

<div class="interactive-widget" id="playground-readtime-lab">
  <div class="filter-chip-group">
    <button type="button" id="btn-rt-preset-guide" class="filter-chip active" data-rt-preset="guide">Preset: CLI Quickstart</button>
    <button type="button" id="btn-rt-preset-math" class="filter-chip" data-rt-preset="math">Preset: Formula Spec</button>
    <button type="button" id="btn-rt-preset-essay" class="filter-chip" data-rt-preset="essay">Preset: Field Essay</button>
  </div>

  <div class="pg-rt-controls">
    <div>
      <label for="rt-persona-select" class="widget-label" style="margin-top: 0;">Target Reader Persona:</label>
      <select id="rt-persona-select" class="pg-select">
        <option value="vibe-coder">vibe-coder (230 WPM)</option>
        <option value="junior-engineer" selected>junior-engineer (195 WPM)</option>
        <option value="senior-engineer">senior-engineer (165 WPM)</option>
        <option value="domain-expert">domain-expert (135 WPM)</option>
      </select>
    </div>
    <div class="pg-rt-pill-card">
      <span class="pg-metric-label">Estimated Read Time</span>
      <strong id="rt-minutes-val" class="pg-rt-minutes">1 min</strong>
      <span id="rt-wpm-badge" class="pg-token-meta">195 WPM · junior-engineer</span>
    </div>
  </div>

  <label for="rt-markdown-input" class="widget-label">Markdown Document Body (Editable):</label>
  <textarea id="rt-markdown-input" class="widget-textarea" style="height: 135px;" placeholder="Paste Markdown with prose, fenced code, display equations, or tables..."></textarea>

  <div class="pg-rt-breakdown">
    <div class="pg-metric-card"><span class="pg-metric-label">Prose Words</span><strong id="rt-prose-words" class="pg-metric-sm">0</strong></div>
    <div class="pg-metric-card"><span class="pg-metric-label">Code Blocks</span><strong id="rt-code-blocks" class="pg-metric-sm">0</strong></div>
    <div class="pg-metric-card"><span class="pg-metric-label">Math (Blk/Inl)</span><strong id="rt-math-blocks" class="pg-metric-sm">0</strong></div>
    <div class="pg-metric-card"><span class="pg-metric-label">Table Rows</span><strong id="rt-table-rows" class="pg-metric-sm">0</strong></div>
    <div class="pg-metric-card"><span class="pg-metric-label">Figures</span><strong id="rt-images" class="pg-metric-sm">0</strong></div>
  </div>

  <div class="pg-sha-card">
    <div class="pg-sha-header">
      <span class="widget-metric-title" style="margin: 0;">Live W3C WebCrypto Content Attestation Digest (SHA-256)</span>
      <span class="pg-sha-tag">LF-Normalized</span>
    </div>
    <code id="rt-sha256-output" class="pg-sha-digest">Computing SHA-256...</code>
  </div>
</div>

</section>
