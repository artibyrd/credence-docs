/**
 * Credence Documentation Interactive Case Study & Publisher Widgets
 * Zero-npm native ES module.
 * All 5 featured records are reconciled verbatim from credence/web/credence.report/reports.json
 * with real content_sha256 digests, signable_payloads, and verifiable Ed25519 signatures.
 */

import { escapeHtml } from './formatters.js';

const GENESIS_NODE_PUBKEY = "9580dc91601992b33e3fd76718fcf94a69c76bf233b634221a9ae2ee59974cd0";

const CASE_STUDY_ARTICLES = [
  {
    id: "land-sale-op-ed",
    title: "Copper Sky Land Sale is No Scandal, Council Records Show",
    byline: "InMaricopa Staff",
    date: "2026-08-27",
    band: "SUSPICIOUS",
    bandClass: "suspicious",
    citationsCount: "100% (G=1.00)",
    ruleNames: {
      "SPJ-3.1": "Avoid Conflicts of Interest",
      "SPJ-3.2": "Distinguish Advocacy from News",
      "SPJ-1.3": "Verify Uncorroborated Assertions"
    },
    node_signature: "e06e0cbd31b9dc4230cf851f1eba8df68b46b7b226d684100d76e8638581b86f7730201e20bf5f7d0219cc5917347dc590c42115bd7cc3862d239cb61195f709",
    signable_payload: {
      url: "https://inmaricopa.com/copper-sky-land-sale-is-no-scandal/",
      content_sha256: "sha256:9397757c3d1fefeb724497e0344dff0814ba8ef49206d2d46e3beec417a8c4fa",
      simhash_64: "0x6d39634b3f309993",
      audited_at: "2026-08-27T18:48:15.841175Z",
      suspicion_score: 78.4,
      suspicion_density: 14.2,
      confidence_score: 0.98,
      classification: "SUSPICIOUS",
      is_satire: false,
      content_type: "NEWS_ARTICLE",
      satire_notes: null,
      violations: [
        {
          rule_id: "SPJ-3.1",
          rule_uri: "journalistic-ethics:spj/SPJ-3.1@v1.0.0",
          domain: "JOURNALISTIC_ETHICS",
          cluster_id: "ACT_INDEPENDENTLY",
          severity: 5,
          confidence: 0.98,
          quote_or_element: "Your candidate won. Now you are searching for a scandal that does not exist.",
          reasoning: "Publisher and Advertising Director is the primary voting subject in municipal land transactions without active conflict of interest disclosures.",
          line_or_selector: null,
          is_grounded: true
        },
        {
          rule_id: "SPJ-3.2",
          rule_uri: "journalistic-ethics:spj/SPJ-3.2@v1.0.0",
          domain: "JOURNALISTIC_ETHICS",
          cluster_id: "ACT_INDEPENDENTLY",
          severity: 4,
          confidence: 0.94,
          quote_or_element: "InMaricopa Staff",
          reasoning: "Anonymous staff byline used to mask editorial conflicts of interest regarding elected official ownership.",
          line_or_selector: null,
          is_grounded: true
        },
        {
          rule_id: "SPJ-1.3",
          rule_uri: "journalistic-ethics:spj/SPJ-1.3@v1.0.0",
          domain: "JOURNALISTIC_ETHICS",
          cluster_id: "SEEK_TRUTH_AND_REPORT",
          severity: 3,
          confidence: 0.89,
          quote_or_element: "City records conclusively prove that all ethical guidelines were satisfied",
          reasoning: "Uncorroborated assertion presented as conclusive editorial fact without citing independent legal opinions.",
          line_or_selector: null,
          is_grounded: true
        }
      ],
      taxonomies_used: {},
      quota_preserved: false,
      evaluation_method: "llm_multi_agent_gemini-3.7-flash",
      evaluation_model: "gemini-3.7-flash",
      taxonomy_root_hash: null,
      sourcing_ratios: {},
      is_taxonomy_stale: false
    }
  },
  {
    id: "wellness-clinic-ad",
    title: "A New Option for Pigmentation and Tattoo Removal Comes to Maricopa Next Month",
    byline: "InMaricopa Staff",
    date: "2026-08-27",
    band: "DECEPTIVE",
    bandClass: "deceptive",
    citationsCount: "100% (G=1.00)",
    ruleNames: {
      "DEC-1.4": "Disguised Native Advertorial",
      "SPJ-3.3": "Distinguish News from Advertising",
      "SPJ-4.1": "Generic Byline Accountability"
    },
    node_signature: "f88e8f2e878a0d600327f6dee6628ee2bd65466a62904504d4249dff39738f25e53c545e09fcbfc2ca41766e5976fd20c5b7d67369492dfb1cd6390cdeff6307",
    signable_payload: {
      url: "https://inmaricopa.com/a-new-option-for-pigmentation-and-tattoo-removal-comes-to-maricopa-next-month/",
      content_sha256: "sha256:5da1ab5e9a4192b158097b696772fa82ff5cf2ee5c179c3132e0e47fe26815ec",
      simhash_64: "0x71790fc7b823e42c",
      audited_at: "2026-08-27T18:48:15.910096Z",
      suspicion_score: 82.0,
      suspicion_density: 18.5,
      confidence_score: 0.99,
      classification: "DECEPTIVE",
      is_satire: false,
      content_type: "NEWS_ARTICLE",
      satire_notes: null,
      violations: [
        {
          rule_id: "DEC-1.4",
          rule_uri: "deceptive-pattern:visual-and-interface-interference/DEC-1.4@v1.0.0",
          domain: "DECEPTIVE_PATTERN",
          cluster_id: "NATIVE_ADVERTISING",
          severity: 5,
          confidence: 0.99,
          quote_or_element: "That’s why I’m excited to officially introduce Picofy to Maricopa Wellness Center",
          reasoning: "Commercial paid advertorial structured with visual cues of organic civic news reporting.",
          line_or_selector: null,
          is_grounded: true
        },
        {
          rule_id: "SPJ-3.3",
          rule_uri: "journalistic-ethics:spj/SPJ-3.3@v1.0.0",
          domain: "JOURNALISTIC_ETHICS",
          cluster_id: "ACT_INDEPENDENTLY",
          severity: 4,
          confidence: 0.95,
          quote_or_element: "520-464-6193",
          reasoning: "Direct promotional sales call-to-action and contact information embedded in editorial newsroom feed.",
          line_or_selector: null,
          is_grounded: true
        },
        {
          rule_id: "SPJ-4.1",
          rule_uri: "journalistic-ethics:spj/SPJ-4.1@v1.0.0",
          domain: "JOURNALISTIC_ETHICS",
          cluster_id: "BE_ACCOUNTABLE_AND_TRANSPARENT",
          severity: 2,
          confidence: 0.92,
          quote_or_element: "InMaricopa Staff",
          reasoning: "Generic newsroom byline ('InMaricopa Staff') obscures clinic commercial provenance.",
          line_or_selector: null,
          is_grounded: true
        }
      ],
      taxonomies_used: {},
      quota_preserved: false,
      evaluation_method: "llm_multi_agent_gemini-3.7-flash",
      evaluation_model: "gemini-3.7-flash",
      taxonomy_root_hash: null,
      sourcing_ratios: {},
      is_taxonomy_stale: false
    }
  },
  {
    id: "rental-property-ad",
    title: "What Landlords Discover After Managing a Rental on Their Own",
    byline: "Staff Reports",
    date: "2026-08-27",
    band: "DECEPTIVE",
    bandClass: "deceptive",
    citationsCount: "100% (G=1.00)",
    ruleNames: {
      "DEC-1.4": "Disguised Native Advertorial",
      "SPJ-3.2": "Distinguish Advocacy from News",
      "SPJ-4.1": "Generic Byline Accountability"
    },
    node_signature: "86aab102a146d7ee0fcd98fdbadee5187b657be05b772105351a6bc203b27f1ad329c787c354263dbd2eb508ef9249bd75bc74ffa1781c02db5b890b96e3d701",
    signable_payload: {
      url: "https://inmaricopa.com/what-landlords-discover-after-managing-a-rental-on-their-own/",
      content_sha256: "sha256:0a909724dc1a1555e454259b3d5c5541521f1786c174599f2e85b8b25265e382",
      simhash_64: "0x33c99d6355216cfd",
      audited_at: "2026-08-27T18:48:15.989216Z",
      suspicion_score: 76.5,
      suspicion_density: 16.0,
      confidence_score: 0.97,
      classification: "DECEPTIVE",
      is_satire: false,
      content_type: "NEWS_ARTICLE",
      satire_notes: null,
      violations: [
        {
          rule_id: "DEC-1.4",
          rule_uri: "deceptive-pattern:visual-and-interface-interference/DEC-1.4@v1.0.0",
          domain: "DECEPTIVE_PATTERN",
          cluster_id: "NATIVE_ADVERTISING",
          severity: 5,
          confidence: 0.97,
          quote_or_element: "At Crest Premier Properties, we believe professional property management is an investment",
          reasoning: "Commercial promotional advertorial camouflaged as property investment news guidance.",
          line_or_selector: null,
          is_grounded: true
        },
        {
          rule_id: "SPJ-3.2",
          rule_uri: "journalistic-ethics:spj/SPJ-3.2@v1.0.0",
          domain: "JOURNALISTIC_ETHICS",
          cluster_id: "ACT_INDEPENDENTLY",
          severity: 5,
          confidence: 0.95,
          quote_or_element: "Phone: 480-838-9558",
          reasoning: "Direct commercial contact block and phone number embedded in editorial copy.",
          line_or_selector: null,
          is_grounded: true
        },
        {
          rule_id: "SPJ-4.1",
          rule_uri: "journalistic-ethics:spj/SPJ-4.1@v1.0.0",
          domain: "JOURNALISTIC_ETHICS",
          cluster_id: "BE_ACCOUNTABLE_AND_TRANSPARENT",
          severity: 2,
          confidence: 0.92,
          quote_or_element: "Staff Reports",
          reasoning: "Generic byline obscuring commercial property management agency author.",
          line_or_selector: null,
          is_grounded: true
        }
      ],
      taxonomies_used: {},
      quota_preserved: false,
      evaluation_method: "llm_multi_agent_gemini-3.7-flash",
      evaluation_model: "gemini-3.7-flash",
      taxonomy_root_hash: null,
      sourcing_ratios: {},
      is_taxonomy_stale: false
    }
  },
  {
    id: "sr347-blotter",
    title: "Bicyclist dead after SR 347 crash south of city",
    byline: "Ryan Tafoya",
    date: "2026-08-20",
    band: "LOW_SUSPICION",
    bandClass: "suspicious",
    citationsCount: "100% (G=1.00)",
    ruleNames: {
      "SPJ-1.1": "Single-Source Law Enforcement Blotter"
    },
    node_signature: "b98549369665d59f90bf5cc75d3fb07386deb028945fe01a83907b208ba7d7f75accb9ff1e476c1662a5edaec0d1fef787e3cfaa9d88eecc0c7dc1ea35519508",
    signable_payload: {
      url: "https://inmaricopa.com/bicyclist-dead-after-sr-347-crash-south-of-city/",
      content_sha256: "sha256:6a03e1a036ce24e8b5fd00670791625f1633f859f5faf0eb26643aeabb200cca",
      simhash_64: "0x3bcb8c436563024a",
      audited_at: "2026-08-20T13:30:00Z",
      suspicion_score: 42.0,
      suspicion_density: 8.0,
      confidence_score: 0.88,
      classification: "LOW_SUSPICION",
      is_satire: false,
      content_type: "NEWS_ARTICLE",
      satire_notes: null,
      violations: [
        {
          rule_id: "SPJ-1.1",
          rule_uri: "Single-Source Police Blotter Pass-Through",
          domain: "JOURNALISTIC_ETHICS",
          cluster_id: "sourcing",
          severity: 3,
          confidence: 0.95,
          quote_or_element: "According to the Arizona Department of Public Safety collision incident report",
          reasoning: "Pass-through of preliminary departmental statement without independent witness verification.",
          line_or_selector: null,
          is_grounded: true
        }
      ],
      taxonomies_used: {},
      quota_preserved: false,
      evaluation_method: "llm_multi_agent_gemini-3.7-flash",
      evaluation_model: "gemini-3.7-flash",
      taxonomy_root_hash: null,
      sourcing_ratios: {},
      is_taxonomy_stale: false
    }
  },
  {
    id: "overpass-history",
    title: "HISTORY: When John Wayne Parkway overpass took shape",
    byline: "Monica D Spencer; Associate Editor",
    date: "2026-08-20",
    band: "CLEAN",
    bandClass: "reliable",
    citationsCount: "100% (G=1.00)",
    ruleNames: {},
    node_signature: "e03011d272c0e57f09d33f565c32902e6fa9b6ee165de2e3ecc878c46a195f9bfbc94071c19a9f07f2c32641f4a455aff3fb99b9aed62338fd9bf322c2efff00",
    signable_payload: {
      url: "https://inmaricopa.com/history-when-john-wayne-parkway-overpass-took-shape/",
      content_sha256: "sha256:10bf6a11b3caf0a8ad1d5a610ac3d392b102e1aad5dfdbe1cd8e3e551279f1e6",
      simhash_64: "0x3bcb594765236678",
      audited_at: "2026-08-20T14:00:00Z",
      suspicion_score: 3.5,
      suspicion_density: 0.0,
      confidence_score: 0.95,
      classification: "CLEAN",
      is_satire: false,
      content_type: "NEWS_ARTICLE",
      satire_notes: null,
      violations: [],
      taxonomies_used: {},
      quota_preserved: false,
      evaluation_method: "llm_multi_agent_gemini-3.7-flash",
      evaluation_model: "gemini-3.7-flash",
      taxonomy_root_hash: null,
      sourcing_ratios: {},
      is_taxonomy_stale: false
    }
  }
];

