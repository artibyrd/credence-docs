/**
 * Credence Documentation Navigation, Scoped Sidebar, In-Page Outline & Footer
 * Zero-npm native ES module.
 */

import { DOCS_REGISTRY } from '../app.js';
import {
  getCleanRelativePath,
  getCanonicalDocUrl,
  isBlogContext,
  getDocsBaseUrl,
  getBlogBaseUrl,
} from './router.js';
import { escapeHtml } from './formatters.js';

export const NAV_SECTIONS = [
  {
    id: 'start',
    label: 'Start',
    icon: '🚀',
    desc: 'Orientation, 60-second quickstarts, interactive browser playgrounds, and multi-model portability.',
    defaultDocId: 'docs/intro',
    categories: [
      'Getting Started',
      'Interactive Playgrounds',
      'Platform Portability & Sovereignty',
    ],
    highlights: [
      'docs/quickstart-mcp',
      'docs/intro',
      'docs/playground',
      'docs/portability/local-llm-airgap',
    ],
  },
  {
    id: 'guides',
    label: 'Guides',
    icon: '🛠️',
    desc: 'Feature walkthroughs, hands-on tutorials, deployment cookbooks, agentic workflows, and integrations.',
    defaultDocId: 'docs/walkthroughs/01-auditing-webpages-and-text',
    categories: [
      'Feature Walkthroughs',
      'Hands-On Tutorials',
      'Developer Cookbooks',
      'Agentic Engineering & Workflows',
      'Client Ecosystem & Integrations',
    ],
    highlights: [
      'docs/walkthroughs/01-auditing-webpages-and-text',
      'docs/tutorials/03-claude-cursor-fastmcp',
      'docs/cookbooks/taxonomy-engineering',
      'docs/integrations/cli-scripting-guide',
    ],
  },
  {
    id: 'specs',
    label: 'Specs',
    icon: '📐',
    desc: 'The Invariant Bible, system architecture, protocols, canonical formulas, mesh theory, and security.',
    defaultDocId: 'docs/architecture',
    categories: [
      'Invariants & Architecture',
      'Protocol Specifications',
      'Specialized Industry Blueprints',
      'Adversarial Security & Red Team',
      'P2P Mesh & Graph Theory',
      'Mathematical Foundations',
    ],
    highlights: [
      'docs/invariants',
      'docs/architecture',
      'docs/mathematics/formula-reference',
      'docs/protocols/mesh-protocol',
    ],
  },
  {
    id: 'ops',
    label: 'Ops',
    icon: '⚙️',
    desc: 'Production Cloud Run, Docker and Kubernetes self-hosting, homelab nodes, databases, and failover.',
    defaultDocId: 'docs/operations/deployment-prerequisites',
    categories: ['Operations & Self-Hosting'],
    highlights: [
      'docs/operations/deployment-prerequisites',
      'docs/operations/docker-compose-quickstart',
      'docs/deployment-cloudrun',
      'docs/operations/raspberry-pi-homelab',
    ],
  },
  {
    id: 'blog',
    label: 'Blog',
    icon: '📰',
    desc: 'Investigative field forensics, The Wetware Chronicles, consensus mathematics, and homelab field notes.',
    defaultDocId: 'blog/conflict-of-pun-terest',
    categories: [
      'Investigative Case Studies & Field Forensics',
      'Dead Internet & Agentic Citizenship',
      'The Wetware Chronicles (Rule SPJ-42.0)',
      'Consensus Mathematics & Game Theory',
      'Agentic Architecture & Sovereign AI',
      'Homelab Ops & Field Infrastructure',
    ],
    highlights: [
      'blog/conflict-of-pun-terest',
      'blog/the-grounding-paradox-open-weights-on-real-news',
      'blog/the-pareto-frontier-of-truth',
      'blog/the-mk1-eyeball-invariant',
    ],
  },
];

