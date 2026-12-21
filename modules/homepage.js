/**
 * Credence Documentation Homepage Hub
 * Full-width landing orientation hub for docs.credence.run & dev.credence.run/docs.
 * Zero-npm native ES module.
 */

import { DOCS_REGISTRY } from '../app.js';
import { NAV_SECTIONS } from './nav.js';
import { getCleanRelativePath, getBlogBaseUrl } from './router.js';
import { escapeHtml } from './formatters.js';

const ROLE_PATHS = [
  {
    icon: '⚡',
    title: 'No-Code / AI Assistant',
    level: 'Beginner · Vibe Coder',
    desc: 'Give Claude Desktop, Cursor, or Antigravity a built-in fact-checking brake in under a minute, or try the interactive browser demos.',
    links: [
      { id: 'docs/quickstart-mcp', label: '60-Second FastMCP Quickstart' },
      { id: 'docs/intro', label: 'Introduction & Overview' },
      { id: 'docs/playground', label: '14 Interactive Playgrounds' },
    ],
  },
  {
    icon: '💻',
    title: 'Developer & Builder',
    level: 'Junior–Mid Engineer',
    desc: 'Audit pages from the terminal, contribute spare compute as a volunteer worker, automate CI checks, and author custom rulebooks.',
    links: [
      { id: 'docs/walkthroughs/01-auditing-webpages-and-text', label: 'Auditing Webpages & Text' },
      { id: 'docs/quickstart-worker', label: 'Volunteer Worker Quickstart' },
      { id: 'docs/integrations/cli-scripting-guide', label: 'CLI Automation & Scripting' },
      { id: 'docs/cookbooks/taxonomy-engineering', label: 'Taxonomy Engineering 101' },
    ],
  },
  {
    icon: '🏗️',
    title: 'Operator & Self-Hoster',
    level: 'Senior Engineer · SRE',
    desc: 'Deploy your own independent Credence node on Docker, Kubernetes, Raspberry Pi, or scale-to-zero Cloud Run with full key control.',
    links: [
      { id: 'docs/quickstart-node', label: 'Sovereign Node Quickstart' },
      { id: 'docs/operations/deployment-prerequisites', label: 'Deployment Prerequisites' },
      { id: 'docs/operations/docker-compose-quickstart', label: 'Docker Compose Quickstart' },
      { id: 'docs/deployment-cloudrun', label: 'GCP Cloud Run Deployment' },
    ],
  },
  {
    icon: '🔬',
    title: 'Researcher & Cryptographer',
    level: 'Domain Expert',
    desc: 'Inspect live scoring equations, multi-node consensus proofs, adversarial threat models, and The Invariant Bible.',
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

export function renderDocsHomepage() {
  const byId = buildDocLookup();
  const totalCount = byId.size;
  const quickstartMcp = byId.get('docs/quickstart-mcp');
  const playground = byId.get('docs/playground');

  const roleCardsHtml = ROLE_PATHS.map((role) => {
    const linksHtml = role.links
      .map((link) => {
        const target = byId.get(link.id);
        if (!target) return '';
        const href = getHrefForDoc(target);
        return `
          <li>
            <a href="${escapeHtml(href)}" data-doc-id="${escapeHtml(target.id)}" class="home-card-link">
              <span>${escapeHtml(link.label)}</span>
              <span class="home-link-arrow" aria-hidden="true">→</span>
            </a>
          </li>
        `;
      })
      .join('');

    return `
      <div class="home-role-card">
        <div class="home-role-header">
          <span class="home-role-icon" aria-hidden="true">${role.icon}</span>
          <div>
            <h3 class="home-card-title">${escapeHtml(role.title)}</h3>
            <span class="home-role-level">${escapeHtml(role.level)}</span>
          </div>
        </div>
        <p class="home-card-desc">${escapeHtml(role.desc)}</p>
        <ul class="home-card-links">${linksHtml}</ul>
      </div>
    `;
  }).join('');

  const sectionCardsHtml = NAV_SECTIONS.map((section) => {
    const groups = DOCS_REGISTRY.filter((g) => section.categories.includes(g.category));
    const count = groups.reduce((acc, g) => acc + g.items.length, 0);
    const defaultTarget = byId.get(section.defaultDocId);
    const browseHref = getHrefForDoc(defaultTarget);

    const highlightHtml = (section.highlights || [])
      .map((hid) => byId.get(hid))
      .filter(Boolean)
      .map(
        (item) => `
          <li class="home-section-doc-item">
            <a href="${escapeHtml(getHrefForDoc(item))}" data-doc-id="${escapeHtml(item.id)}" class="home-section-doc-link">
              <span class="home-section-doc-top">
                <span class="home-section-doc-title">${escapeHtml(item.title)}</span>
                <span class="home-link-arrow" aria-hidden="true">→</span>
              </span>
              ${item.desc ? `<span class="home-section-doc-desc">${escapeHtml(item.desc)}</span>` : ''}
            </a>
          </li>
        `
      )
      .join('');

    return `
      <div class="home-section-row" data-section="${escapeHtml(section.id)}">
        <div class="home-section-row-head">
          <div class="home-section-row-meta">
            <span class="home-section-title">
              <span aria-hidden="true">${section.icon}</span> ${escapeHtml(section.label)}
            </span>
            <span class="home-section-count">${count} ${section.id === 'blog' ? 'essays' : 'docs'}</span>
          </div>
          <a href="${escapeHtml(browseHref)}" data-doc-id="${escapeHtml(section.defaultDocId)}" class="home-browse-inline">
            Browse all ${count} ${escapeHtml(section.label)} →
          </a>
        </div>
        <p class="home-section-row-desc">${escapeHtml(section.desc)}</p>
        <ul class="home-section-doc-list">${highlightHtml}</ul>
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
      <section class="home-hero">
        <div class="home-eyebrow">CREDENCE DOCUMENTATION</div>
        <h1 class="home-headline">Check Claims, Audit Sources, and Verify What You Read</h1>
        <p class="home-subhead">
          Credence checks news articles, RSS feeds, and AI outputs for missing sources, bias, and manipulation—backing every flag with exact quotes from the text. Pick a starting track below or search all ${totalCount} guides, specs, and field studies.
        </p>

        <button type="button" class="home-search-btn" data-open-search="true" aria-label="Search all documentation and essays">
          <span class="home-search-left">
            <span aria-hidden="true">🔍</span>
            <span>Search ${totalCount} docs, tutorials, specs, formulas &amp; essays...</span>
          </span>
          <kbd class="search-kbd-inline">⌘K /</kbd>
        </button>

        <div class="home-hero-ctas">
          <a href="${escapeHtml(getHrefForDoc(quickstartMcp))}" data-doc-id="docs/quickstart-mcp" class="home-cta-primary">
            60-Second MCP Quickstart →
          </a>
          <a href="${escapeHtml(getHrefForDoc(playground))}" data-doc-id="docs/playground" class="home-cta-secondary">
            🎮 Try 14 Browser Playgrounds
          </a>
        </div>
      </section>

      <section class="home-band" aria-labelledby="home-paths-heading">
        <div class="home-band-header">
          <h2 id="home-paths-heading">Choose Your Path</h2>
          <p>Start with the track matched to your goal and experience level.</p>
        </div>
        <div class="home-role-grid">
          ${roleCardsHtml}
        </div>
      </section>

      <section class="home-band" aria-labelledby="home-sections-heading">
        <div class="home-band-header">
          <h2 id="home-sections-heading">Explore by Section</h2>
          <p>Browse each area in full width below, or jump straight to a section from the bar above.</p>
        </div>
        <div class="home-section-stack">
          ${sectionCardsHtml}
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