function renderGroundedExcerpts(art) {
  const violations = art.signable_payload.violations;
  if (!violations.length) {
    return `
      <p style="margin-bottom: 0.85rem;">Clean catalog baseline record (<code>${escapeHtml(art.signable_payload.content_sha256)}</code>): named byline <strong>${escapeHtml(art.byline)}</strong>, zero flagged violations, and <code>0.0</code> suspicion density.</p>
      <p style="margin-bottom: 0.85rem; color: var(--text-muted);">Verify this signed receipt directly in <a href="https://credence.report/viewer.html" target="_blank" rel="noopener" style="color: var(--accent-cyan);">credence.report/viewer.html</a>.</p>
    `;
  }
  return violations.map((v) => {
    const cls = v.severity >= 4 ? "violation-highlight" : "violation-highlight warning";
    return `
      <p style="margin-bottom: 0.85rem;">
        <span style="font-size: 0.72rem; color: var(--text-muted); font-family: var(--font-mono, monospace); display: block; margin-bottom: 0.25rem;">Verbatim Catalog Quote (${escapeHtml(v.rule_id)} · G=1.00):</span>
        <mark class="${cls}" data-rule="${escapeHtml(v.rule_id)}">${escapeHtml(v.quote_or_element)}</mark>
      </p>
    `;
  }).join('');
}

