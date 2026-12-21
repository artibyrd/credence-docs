/**
 * Credence Documentation Homepage Hub (V2 Hybrid)
 * Blueprint-Mesh Split Evidence Hero + Illustrated Spotlight Strip +
 * Full-Width 4-Tab Interactive Launchpad + Filterable Ruled Section Directory.
 * Zero-npm native ES module — zero hardcoded doc counts.
 */

import { DOCS_REGISTRY } from '../app.js';
import { NAV_SECTIONS } from './nav.js';
import { getCleanRelativePath, getBlogBaseUrl } from './router.js';
import { escapeHtml } from './formatters.js';

const RECEIPT_EXAMPLES = [
  {
    id: 'bias',
    tab: 'Flagged Claim',
    badge: 'LOW SUSPICION',
    tone: 'amber',
    rule: 'SPJ-1.1 · UNNAMED SOURCE (VERBATIM MATCH)',
    quote: '"Insiders familiar with the deal say approval is already guaranteed."',
    quoted: '100%',
    score: '24.8',
    entropy: '0.82',
    hash: 'sha256:9f4c…e81a',
  },
  {
    id: 'clean',
    tab: 'Clean Reporting',
    badge: 'CLEAN · VERIFIED',
    tone: 'green',
    rule: 'VERIFIED BYLINE & NAMED PRIMARY SOURCES',
    quote: '"Court filings (Case 26-CV-0419) confirm all three bidders submitted audited financials."',
    quoted: '100%',
    score: '4.2',
    entropy: '0.91',
    hash: 'sha256:3b12…c04d',
  },
  {
    id: 'astroturf',
    tab: 'Astroturf Feed',
    badge: 'QUARANTINED',
    tone: 'rose',
    rule: 'ASTROTURF ENTROPY COLLAPSE (< 0.30)',
    quote: '"Sixteen syndicated posts promote the same unnamed sponsor without disclosure."',
    quoted: '100%',
    score: '78.5',
    entropy: '0.19',
    hash: 'sha256:e71a…44b2',
  },
];

const ROLE_PATHS = [
  {
    id: 'vibe',
    tone: 'cyan',
    icon: '⚡',
    title: 'No-Code / AI Assistant',
    level: 'Beginner · Vibe Coder',
    desc: 'Give Claude Desktop, Cursor, or Antigravity a live fact-checking brake, or explore the browser demos with zero setup.',
    snippetLabel: 'Claude / Cursor MCP Config',
    snippet: `{
  "mcpServers": {
    "credence": {
      "command": "uvx",
      "args": ["credence", "mcp"]
    }
  }
}`,
    links: [
      { id: 'docs/quickstart-mcp', label: '60-Second FastMCP Quickstart' },
      { id: 'docs/intro', label: 'Introduction & Overview' },
      { id: 'docs/playground', label: 'Interactive Browser Playgrounds' },
    ],
  },
  {
    id: 'dev',
    tone: 'green',
    icon: '💻',
    title: 'Developer & Builder',
    level: 'Junior–Mid Engineer',
    desc: 'Audit articles from your terminal, volunteer spare compute, wire CI pull-request gates, and author custom YAML rulebooks.',
    snippetLabel: 'Terminal Audit (CLI)',
    snippet: `$ credence audit https://example.com/article --full

Verdict: LOW_SUSPICION (24.8) · Grounded Quotes: 2/2 (100%)
  • SPJ-1.1  Unnamed source claim -> "officials familiar with..."
  • DEC-1.2  Undisclosed promo    -> "sponsored partner update"`,
    links: [
      { id: 'docs/walkthroughs/01-auditing-webpages-and-text', label: 'Auditing Webpages & Text' },
      { id: 'docs/quickstart-worker', label: 'Volunteer Worker Quickstart' },
      { id: 'docs/integrations/cli-scripting-guide', label: 'CLI Automation & Scripting' },
      { id: 'docs/cookbooks/taxonomy-engineering', label: 'Taxonomy Engineering 101' },
    ],
  },
  {
    id: 'ops',
    tone: 'amber',
    icon: '🏗️',
    title: 'Operator & Self-Hoster',
    level: 'Senior Engineer · SRE',
    desc: 'Deploy your own independent Credence node on Docker, Kubernetes, Raspberry Pi, or scale-to-zero Cloud Run with full key control.',
    snippetLabel: 'Self-Hosted Sovereign Node',
    snippet: `$ git clone https://github.com/artibyrd/credence
$ docker compose up -d
$ credence germinate --burst 3
✓ Ed25519 keypair minted · Peer mesh active`,
    links: [
      { id: 'docs/quickstart-node', label: 'Sovereign Node Quickstart' },
      { id: 'docs/operations/deployment-prerequisites', label: 'Deployment Prerequisites' },
      { id: 'docs/operations/docker-compose-quickstart', label: 'Docker Compose Quickstart' },
      { id: 'docs/deployment-cloudrun', label: 'GCP Cloud Run Deployment' },
    ],
  },
  {
    id: 'research',
    tone: 'purple',
    icon: '🔬',
    title: 'Researcher & Cryptographer',
    level: 'Domain Expert',
    desc: 'Inspect live scoring equations, multi-node consensus proofs, adversarial threat matrices, and The Invariant Bible.',
    snippetLabel: 'Live Scoring & Consensus Formulas',
    snippet: `S_cal  = 100 · (1 - e^(-S_raw / 12.0))
G      = C_grounded / C_total            (target 1.00)
H_pen  = H_norm · (1 - C_top3) · MATTR   (< 0.30 flags astroturf)
Quorum : N >= 3f + 1                     (Byzantine tolerance)`,
    links: [
      { id: 'docs/mathematics/formula-reference', label: 'Canonical Formula Reference' },
      { id: 'docs/protocols/scoring', label: 'Scoring & Saturation Math' },
      { id: 'docs/protocols/mesh-protocol', label: 'P2P Mesh & Consensus' },
      { id: 'docs/invariants', label: 'The Invariant Bible' },
    ],
  },
];

