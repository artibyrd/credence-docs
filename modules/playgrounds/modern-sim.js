/**
 * Playgrounds 13-15: Astroturf Entropy Collapse, Open Epistemic Mempool & Live Read-Time/SHA-256
 * Zero-npm native ES module.
 */

import { escapeHtml } from '../formatters.js';
import { computeReadTime, READER_LEVEL_WPM } from '../read-time.js';

const ASTROTURF_THRESHOLD = 0.3;
const MATTR_WINDOW = 50;
const MATTR_SCALE = 1.1;

const DEFAULT_STOP_WORDS = new Set([
  'a', 'about', 'after', 'also', 'an', 'and', 'are', 'at', 'be', 'been', 'being', 'but', 'by', 'could',
  'did', 'do', 'does', 'for', 'from', 'had', 'has', 'have', 'in', 'into', 'is', 'it', 'its', 'more',
  'new', 'not', 'of', 'on', 'one', 'or', 'our', 'over', 'said', 'should', 'that', 'the', 'their', 'them',
  'these', 'they', 'this', 'those', 'to', 'up', 'was', 'we', 'were', 'will', 'with', 'would', 'you', 'your',
]);

const round3 = (v) => Math.round(v * 1000) / 1000;
const round1 = (v) => Math.round(v * 10) / 10;
const clamp01 = (v) => Math.min(1, Math.max(0, v));

function computeScaledMattr(tokens, uniqueCount, windowSize = MATTR_WINDOW) {
  const total = tokens.length;
  if (!total) return 0;
  const effWin = Math.max(1, windowSize);
  if (total < effWin) return Math.min(1, (uniqueCount / total) * MATTR_SCALE);

  const winCounts = new Map();
  for (let i = 0; i < effWin; i++) winCounts.set(tokens[i], (winCounts.get(tokens[i]) || 0) + 1);
  let ttrSum = winCounts.size / effWin;

  for (let i = effWin; i < total; i++) {
    const leaving = tokens[i - effWin];
    const nextLeave = (winCounts.get(leaving) || 1) - 1;
    if (nextLeave <= 0) winCounts.delete(leaving);
    else winCounts.set(leaving, nextLeave);
    winCounts.set(tokens[i], (winCounts.get(tokens[i]) || 0) + 1);
    ttrSum += winCounts.size / effWin;
  }
  return Math.min(1, (ttrSum / (total - effWin + 1)) * MATTR_SCALE);
}

/** Compute penalized Shannon topic entropy: H_pen = H_norm * (1 - C_top3) * MATTR. */
export function computeClientPenalizedEntropy(text) {
  const tokens = (String(text || '').toLowerCase().match(/\b[a-z]{3,15}\b/g) || []).filter(
    (w) => !DEFAULT_STOP_WORDS.has(w)
  );
  const total = tokens.length;
  if (!total) {
    return { hNorm: 0, cTop3: 0, mattr: 0, hPen: 0, tokenCount: 0, uniqueTokenCount: 0, topTerms: [], astroturfRisk: false };
  }

  const counts = new Map();
  for (const tok of tokens) counts.set(tok, (counts.get(tok) || 0) + 1);
  const uniqueCount = counts.size;
  const top3 = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 3);
  const cTop3Raw = clamp01(top3.reduce((acc, [, c]) => acc + c, 0) / total);

  let hNormRaw = 0;
  if (uniqueCount > 1) {
    let shannonH = 0;
    for (const c of counts.values()) shannonH -= (c / total) * Math.log2(c / total);
    hNormRaw = clamp01(shannonH / Math.log2(uniqueCount));
  }

  const mattrRaw = clamp01(computeScaledMattr(tokens, uniqueCount, MATTR_WINDOW));
  const hPen = round3(clamp01(hNormRaw * (1 - cTop3Raw) * mattrRaw));

  return {
    hNorm: round3(hNormRaw),
    cTop3: round3(cTop3Raw),
    mattr: round3(mattrRaw),
    hPen,
    tokenCount: total,
    uniqueTokenCount: uniqueCount,
    topTerms: top3.map(([term, count]) => ({ term, count, share: round3(count / total) })),
    astroturfRisk: hPen < ASTROTURF_THRESHOLD,
  };
}