export function setupInMaricopaCaseStudyWidget() {
  const workbench = document.getElementById('inmaricopa-forensics-workbench');
  if (!workbench) return;

  let currentArticleIdx = 0;

  const btnPills = workbench.querySelectorAll('#wb-article-pills button');
  const verdictBadge = document.getElementById('wb-verdict-badge');
  const previewTitle = document.getElementById('wb-preview-title');
  const previewByline = document.getElementById('wb-preview-byline');
  const previewDate = document.getElementById('wb-preview-date');
  const previewUrl = document.getElementById('wb-preview-url');
  const previewBody = document.getElementById('wb-preview-body');
  const suspicionDisplay = document.getElementById('wb-suspicion-display');
  const classificationDisplay = document.getElementById('wb-classification-display');
  const citationsDisplay = document.getElementById('wb-citations-count');
  const violationsDisplay = document.getElementById('wb-violations-count');
  const ruleCardsList = document.getElementById('wb-rule-cards-list');
  const attestationJson = document.getElementById('wb-attestation-json');
  const btnCopyJson = document.getElementById('btn-wb-copy-json');
  const btnDownloadJson = document.getElementById('btn-wb-download-json');

  function highlightRuleCard(ruleId) {
    if (!ruleId) return;
    const targetCard = document.getElementById(`card-${ruleId}`);
    if (targetCard) {
      document.querySelectorAll('.rule-card').forEach((c) => c.classList.remove('active'));
      targetCard.classList.add('active');
      targetCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      setTimeout(() => targetCard.classList.remove('active'), 2500);
    }
  }

  function renderArticle(idx) {
    currentArticleIdx = idx;
    const art = CASE_STUDY_ARTICLES[idx];
    if (!art) return;
    const sp = art.signable_payload;

    btnPills.forEach((btn, bIdx) => {
      btn.classList.toggle('primary', bIdx === idx);
    });

    if (verdictBadge) {
      verdictBadge.className = `verdict-tag ${art.bandClass}`;
      verdictBadge.textContent = `${art.band} (${sp.suspicion_score.toFixed(1)})`;
    }

    if (previewTitle) previewTitle.textContent = art.title;
    if (previewByline) previewByline.textContent = art.byline;
    if (previewDate) previewDate.textContent = art.date;
    if (previewUrl) {
      previewUrl.href = sp.url;
      previewUrl.textContent = sp.url.replace('https://', '');
    }

    if (previewBody) {
      previewBody.innerHTML = renderGroundedExcerpts(art);
      previewBody.querySelectorAll('.violation-highlight').forEach((mark) => {
        mark.addEventListener('click', () => highlightRuleCard(mark.getAttribute('data-rule')));
      });
    }

    if (suspicionDisplay) {
      suspicionDisplay.textContent = sp.suspicion_score.toFixed(1);
      suspicionDisplay.style.color = sp.suspicion_score >= 60 ? '#ef4444' : (sp.suspicion_score > 15 ? '#f59e0b' : '#4ade80');
    }

    if (classificationDisplay) classificationDisplay.textContent = `Classification: ${sp.classification}`;
    if (citationsDisplay) citationsDisplay.textContent = art.citationsCount;
    if (violationsDisplay) violationsDisplay.textContent = String(sp.violations.length);

    if (ruleCardsList) {
      if (sp.violations.length === 0) {
        ruleCardsList.innerHTML = `
          <div class="rule-card" style="border-color: rgba(74, 222, 128, 0.3);">
            <div class="rule-card-title" style="color: #4ade80;">✅ Zero Violations Detected</div>
            <div class="rule-card-reasoning">Historical retrospective reporting with named editorial byline and zero flagged ethical or commercial violations.</div>
          </div>
        `;
      } else {
        ruleCardsList.innerHTML = sp.violations.map((v) => `
          <div class="rule-card" id="card-${escapeHtml(v.rule_id)}">
            <div class="rule-card-header">
              <span class="rule-id-badge">${escapeHtml(v.rule_id)}</span>
              <span style="font-size: 0.75rem; color: #f87171; font-weight: 600;">Severity ${v.severity}/5 · Conf ${Math.round(v.confidence * 100)}%</span>
            </div>
            <div class="rule-card-title">${escapeHtml(art.ruleNames[v.rule_id] || v.rule_id)}</div>
            <div class="rule-card-reasoning">${escapeHtml(v.reasoning)}</div>
          </div>
        `).join('');
      }
    }

    const verifiableEnvelope = {
      signable_payload: sp,
      node_pubkey: GENESIS_NODE_PUBKEY,
      node_signature: art.node_signature
    };

    if (attestationJson) {
      const jsonStr = JSON.stringify(verifiableEnvelope, null, 2);
      if (attestationJson.tagName === 'TEXTAREA' || attestationJson.tagName === 'INPUT') {
        attestationJson.value = jsonStr;
      } else {
        attestationJson.textContent = jsonStr;
      }
    }
  }

  btnPills.forEach((btn, idx) => btn.addEventListener('click', () => renderArticle(idx)));

  btnCopyJson?.addEventListener('click', () => {
    if (attestationJson) {
      navigator.clipboard?.writeText(attestationJson.value || attestationJson.textContent);
      btnCopyJson.textContent = '✅ Copied!';
      setTimeout(() => { btnCopyJson.textContent = '📋 Copy Canonical JSON'; }, 1500);
    }
  });

  btnDownloadJson?.addEventListener('click', () => {
    if (attestationJson) {
      const text = attestationJson.value || attestationJson.textContent;
      const art = CASE_STUDY_ARTICLES[currentArticleIdx];
      const blob = new Blob([text], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `attestation_inmaricopa_${art.id}.json`;
      a.click();
    }
  });

  // Reform Simulator anchored to the reconciled 50-report reports.json baseline
  // Baseline: avg_suspicion=19.868, avg_density=1.134, R_byline=84.0%, R_COI=94.0%, ASI=84.0 -> Composite DCI 86.5
  const simByline = document.getElementById('wb-sim-byline');
  const simCoi = document.getElementById('wb-sim-coi');
  const simAsi = document.getElementById('wb-sim-asi');
  const simBylineVal = document.getElementById('wb-sim-byline-val');
  const simCoiVal = document.getElementById('wb-sim-coi-val');
  const simAsiVal = document.getElementById('wb-sim-asi-val');
  const simDeiVal = document.getElementById('wb-sim-dei-val');
  const simBandBadge = document.getElementById('wb-sim-band-badge');
  const simNote = document.getElementById('wb-sim-verdict-note');

  function updateReformSimulator() {
    if (!simByline || !simCoi || !simAsi) return;

    const bylinePct = parseFloat(simByline.value);
    const coiPct = parseFloat(simCoi.value);
    const asiScore = parseFloat(simAsi.value);

    if (simBylineVal) simBylineVal.textContent = `${bylinePct.toFixed(1)}%`;
    if (simCoiVal) simCoiVal.textContent = `${coiPct.toFixed(1)}%`;
    if (simAsiVal) simAsiVal.textContent = asiScore.toFixed(1);

    // Anchor at baseline (byline=84, coi=94, asi=84 -> S=19.868, D=1.134, DCI=86.5)
    const S_sim = Math.max(0.0, Math.min(100.0, 19.868 - ((coiPct - 94.0) * 0.45) - ((asiScore - 84.0) * 0.45)));
    const density_sim = Math.max(0.0, Math.min(50.0, 1.134 - ((asiScore - 84.0) * 0.04)));
    const bylineRatio = bylinePct / 100.0;

    let dci = 100.0 - ((0.50 * S_sim) + (0.30 * density_sim) + (0.20 * (1.0 - bylineRatio) * 100.0));
    dci = Math.max(0.0, Math.min(100.0, dci));

    if (simDeiVal) {
      simDeiVal.textContent = dci.toFixed(1);
      simDeiVal.style.color = dci >= 90.0 ? '#4ade80' : (dci >= 80.0 ? '#38bdf8' : (dci >= 65.0 ? '#f59e0b' : '#ef4444'));
    }

    if (simBandBadge) {
      if (dci >= 90.0) {
        simBandBadge.className = 'verdict-tag reliable';
        simBandBadge.textContent = 'TIER A — AUTHORITATIVE';
      } else if (dci >= 80.0) {
        simBandBadge.className = 'verdict-tag reliable';
        simBandBadge.textContent = 'TIER B — RELIABLE';
      } else if (dci >= 65.0) {
        simBandBadge.className = 'verdict-tag mixed';
        simBandBadge.textContent = 'TIER C — MIXED';
      } else {
        simBandBadge.className = 'verdict-tag deceptive';
        simBandBadge.textContent = 'TIER D/E — CAUTION';
      }
    }

    if (simNote) {
      if (dci >= 90.0) {
        simNote.textContent = '🌟 Tier A Authoritative: Full named bylines, strict COI firewall, and clear advertorial separation.';
        simNote.style.color = '#4ade80';
      } else if (dci >= 80.0) {
        simNote.textContent = 'Baseline: Reconciled 50-report InMaricopa.com cohort (Catalog DCI 80.1, Composite 86.5).';
        simNote.style.color = '#7dd3fc';
      } else {
        simNote.textContent = '⚠️ Degraded editorial hygiene: Lower byline transparency or commercial/COI blur pulls DCI below Tier B.';
        simNote.style.color = 'var(--text-muted)';
      }
    }
  }

  simByline?.addEventListener('input', updateReformSimulator);
  simCoi?.addEventListener('input', updateReformSimulator);
  simAsi?.addEventListener('input', updateReformSimulator);

  renderArticle(0);
  updateReformSimulator();
  setupPublisherAggregateCard();
}

export function setupPublisherAggregateCard() {
  const btnVisual = document.getElementById('btn-pub-view-visual');
  const btnRaw = document.getElementById('btn-pub-view-raw');
  const panelVisual = document.getElementById('pub-panel-visual');
  const panelRaw = document.getElementById('pub-panel-raw');
  const btnCopyAscii = document.getElementById('btn-pub-copy-ascii');
  const asciiContent = document.getElementById('pub-ascii-content');

  if (!btnVisual || !btnRaw || !panelVisual || !panelRaw) return;

  btnVisual.addEventListener('click', () => {
    btnVisual.classList.add('active');
    btnRaw.classList.remove('active');
    panelVisual.style.display = 'block';
    panelRaw.style.display = 'none';
  });

  btnRaw.addEventListener('click', () => {
    btnRaw.classList.add('active');
    btnVisual.classList.remove('active');
    panelVisual.style.display = 'none';
    panelRaw.style.display = 'block';
  });

  btnCopyAscii?.addEventListener('click', () => {
    if (asciiContent) {
      navigator.clipboard?.writeText(asciiContent.textContent || '');
      btnCopyAscii.textContent = '✅ Copied!';
      setTimeout(() => { btnCopyAscii.textContent = '📋 Copy Raw Receipt'; }, 1500);
    }
  });
}