const OPS_SUBGROUPS = [
  {
    category: 'Cloud & Environments',
    ids: new Set([
      'docs/operations/deployment-prerequisites',
      'docs/operations/single-vs-dual-project-gcp',
      'docs/operations/multi-environment-boundaries-and-deployments',
      'docs/deployment-cloudrun',
      'docs/blueprints/cloudrun-scale-to-zero-cold-start-optimization',
      'docs/operations/zero-downtime-canary-and-blue-green',
      'docs/operations/cost-governance-and-dashboard',
      'docs/operations/disaster-recovery-and-cross-region-failover',
    ]),
  },
  {
    category: 'Self-Hosting & Homelab',
    ids: new Set([
      'docs/operations/vendor-agnostic-self-hosting-and-docker',
      'docs/operations/docker-compose-quickstart',
      'docs/operations/kubernetes-and-helm-deployment',
      'docs/operations/raspberry-pi-homelab',
      'docs/operations/tailscale-wireguard-mesh',
      'docs/operations/dev-environment-setup-and-homelab',
      'docs/operator-guide',
      'docs/operations/simple-vs-advanced-modes',
      'docs/operations/customizations-and-upstream-sovereignty',
    ]),
  },
  {
    category: 'Scaling, Data & Reliability',
    ids: new Set([
      'docs/operations/blob-storage-r2',
      'docs/operations/postgresql-cloud-scaling',
      'docs/operations/database-pruning-wal',
      'docs/operations/zero-downtime-database-migrations',
      'docs/operations/pipeline-and-build-optimization',
      'docs/bootstrap-seeds',
      'docs/operations/node-roles',
      'docs/operations/bicameral-testing-and-experiments',
    ]),
  },
];

const SIDEBAR_WIDTH_STORAGE_KEY = 'credence_sidebar_width_px';
const SIDEBAR_COLLAPSED_STORAGE_KEY = 'credence_sidebar_collapsed';
const DEFAULT_SIDEBAR_WIDTH = 310;
const MIN_SIDEBAR_WIDTH = 240;
const MAX_SIDEBAR_WIDTH = 460;

let _drawerInitialized = false;

function isMobileViewport() {
  return typeof window !== 'undefined' && window.innerWidth <= 960;
}

function applySavedSidebarState() {
  if (typeof document === 'undefined') return;
  const layout = document.getElementById('docs-layout') || document.querySelector('.docs-layout');
  const toggleBtn = document.getElementById('mobile-drawer-btn');
  try {
    const savedWidth = parseInt(localStorage.getItem(SIDEBAR_WIDTH_STORAGE_KEY) || '', 10);
    if (!Number.isNaN(savedWidth) && savedWidth >= MIN_SIDEBAR_WIDTH && savedWidth <= MAX_SIDEBAR_WIDTH) {
      document.documentElement.style.setProperty('--sidebar-width', `${savedWidth}px`);
    }
    const collapsed = localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === 'true';
    if (layout && !isMobileViewport()) {
      layout.classList.toggle('sidebar-collapsed', collapsed);
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    }
  } catch (e) {}
}

export function toggleDesktopSidebar() {
  const layout = document.getElementById('docs-layout') || document.querySelector('.docs-layout');
  const toggleBtn = document.getElementById('mobile-drawer-btn');
  if (!layout) return;
  const nextCollapsed = !layout.classList.contains('sidebar-collapsed');
  layout.classList.toggle('sidebar-collapsed', nextCollapsed);
  if (toggleBtn) toggleBtn.setAttribute('aria-expanded', nextCollapsed ? 'false' : 'true');
  try {
    localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, String(nextCollapsed));
  } catch (e) {}
}

export function resolveSectionForDoc(docId) {
  if (!docId || docId === 'docs/home') return 'home';
  for (const group of DOCS_REGISTRY) {
    if (group.items.some((it) => it.id === docId)) {
      const sec = NAV_SECTIONS.find((s) => s.categories.includes(group.category));
      if (sec) return sec.id;
    }
  }
  return docId.startsWith('blog/') ? 'blog' : 'start';
}