function computeRawMedian(scores) {
  if (!scores.length) return 0;
  const s = [...scores].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function computeWeightedMedian(items) {
  if (!items.length) return 0;
  const sorted = [...items].sort((a, b) => a.score - b.score);
  const totalW = sorted.reduce((acc, it) => acc + it.weight, 0);
  if (totalW <= 0) return sorted[Math.floor(sorted.length / 2)].score;
  let cum = 0;
  for (const it of sorted) {
    cum += it.weight;
    if (cum + 1e-9 >= totalW / 2) return it.score;
  }
  return sorted[sorted.length - 1].score;
}

function buildLineageWeighted(votes) {
  const familyCounts = {};
  for (const v of votes) familyCounts[v.family] = (familyCounts[v.family] || 0) + 1;
  const weighted = votes.map((v) => ({ ...v, weight: 1 / (familyCounts[v.family] || 1) }));
  return { familyCounts, weighted, median: computeWeightedMedian(weighted) };
}

/** Compute raw median, 1/count_family lineage-weighted median, and Galileo Override. */
export function computeLineageWeightedConsensus(votes = [], options = {}) {
  const applyGalileo = options.applyGalileo !== false;
  const normalized = (Array.isArray(votes) ? votes : []).map((v, idx) => ({
    id: String(v?.id || `worker-${idx + 1}`),
    family: String(v?.family || 'unknown'),
    score: Number.isFinite(Number(v?.score)) ? Number(v.score) : 0,
    grounded: Boolean(v?.grounded),
    expired: Boolean(v?.expired),
  }));

  const activeVotes = normalized.filter((v) => !v.expired);
  const expiredCount = normalized.length - activeVotes.length;
  if (!activeVotes.length) {
    return {
      rawMedian: 0, lineageWeightedMedian: 0, galileoConsensus: 0, finalScore: 0, delta: 0,
      galileoOverrideApplied: false, activeCount: 0, expiredCount, groundedCount: 0,
      excludedUngroundedCount: 0, familyCounts: {}, effectiveVotes: [],
    };
  }

  const rawMedian = round1(computeRawMedian(activeVotes.map((v) => v.score)));
  const allLineage = buildLineageWeighted(activeVotes);
  const lineageWeightedMedian = round1(allLineage.median);
  const groundedVotes = activeVotes.filter((v) => v.grounded);
  const excludedUngroundedCount = activeVotes.length - groundedVotes.length;
  const hasGrounded = groundedVotes.length > 0;
  const galileoLineage = hasGrounded ? buildLineageWeighted(groundedVotes) : allLineage;
  const galileoConsensus = round1(galileoLineage.median);
  const galileoOverrideApplied = Boolean(applyGalileo && hasGrounded && excludedUngroundedCount > 0);
  const finalScore = applyGalileo && hasGrounded ? galileoConsensus : lineageWeightedMedian;
  const activeCounts = applyGalileo && hasGrounded ? galileoLineage.familyCounts : allLineage.familyCounts;

  return {
    rawMedian,
    lineageWeightedMedian,
    galileoConsensus,
    finalScore,
    delta: round1(finalScore - rawMedian),
    galileoOverrideApplied,
    activeCount: activeVotes.length,
    expiredCount,
    groundedCount: groundedVotes.length,
    excludedUngroundedCount,
    familyCounts: allLineage.familyCounts,
    effectiveVotes: normalized.map((v) => {
      const excludedByGalileo = Boolean(!v.expired && applyGalileo && hasGrounded && !v.grounded);
      const weight = v.expired || excludedByGalileo ? 0 : 1 / (activeCounts[v.family] || 1);
      return { ...v, weight: round3(weight), excludedByGalileo };
    }),
  };
}

const ENTROPY_PRESETS = {
  balanced:
    'Municipal transit authorities approved electric bus procurement across twelve suburban corridors following public comment hearings. Hydrologists released reservoir salinity measurements showing winter snowpack replenished coastal aquifers ahead of summer irrigation. School district auditors published classroom library inventory ledgers alongside teacher retention benchmarks and cafeteria nutrition tables. Grid engineers tested neighborhood battery storage inverters during autumn windstorms to prevent hospital feeder outages. Zoning commissioners reviewed mixed-income housing permits near commuter rail stations while archiving historic downtown masonry facades.',
  pizzahut:
    'Pizza Hut launches Pizza Hut stuffed crust promo deal today! Order Pizza Hut delivery with Pizza Hut coupon savings on every Pizza Hut combo. Breaking Pizza Hut special: Pizza Hut cheese crust deal gives Pizza Hut fans extra Pizza Hut slices on every Pizza Hut delivery order. Local Pizza Hut franchise celebrates Pizza Hut weekend deal with Pizza Hut wings, Pizza Hut breadsticks, and Pizza Hut coupon bundles. Readers love Pizza Hut hot delivery deals: claim your Pizza Hut coupon before tonight at participating Pizza Hut stores for Pizza Hut savings.',
  spin:
    'ApexCorp synergy growth accelerates ApexCorp synergy momentum as ApexCorp executives praise ApexCorp synergy growth roadmap. Industry watchers echo ApexCorp synergy growth while ApexCorp briefings highlight ApexCorp synergy momentum and ApexCorp synergy leadership. Regional partner notes repeat ApexCorp synergy growth milestones, emphasizing ApexCorp synergy momentum and ApexCorp synergy guidance. Syndicated bulletin confirms ApexCorp synergy growth remains central to ApexCorp synergy messaging and ApexCorp synergy value.',
};

const READTIME_PRESETS = {
  guide:
    '# Quickstart: Sovereign Epistemic Auditing\n\nRun a local audit against any article and verify its Ed25519 receipt in under a minute.\n\n```bash\ncredence audit "https://example.org/city-budget" --profile economy\ncredence verify receipt.credence.json\n```\n\n| Profile | Thinking Budget | Use Case |\n| :--- | :--- | :--- |\n| Economy | Low | High-volume feed triage |\n| Balanced | Medium | Daily investigative verification |\n| Ultra | High | Deep adversarial forensic review |',
  math:
    '# Penalized Topic Entropy & Consensus Bounds\n\nFeeds with at least five articles are quarantined when penalized topic entropy falls below 0.30.\n\n$$H_{\\text{penalized}} = H_{\\text{norm}} \\cdot (1 - C_{\\text{top3}}) \\cdot \\text{MATTR}_W$$\n\n$$N \\ge 3f + 1 \\iff f_{\\max} = \\lfloor (N - 1) / 3 \\rfloor$$\n\nWeighted medians resist extreme outlier scores while preserving verified domain authority under Galileo Override.',
  essay:
    '# Field Notes From a Cold-Start Verification Sweep\n\nEvery engineering team eventually discovers that a passing test suite can still hide stale documentation. When a release script stamps two hundred pages in four seconds without reading a single paragraph, cryptographic signatures stop measuring truth and start measuring compliance.\n\nSeparating honest body hashes from routine patch bumps restores signal. Untouched pages retain their prior verification version, while edited pages earn a fresh Ed25519 receipt only after code ground-truth and fresh-reader review converge.',
};

const $id = (id) => document.getElementById(id);

function setupEntropyLab() {
  const root = $id('playground-entropy-lab');
  if (!root) return;
  const textarea = $id('entropy-lab-input');
  const presetBtns = root.querySelectorAll('[data-entropy-preset]');

  function render() {
    if (!textarea) return;
    const res = computeClientPenalizedEntropy(textarea.value);
    const hpenEl = $id('entropy-hpen-val');
    if (hpenEl) {
      hpenEl.textContent = res.hPen.toFixed(3);
      hpenEl.style.color = !res.tokenCount ? '#94a3b8' : res.astroturfRisk ? '#f87171' : '#4ade80';
    }
    if ($id('entropy-hnorm-val')) $id('entropy-hnorm-val').textContent = res.hNorm.toFixed(3);
    if ($id('entropy-ctop3-val')) $id('entropy-ctop3-val').textContent = `${(res.cTop3 * 100).toFixed(1)}%`;
    if ($id('entropy-mattr-val')) $id('entropy-mattr-val').textContent = res.mattr.toFixed(3);
    if ($id('entropy-tokens-val')) $id('entropy-tokens-val').textContent = `${res.tokenCount} (${res.uniqueTokenCount} unique)`;
    const badgeEl = $id('entropy-verdict-badge');
    if (badgeEl) {
      badgeEl.className = !res.tokenCount ? 'verdict-tag mixed' : res.astroturfRisk ? 'verdict-tag deceptive' : 'verdict-tag reliable';
      badgeEl.textContent = !res.tokenCount ? 'AWAITING TEXT' : res.astroturfRisk ? 'ASTROTURF COLLAPSE (< 0.30 QUARANTINE)' : 'HEALTHY SEMANTIC DIVERSITY (>= 0.30)';
    }
    const meterFill = $id('entropy-meter-fill');
    if (meterFill) {
      meterFill.style.width = `${Math.min(100, Math.round(res.hPen * 100))}%`;
      meterFill.style.background = res.astroturfRisk ? '#ef4444' : res.hPen < 0.45 ? '#f59e0b' : '#10b981';
    }
    const topTermsEl = $id('entropy-top-terms');
    if (topTermsEl) {
      topTermsEl.innerHTML = !res.topTerms.length
        ? '<div class="pg-empty-hint">Paste at least a few words to compute top-3 term concentration.</div>'
        : res.topTerms.map((item) => {
            const pct = Math.min(100, Math.round(item.share * 1000) / 10);
            const cls = pct >= 12 ? 'danger' : pct >= 7 ? 'warn' : 'safe';
            return `<div class="pg-term-row"><span class="pg-term-label">${escapeHtml(item.term)} <small>(${item.count}x)</small></span><div class="pg-term-bar-track"><div class="pg-term-bar-fill ${cls}" style="width: ${pct}%;"></div></div><span class="pg-term-pct">${pct.toFixed(1)}%</span></div>`;
          }).join('');
    }
  }

  presetBtns.forEach((btn) => btn.addEventListener('click', () => {
    const key = btn.getAttribute('data-entropy-preset');
    if (key && ENTROPY_PRESETS[key] && textarea) {
      textarea.value = ENTROPY_PRESETS[key];
      presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
      render();
    }
  }));
  textarea?.addEventListener('input', () => { presetBtns.forEach((b) => b.classList.remove('active')); render(); });
  if (textarea && !textarea.value.trim()) textarea.value = ENTROPY_PRESETS.balanced;
  render();
}

function setupMempoolLab() {
  const root = $id('playground-mempool-lab');
  if (!root) return;
  const famIds = [
    ['mempool-fam-gemini', 'w-gemini', 'Gemini 4', 76],
    ['mempool-fam-claude', 'w-claude', 'Claude 5.5', 74],
    ['mempool-fam-deepseek', 'w-deepseek', 'DeepSeek-R1', 72],
  ];
  const sybilSlider = $id('mempool-sybil-slider');
  const leaseBtn = $id('mempool-lease-toggle');
  const galileoBtn = $id('mempool-galileo-toggle');
  let leaseExpiryActive = true;
  let galileoActive = true;

  function render() {
    const sybilCount = sybilSlider ? parseInt(sybilSlider.value, 10) || 0 : 6;
    if ($id('mempool-sybil-val')) $id('mempool-sybil-val').textContent = `${sybilCount} clone${sybilCount === 1 ? '' : 's'}`;

    const votes = [];
    for (const [elId, id, family, score] of famIds) {
      if ($id(elId)?.checked) votes.push({ id, family, score, grounded: true });
    }
    const expiredQuota = leaseExpiryActive ? Math.min(2, Math.floor(sybilCount / 3)) : 0;
    for (let i = 0; i < sybilCount; i++) {
      votes.push({ id: `sybil-${i + 1}`, family: 'Cloned-Sybil-Llama', score: 4, grounded: false, expired: i < expiredQuota });
    }

    const res = computeLineageWeightedConsensus(votes, { applyGalileo: galileoActive });
    if ($id('mempool-raw-score')) $id('mempool-raw-score').textContent = res.rawMedian.toFixed(1);
    const finalEl = $id('mempool-final-score');
    if (finalEl) {
      finalEl.textContent = res.finalScore.toFixed(1);
      finalEl.style.color = res.finalScore >= 50 ? '#4ade80' : '#f87171';
    }
    const deltaEl = $id('mempool-delta-val');
    if (deltaEl) {
      deltaEl.textContent = `${res.delta > 0 ? '+' : ''}${res.delta.toFixed(1)} pts`;
      deltaEl.style.color = Math.abs(res.delta) >= 20 ? '#38bdf8' : '#94a3b8';
    }
    const badgeEl = $id('mempool-verdict-badge');
    if (badgeEl) {
      if (!res.activeCount) { badgeEl.className = 'verdict-tag mixed'; badgeEl.textContent = 'NO ACTIVE WORKERS'; }
      else if (res.galileoOverrideApplied) { badgeEl.className = 'verdict-tag reliable'; badgeEl.textContent = 'GALILEO OVERRIDE + LINEAGE GUARD ACTIVE'; }
      else if (res.finalScore >= 50) { badgeEl.className = 'verdict-tag reliable'; badgeEl.textContent = 'LINEAGE QUORUM HELD'; }
      else { badgeEl.className = 'verdict-tag deceptive'; badgeEl.textContent = 'SYBIL CARTEL CAPTURE RISK'; }
    }
    const chipsEl = $id('mempool-lineage-chips');
    if (chipsEl) {
      const grouped = new Map();
      for (const v of res.effectiveVotes) {
        const state = v.expired ? 'expired' : v.excludedByGalileo ? 'excluded' : v.grounded ? 'honest' : 'sybil';
        const cur = grouped.get(`${v.family}|${state}`) || { ...v, state, count: 0, totalWeight: 0 };
        cur.count += 1;
        cur.totalWeight += v.weight;
        grouped.set(`${v.family}|${state}`, cur);
      }
      chipsEl.innerHTML = Array.from(grouped.values()).map((e) => {
        const meta = e.expired ? 'Lease Expired (TTL 300s)' : e.excludedByGalileo ? 'Excluded (Ungrounded)' : `w=${e.weight.toFixed(2)} ea · Σ=${e.totalWeight.toFixed(2)}`;
        return `<span class="pg-lineage-chip ${e.state}"><strong>${escapeHtml(e.family)}</strong> ×${e.count} <span class="pg-chip-meta">score ${e.score} · ${escapeHtml(meta)}</span></span>`;
      }).join('');
    }
  }

  famIds.forEach(([elId]) => $id(elId)?.addEventListener('change', render));
  sybilSlider?.addEventListener('input', render);
  leaseBtn?.addEventListener('click', () => {
    leaseExpiryActive = !leaseExpiryActive;
    leaseBtn.classList.toggle('primary', leaseExpiryActive);
    leaseBtn.textContent = `Atomic Lease Expiry (TTL 300s): ${leaseExpiryActive ? 'ON' : 'OFF'}`;
    render();
  });
  galileoBtn?.addEventListener('click', () => {
    galileoActive = !galileoActive;
    galileoBtn.classList.toggle('primary', galileoActive);
    galileoBtn.textContent = `Galileo Grounded Override: ${galileoActive ? 'ON' : 'OFF'}`;
    render();
  });
  render();
}

async function computeSha256Hex(text) {
  const normalized = String(text || '').replace(/\r\n/g, '\n');
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(normalized));
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return 'WebCrypto crypto.subtle unavailable in this context';
}