const QUICK_UTILITIES = [
  { id: 'docs/mathematics/formula-reference', icon: '∑', label: 'Formula Reference' },
  { id: 'blog/conflict-of-pun-terest', icon: '⭐', label: 'Featured Case Study' },
  { id: 'docs/topic-index', icon: '🗂️', label: 'Topic Index' },
  { id: 'docs/sitemap', icon: '🗺️', label: 'Master Sitemap' },
  { id: 'docs/feature-parity', icon: '⚖️', label: 'Feature Parity' },
  { id: 'docs/changelog', icon: '📋', label: 'Changelog' },
  { id: 'docs/roadmap', icon: '🧭', label: 'Roadmap' },
];

function buildDocLookup() {
  const byId = new Map();
  for (const group of DOCS_REGISTRY) {
    for (const item of group.items) {
      byId.set(item.id, item);
    }
  }
  return byId;
}

function getHrefForDoc(item) {
  if (!item) return '/';
  if (item.id.startsWith('blog/')) {
    const blogBase = getBlogBaseUrl();
    const slug = item.id.replace(/^blog\//, '');
    return blogBase ? `${blogBase}/${slug}` : getCleanRelativePath(item, true);
  }
  return getCleanRelativePath(item, false);
}

function renderReceiptBodyHtml(example) {
  return `
    <div class="receipt-top">
      <span class="receipt-pill receipt-tone-${escapeHtml(example.tone)}">🛡️ ${escapeHtml(example.badge)}</span>
      <span class="receipt-meta-tag">Ed25519 · RFC 8785</span>
    </div>
    <div class="receipt-quote receipt-tone-${escapeHtml(example.tone)}">
      <span class="receipt-quote-rule">${escapeHtml(example.rule)}</span>
      <span>${escapeHtml(example.quote)}</span>
    </div>
    <div class="receipt-metrics">
      <div class="receipt-metric">
        <strong>${escapeHtml(example.quoted)}</strong>
        <span>Quoted</span>
      </div>
      <div class="receipt-metric">
        <strong>${escapeHtml(example.score)}</strong>
        <span>Suspicion</span>
      </div>
      <div class="receipt-metric">
        <strong>${escapeHtml(example.entropy)}</strong>
        <span>Entropy</span>
      </div>
    </div>
    <div class="receipt-sig">
      <span>${escapeHtml(example.hash)}</span>
      <span class="receipt-dom-ok">● Grounded in DOM</span>
    </div>
  `;
}

function renderLaunchpadPanelHtml(role, byId) {
  const linksHtml = role.links
    .map((link) => {
      const target = byId.get(link.id);
      if (!target) return '';
      return `
        <li>
          <a href="${escapeHtml(getHrefForDoc(target))}" data-doc-id="${escapeHtml(target.id)}" class="launchpad-guide-link">
            <span>${escapeHtml(link.label)}</span>
            <span class="home-link-arrow" aria-hidden="true">→</span>
          </a>
        </li>
      `;
    })
    .join('');

  return `
    <div class="launchpad-panel-info">
      <span class="launchpad-level tone-${escapeHtml(role.tone)}">${escapeHtml(role.level)}</span>
      <h3 class="launchpad-role-title"><span aria-hidden="true">${role.icon}</span> ${escapeHtml(role.title)}</h3>
      <p class="launchpad-role-desc">${escapeHtml(role.desc)}</p>
      <ul class="launchpad-guide-list">${linksHtml}</ul>
    </div>
    <div class="launchpad-code-card">
      <div class="launchpad-code-head">
        <span class="launchpad-code-label">${escapeHtml(role.snippetLabel)}</span>
        <button type="button" class="launchpad-copy-btn" data-copy-snippet="true">Copy</button>
      </div>
      <pre class="launchpad-code-pre"><code>${escapeHtml(role.snippet)}</code></pre>
    </div>
  `;
}

export function renderDocsHomepage() {
  const byId = buildDocLookup();
  const playgroundDoc = byId.get('docs/playground');
  const caseStudyDoc = byId.get('blog/conflict-of-pun-terest');

  const receiptTabsHtml = RECEIPT_EXAMPLES.map(
    (ex, idx) => `
      <button type="button" class="receipt-tab ${idx === 0 ? 'active' : ''}" data-receipt-tab="${escapeHtml(ex.id)}" aria-selected="${idx === 0 ? 'true' : 'false'}">
        ${escapeHtml(ex.tab)}
      </button>
    `
  ).join('');

  const roleTabsHtml = ROLE_PATHS.map(
    (role, idx) => `
      <button type="button" class="launchpad-tab ${idx === 0 ? 'active' : ''}" data-launchpad-role="${escapeHtml(role.id)}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}">
        <span class="launchpad-tab-icon" aria-hidden="true">${role.icon}</span>
        <span class="launchpad-tab-text">
          <span class="launchpad-tab-title">${escapeHtml(role.title)}</span>
          <span class="launchpad-tab-level tone-${escapeHtml(role.tone)}">${escapeHtml(role.level)}</span>
        </span>
      </button>
    `
  ).join('');

  const rolePanelsHtml = ROLE_PATHS.map(
    (role, idx) => `
      <div class="launchpad-panel ${idx === 0 ? 'active' : ''}" data-launchpad-panel="${escapeHtml(role.id)}" role="tabpanel">
        ${renderLaunchpadPanelHtml(role, byId)}
      </div>
    `
  ).join('');

  const sectionFilterChipsHtml = [
    `<button type="button" class="home-filter-chip active" data-section-filter="all">All</button>`,
    ...NAV_SECTIONS.map(
      (sec) =>
        `<button type="button" class="home-filter-chip" data-section-filter="${escapeHtml(sec.id)}">${escapeHtml(sec.label)}</button>`
    ),
  ].join('');

  const sectionRowsHtml = NAV_SECTIONS.map((section) => {
    const defaultTarget = byId.get(section.defaultDocId);
    const browseHref = getHrefForDoc(defaultTarget);

    const ruledDocsHtml = (section.highlights || [])
      .map((hid) => byId.get(hid))
      .filter(Boolean)
      .map(
        (item) => `
          <a href="${escapeHtml(getHrefForDoc(item))}" data-doc-id="${escapeHtml(item.id)}" class="home-ruled-row">
            <span class="home-ruled-title">${escapeHtml(item.title)}</span>
            <span class="home-section-doc-desc">${escapeHtml(item.desc || '')}</span>
            <span class="home-ruled-arrow" aria-hidden="true">→</span>
          </a>
        `
      )
      .join('');

    return `
      <div class="home-section-row" data-section="${escapeHtml(section.id)}">
        <div class="home-section-row-head">
          <span class="home-section-title">
            <span aria-hidden="true">${section.icon}</span> ${escapeHtml(section.label)}
          </span>
          <a href="${escapeHtml(browseHref)}" data-doc-id="${escapeHtml(section.defaultDocId)}" class="home-browse-inline">
            Browse ${escapeHtml(section.label)} →
          </a>
        </div>
        <p class="home-section-row-desc">${escapeHtml(section.desc)}</p>
        <div class="home-ruled-list">${ruledDocsHtml}</div>
      </div>
    `;
  }).join('');

  const utilitiesHtml = QUICK_UTILITIES.map((util) => {
    const target = byId.get(util.id);
    if (!target) return '';
    return `
      <a href="${escapeHtml(getHrefForDoc(target))}" data-doc-id="${escapeHtml(target.id)}" class="home-utility-pill">
        <span aria-hidden="true">${util.icon}</span>
        <span>${escapeHtml(util.label)}</span>
      </a>
    `;
  }).join('');

  return `
    <div class="docs-home">
      <section class="home-hero-v2">
        <div class="home-hero-copy">
          <div class="home-eyebrow">
            <span class="home-eyebrow-dot" aria-hidden="true"></span>
            <span>CREDENCE DOCUMENTATION</span>
          </div>
          <h1 class="home-headline">Verify Claims.<br><span class="home-grad-text">Show the Receipts.</span></h1>
          <p class="home-subhead">
            Audit web pages, RSS feeds, and AI assistants for bias and missing sources—backed by verbatim quotes and peer-verified signatures.
          </p>
          <button type="button" class="home-search-btn" data-open-search="true" aria-label="Search documentation and essays">
            <span class="home-search-left">
              <span aria-hidden="true">🔍</span>
              <span>Search guides, protocols, formulas &amp; essays...</span>
            </span>
            <kbd class="search-kbd-inline">⌘K /</kbd>
          </button>
        </div>

        <div class="home-receipt-card" aria-label="Interactive sample Credence audit receipt">
          <div class="receipt-tabs" role="tablist" aria-label="Sample audit verdicts">
            ${receiptTabsHtml}
          </div>
          <div id="home-receipt-body">
            ${renderReceiptBodyHtml(RECEIPT_EXAMPLES[0])}
          </div>
        </div>
      </section>

      <section class="home-spotlight-strip" aria-label="Featured interactive playgrounds and case study">
        <a href="${escapeHtml(getHrefForDoc(playgroundDoc))}" data-doc-id="docs/playground" class="home-spotlight-card spotlight-cyan">
          <svg viewBox="0 0 64 64" class="spotlight-svg" aria-hidden="true" fill="none">
            <circle cx="32" cy="14" r="5" stroke="#38bdf8" stroke-width="2.5"></circle>
            <circle cx="14" cy="46" r="5" stroke="#4ade80" stroke-width="2.5"></circle>
            <circle cx="50" cy="46" r="5" stroke="#38bdf8" stroke-width="2.5"></circle>
            <line x1="29" y1="18" x2="17" y2="41" stroke="#38bdf8" stroke-width="1.8" stroke-opacity="0.65"></line>
            <line x1="35" y1="18" x2="47" y2="41" stroke="#38bdf8" stroke-width="1.8" stroke-opacity="0.65"></line>
            <line x1="19" y1="46" x2="45" y2="46" stroke="#4ade80" stroke-width="1.8" stroke-opacity="0.65"></line>
          </svg>
          <div class="spotlight-text">
            <span class="spotlight-tag tag-cyan">Interactive Sandboxes</span>
            <h2 class="spotlight-title">Try Credence Live in Your Browser</h2>
            <p class="spotlight-desc">Simulate mesh consensus, scoring saturation, and badge tamper defense with zero setup.</p>
          </div>
        </a>

        <a href="${escapeHtml(getHrefForDoc(caseStudyDoc))}" data-doc-id="blog/conflict-of-pun-terest" class="home-spotlight-card spotlight-amber">
          <svg viewBox="0 0 64 64" class="spotlight-svg" aria-hidden="true" fill="none">
            <rect x="10" y="34" width="9" height="20" rx="2" fill="#38bdf8"></rect>
            <rect x="24" y="22" width="9" height="32" rx="2" fill="#f59e0b"></rect>
            <rect x="38" y="14" width="9" height="40" rx="2" fill="#f43f5e"></rect>
            <line x1="8" y1="54" x2="54" y2="54" stroke="#64748b" stroke-width="2"></line>
          </svg>
          <div class="spotlight-text">
            <span class="spotlight-tag tag-amber">⭐ Featured Case Study</span>
            <h2 class="spotlight-title">Conflict of Pun-terest</h2>
            <p class="spotlight-desc">A real-world newsroom monopoly audit with interactive evidence highlights and signed receipts.</p>
          </div>
        </a>
      </section>

      <section class="home-band" aria-labelledby="home-paths-heading">
        <div class="home-band-header">
          <h2 id="home-paths-heading">Choose Your Path</h2>
          <p>Switch tracks below for a tailored quickstart snippet and curated starting docs.</p>
        </div>
        <div class="launchpad-tabs" role="tablist" aria-label="Choose your workflow track">
          ${roleTabsHtml}
        </div>
        <div class="launchpad-stage">
          ${rolePanelsHtml}
        </div>
      </section>

      <section class="home-band" aria-labelledby="home-sections-heading">
        <div class="home-band-header home-band-header-row">
          <div>
            <h2 id="home-sections-heading">Explore by Section</h2>
            <p>Every major area laid out full width with a one-sentence summary for each guide.</p>
          </div>
          <div class="home-section-filters" role="tablist" aria-label="Filter sections">
            ${sectionFilterChipsHtml}
          </div>
        </div>
        <div class="home-section-stack" id="home-section-stack">
          ${sectionRowsHtml}
        </div>
      </section>

      <section class="home-band home-utilities-band" aria-labelledby="home-utilities-heading">
        <div class="home-band-header">
          <h2 id="home-utilities-heading">Quick Reference &amp; Indexes</h2>
        </div>
        <div class="home-utilities-strip">
          ${utilitiesHtml}
        </div>
      </section>
    </div>
  `;
}

export function setupHomepageInteractivity(container) {
  if (!container) return;

  // 1. Interactive 3-Tab Audit Receipt switcher
  const receiptBody = container.querySelector('#home-receipt-body');
  const receiptTabs = container.querySelectorAll('[data-receipt-tab]');
  if (receiptBody && receiptTabs.length > 0) {
    receiptTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const targetId = tab.getAttribute('data-receipt-tab');
        const match = RECEIPT_EXAMPLES.find((ex) => ex.id === targetId);
        if (!match) return;
        receiptTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        receiptBody.innerHTML = renderReceiptBodyHtml(match);
      });
    });
  }

  // 2. Full-Width 4-Tab Interactive Launchpad
  const roleTabs = container.querySelectorAll('[data-launchpad-role]');
  const rolePanels = container.querySelectorAll('[data-launchpad-panel]');
  roleTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('data-launchpad-role');
      roleTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      rolePanels.forEach((panel) => {
        panel.classList.toggle('active', panel.getAttribute('data-launchpad-panel') === targetId);
      });
    });
  });

  // 3. Launchpad snippet Copy button
  container.querySelectorAll('[data-copy-snippet="true"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const codeEl = btn.closest('.launchpad-code-card')?.querySelector('code');
      if (!codeEl || !navigator.clipboard) return;
      navigator.clipboard
        .writeText(codeEl.textContent || '')
        .then(() => {
          btn.textContent = 'Copied!';
          setTimeout(() => {
            btn.textContent = 'Copy';
          }, 1600);
        })
        .catch(() => {});
    });
  });

  // 4. Filterable Ruled Section Directory
  const filterChips = container.querySelectorAll('[data-section-filter]');
  const sectionRows = container.querySelectorAll('#home-section-stack .home-section-row');
  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const filter = chip.getAttribute('data-section-filter') || 'all';
      filterChips.forEach((c) => c.classList.toggle('active', c === chip));
      sectionRows.forEach((row) => {
        const matches = filter === 'all' || row.getAttribute('data-section') === filter;
        row.style.display = matches ? '' : 'none';
      });
    });
  });
}