export function renderSectionBar(activeDocId) {
  const tabsContainer = document.getElementById('section-tabs');
  if (!tabsContainer) return;

  const activeSection = resolveSectionForDoc(activeDocId);
  const docsBase = getDocsBaseUrl();
  const blogBase = getBlogBaseUrl();

  tabsContainer.querySelectorAll('.section-tab').forEach((tab) => {
    const secId = tab.getAttribute('data-section');
    tab.classList.toggle('active', secId === activeSection);
    if (secId === activeSection) {
      tab.setAttribute('aria-current', 'page');
    } else {
      tab.removeAttribute('aria-current');
    }

    const targetDocId = tab.getAttribute('data-doc-id') || '';
    if (secId === 'home') {
      tab.setAttribute('href', docsBase ? `${docsBase}/` : '/');
    } else if (secId === 'blog') {
      const slug = targetDocId.replace(/^blog\//, '');
      tab.setAttribute('href', blogBase ? `${blogBase}/${slug}` : `/${slug}`);
    } else if (targetDocId) {
      const slug = targetDocId.replace(/^docs\//, '');
      tab.setAttribute('href', docsBase ? `${docsBase}/${slug}` : `/${slug}`);
    }
  });

  const mobileBtn = document.getElementById('mobile-drawer-btn');
  if (mobileBtn) {
    mobileBtn.style.display = activeSection === 'home' ? 'none' : '';
    if (activeSection !== 'home' && !isMobileViewport()) {
      const layout = document.getElementById('docs-layout') || document.querySelector('.docs-layout');
      const collapsed = Boolean(layout && layout.classList.contains('sidebar-collapsed'));
      mobileBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    }
  }
}

export function openMobileDrawer() {
  const sidebar = document.getElementById('docs-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const btn = document.getElementById('mobile-drawer-btn');
  if (!sidebar) return;
  sidebar.classList.add('drawer-open');
  if (backdrop) backdrop.hidden = false;
  if (btn) btn.setAttribute('aria-expanded', 'true');
  document.body.classList.add('drawer-locked');
}

export function closeMobileDrawer() {
  const sidebar = document.getElementById('docs-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const btn = document.getElementById('mobile-drawer-btn');
  if (!sidebar) return;
  sidebar.classList.remove('drawer-open');
  if (backdrop) backdrop.hidden = true;
  if (btn) btn.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('drawer-locked');
}

export function setupMobileDrawer() {
  if (_drawerInitialized || typeof document === 'undefined') return;
  _drawerInitialized = true;

  applySavedSidebarState();

  const openBtn = document.getElementById('mobile-drawer-btn');
  const closeBtn = document.getElementById('sidebar-close-btn');
  const backdrop = document.getElementById('sidebar-backdrop');
  const resizer = document.getElementById('sidebar-resizer');

  if (openBtn) {
    openBtn.addEventListener('click', () => {
      if (isMobileViewport()) {
        const sidebar = document.getElementById('docs-sidebar');
        if (sidebar && sidebar.classList.contains('drawer-open')) {
          closeMobileDrawer();
        } else {
          openMobileDrawer();
        }
      } else {
        toggleDesktopSidebar();
      }
    });
  }
  if (closeBtn) closeBtn.addEventListener('click', closeMobileDrawer);
  if (backdrop) backdrop.addEventListener('click', closeMobileDrawer);

  // Desktop sidebar drag-to-resize handle
  if (resizer) {
    let dragging = false;

    resizer.addEventListener('pointerdown', (e) => {
      if (isMobileViewport()) return;
      dragging = true;
      resizer.classList.add('dragging');
      document.body.classList.add('sidebar-resizing');
      if (typeof resizer.setPointerCapture === 'function') {
        resizer.setPointerCapture(e.pointerId);
      }
      e.preventDefault();
    });

    resizer.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const nextWidth = Math.min(MAX_SIDEBAR_WIDTH, Math.max(MIN_SIDEBAR_WIDTH, Math.round(e.clientX)));
      document.documentElement.style.setProperty('--sidebar-width', `${nextWidth}px`);
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      resizer.classList.remove('dragging');
      document.body.classList.remove('sidebar-resizing');
      const finalWidth = Math.min(MAX_SIDEBAR_WIDTH, Math.max(MIN_SIDEBAR_WIDTH, Math.round(e.clientX)));
      try {
        localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(finalWidth));
      } catch (err) {}
    };
    resizer.addEventListener('pointerup', endDrag);
    resizer.addEventListener('pointercancel', endDrag);

    resizer.addEventListener('dblclick', () => {
      document.documentElement.style.setProperty('--sidebar-width', `${DEFAULT_SIDEBAR_WIDTH}px`);
      try {
        localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(DEFAULT_SIDEBAR_WIDTH));
      } catch (err) {}
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const sidebar = document.getElementById('docs-sidebar');
      if (sidebar && sidebar.classList.contains('drawer-open')) {
        closeMobileDrawer();
      }
    }
  });

  setupBackToTop();
}

export function setupBackToTop() {
  if (typeof document === 'undefined' || document.getElementById('back-to-top-btn')) return;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'back-to-top-btn';
  btn.className = 'back-to-top-btn';
  btn.setAttribute('aria-label', 'Back to top');
  btn.title = 'Back to top';
  btn.innerHTML = '<span class="back-to-top-icon" aria-hidden="true">↑</span><span class="back-to-top-label">Top</span>';
  document.body.appendChild(btn);

  const syncVisibility = () => {
    const show = window.scrollY > 360;
    btn.classList.toggle('visible', show);
    btn.setAttribute('aria-hidden', show ? 'false' : 'true');
    btn.tabIndex = show ? 0 : -1;
  };

  btn.addEventListener('click', () => {
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  });

  window.addEventListener('scroll', syncVisibility, { passive: true });
  syncVisibility();
}

function getScopedGroups(section) {
  const rawGroups = section.categories
    .map((cat) => DOCS_REGISTRY.find((g) => g.category === cat))
    .filter(Boolean);

  if (section.id !== 'ops') {
    return rawGroups;
  }

  // Visually subdivide the 25-item Operations & Self-Hosting category into 3 balanced sub-groups
  const allOpsItems = rawGroups.flatMap((g) => g.items);
  const buckets = OPS_SUBGROUPS.map((sg) => ({
    category: sg.category,
    items: [],
  }));
  const fallbackBucket = buckets[buckets.length - 1];

  for (const item of allOpsItems) {
    const idx = OPS_SUBGROUPS.findIndex((sg) => sg.ids.has(item.id));
    if (idx !== -1) {
      buckets[idx].items.push(item);
    } else {
      fallbackBucket.items.push(item);
    }
  }
  return buckets.filter((b) => b.items.length > 0);
}

export function renderSidebar(activeId) {
  const container = document.getElementById('sidebar-nav');
  if (!container) return;

  const sectionId = resolveSectionForDoc(activeId);
  renderSectionBar(activeId);

  if (sectionId === 'home') {
    container.innerHTML = '';
    return;
  }

  const section = NAV_SECTIONS.find((s) => s.id === sectionId) || NAV_SECTIONS[0];
  const isBlog = section.id === 'blog' || isBlogContext();
  const scopedGroups = getScopedGroups(section);

  const drawerTitle = document.getElementById('sidebar-drawer-title');
  if (drawerTitle) {
    drawerTitle.textContent = `${section.icon} ${section.label}`;
  }

  const totalInSection = scopedGroups.reduce((sum, g) => sum + g.items.length, 0);

  const renderedGroups = scopedGroups
    .map((group, groupIdx) => {
      const hasActiveItem = group.items.some((it) => it.id === activeId);
      const isOpen = hasActiveItem || (scopedGroups.length <= 3 && groupIdx === 0);

      return `
        <details class="sidebar-group" data-category="${escapeHtml(group.category)}" ${isOpen ? 'open' : ''}>
          <summary class="sidebar-heading">
            <span class="sidebar-heading-left">
              <span class="sidebar-chevron" aria-hidden="true">▶</span>
              <span class="sidebar-heading-text">${escapeHtml(group.category)}</span>
            </span>
            <span class="sidebar-badge">${group.items.length}</span>
          </summary>
          <ul class="sidebar-list">
            ${group.items
              .map(
                (item) => `
              <li class="sidebar-item">
                <a href="${escapeHtml(getCleanRelativePath(item, isBlog))}" class="sidebar-link ${item.id === activeId ? 'active' : ''}" data-doc-id="${escapeHtml(item.id)}">
                  ${escapeHtml(item.title)}
                </a>
              </li>
            `
              )
              .join('')}
          </ul>
        </details>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="sidebar-section-label">
      <span class="sidebar-section-title">${section.icon} ${escapeHtml(section.label)} <span class="sidebar-section-total">(${totalInSection})</span></span>
      <button type="button" class="sidebar-collapse-btn" id="sidebar-collapse-desktop-btn" title="Collapse sidebar" aria-label="Collapse sidebar">«</button>
    </div>
    ${renderedGroups}
  `;

  const collapseDesktopBtn = document.getElementById('sidebar-collapse-desktop-btn');
  if (collapseDesktopBtn) {
    collapseDesktopBtn.addEventListener('click', () => {
      if (isMobileViewport()) closeMobileDrawer();
      else toggleDesktopSidebar();
    });
  }
}

function stripLeadingSectionNumber(text) {
  const raw = (text || '').trim();
  const cleaned = raw.replace(/^([^\w\s]+\s+)?\d+(?:\.\d+)*[.):]\s+/, '$1').trim();
  return cleaned || raw;
}

export function renderPageOutline() {
  const docContent = document.getElementById('doc-content');
  if (!docContent) return;

  // Remove any previously injected outline
  docContent.querySelectorAll('.page-outline').forEach((el) => el.remove());

  // Never inject outline on the Documentation Homepage Hub
  if (docContent.querySelector('.docs-home')) return;

  const h2Headings = Array.from(docContent.querySelectorAll('h2[id]')).filter(
    (h) => !h.closest('footer') && (h.textContent || '').trim().length > 0
  );
  if (h2Headings.length < 2) return;

  const outlineEl = document.createElement('details');
  outlineEl.className = 'page-outline';
  outlineEl.open = true;
  outlineEl.innerHTML = `
    <summary class="page-outline-summary">
      <span class="page-outline-title">On This Page</span>
      <span class="page-outline-meta">${h2Headings.length} sections <span class="page-outline-chevron" aria-hidden="true">▾</span></span>
    </summary>
    <ol class="page-outline-list">
      ${h2Headings
        .map(
          (h) =>
            `<li><a href="#${escapeHtml(h.id)}" class="page-outline-link">${escapeHtml(stripLeadingSectionNumber(h.textContent))}</a></li>`
        )
        .join('')}
    </ol>
  `;

  // Place "On this page" AFTER the document's opening intro paragraph(s) and immediately before the first H2 section
  const firstH2 = h2Headings[0];
  let insertAnchor = firstH2;
  if (firstH2 && firstH2.previousElementSibling && firstH2.previousElementSibling.tagName === 'HR') {
    insertAnchor = firstH2.previousElementSibling;
  }

  if (insertAnchor && insertAnchor.parentNode === docContent) {
    docContent.insertBefore(outlineEl, insertAnchor);
  } else {
    const metaBar = docContent.querySelector('.doc-metadata-bar');
    const h1 = docContent.querySelector('h1');
    if (metaBar && metaBar.parentNode) {
      metaBar.insertAdjacentElement('afterend', outlineEl);
    } else if (h1 && h1.parentNode) {
      h1.insertAdjacentElement('afterend', outlineEl);
    } else {
      docContent.prepend(outlineEl);
    }
  }
}

// Backward-compatible alias
export function renderTableOfContents() {
  return renderPageOutline();
}

export function renderGlobalFooter() {
  return `
    <footer class="credence-footer">
      <div class="footer-container">
        <div class="footer-grid">
          <div class="footer-col">
            <h4>Ecosystem</h4>
            <ul class="footer-links">
              <li><a href="https://credence.run">Home Hub</a></li>
              <li><a href="https://docs.credence.run">Documentation</a></li>
              <li><a href="https://credence.report">Reports Lab</a></li>
              <li><a href="https://credence.nexus">Nexus NOC</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Governance</h4>
            <ul class="footer-links">
              <li><a href="https://credence.foundation">Taxonomy Foundation</a></li>
              <li><a href="#docs/invariants">The Invariant Bible</a></li>
              <li><a href="#docs/architecture">Decentralized Architecture</a></li>
              <li><a href="https://blog.credence.run">Research Blog &amp; Essays</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Operations</h4>
            <ul class="footer-links">
              <li><a href="https://admin.credence.run">Operator Admin</a></li>
              <li><a href="#docs/quickstart">Developer Quickstart</a></li>
              <li><a href="#docs/protocols/fastmcp">FastMCP 2.0 Integration</a></li>
              <li><a href="#docs/deployment-cloudrun">Cloud Run &amp; WIF Ops</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Community &amp; Tools</h4>
            <ul class="footer-links">
              <li><a href="#docs/playground">Interactive Playground</a></li>
              <li><a href="#docs/mathematics/formula-reference">Formula Reference</a></li>
              <li><a href="#docs/topic-index">Topic Index Directory</a></li>
              <li><a href="#docs/changelog">Release Changelog</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          &copy; 2026 Credence Trust Network. Sovereign epistemic auditing across the open web.
        </div>
      </div>
    </footer>
  `;
}

export function updateSocialMetadata(target, isBlog) {
  if (!target || typeof document === 'undefined') return;
  const cleanTitle = (target.title || '').replace(/^[^\w\s]+/, '').trim();
  const fullTitle =
    target.id === 'docs/home'
      ? 'Credence Documentation & Sovereign Blog'
      : isBlog
        ? `${cleanTitle} — Credence Sovereign Blog`
        : `${cleanTitle} — Credence Docs`;
  const desc =
    target.desc ||
    'Decoupled documentation and sovereign editorial blog engine for the Credence network.';
  const canonicalUrl = getCanonicalDocUrl(target, isBlog);

  document.title = fullTitle;

  const setMeta = (attr, key, val) => {
    let el = document.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', val);
  };

  setMeta('name', 'description', desc);
  setMeta('property', 'og:title', fullTitle);
  setMeta('property', 'og:description', desc);
  setMeta('property', 'og:url', canonicalUrl);
  setMeta('property', 'og:type', isBlog ? 'article' : 'website');

  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);
}