function setupReadTimeLab() {
  const root = $id('playground-readtime-lab');
  if (!root) return;
  const personaSelect = $id('rt-persona-select');
  const textarea = $id('rt-markdown-input');
  const shaEl = $id('rt-sha256-output');
  const presetBtns = root.querySelectorAll('[data-rt-preset]');
  let digestSeq = 0;

  function render() {
    if (!textarea) return;
    const persona = personaSelect ? personaSelect.value : 'junior-engineer';
    const body = textarea.value;
    const rt = computeReadTime(body, 'docs/playground-sample.md', { reader_level: persona });
    if ($id('rt-minutes-val')) $id('rt-minutes-val').textContent = `${rt.minutes} min`;
    if ($id('rt-wpm-badge')) $id('rt-wpm-badge').textContent = `${READER_LEVEL_WPM[rt.readerLevel] || 165} WPM · ${rt.readerLevel}`;
    if ($id('rt-prose-words')) $id('rt-prose-words').textContent = String(rt.proseWords);
    if ($id('rt-code-blocks')) $id('rt-code-blocks').textContent = `${rt.codeBlocks} (${rt.codeWords}w)`;
    if ($id('rt-math-blocks')) $id('rt-math-blocks').textContent = `${rt.mathBlocks} blk / ${rt.inlineMathCount} inl`;
    if ($id('rt-table-rows')) $id('rt-table-rows').textContent = String(rt.tableRows);
    if ($id('rt-images')) $id('rt-images').textContent = String(rt.images);

    const seq = ++digestSeq;
    computeSha256Hex(body).then((hex) => { if (seq === digestSeq && shaEl) shaEl.textContent = hex; });
  }

  presetBtns.forEach((btn) => btn.addEventListener('click', () => {
    const key = btn.getAttribute('data-rt-preset');
    if (key && READTIME_PRESETS[key] && textarea) {
      textarea.value = READTIME_PRESETS[key];
      presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
      render();
    }
  }));
  personaSelect?.addEventListener('change', render);
  textarea?.addEventListener('input', () => { presetBtns.forEach((b) => b.classList.remove('active')); render(); });
  if (textarea && !textarea.value.trim()) textarea.value = READTIME_PRESETS.guide;
  render();
}

export function setupModernPlaygroundWidgets() {
  setupEntropyLab();
  setupMempoolLab();
  setupReadTimeLab();
}
