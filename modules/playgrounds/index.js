/** Credence Documentation Playgrounds Coordinator — Zero-npm ES module. */
import { setupMeshSimulatorWidget } from './mesh-sim.js';
import { setupCryptoWidgets } from './crypto-sim.js';
import { setupTaxonomyWidgets } from './taxonomy-sim.js';
import { setupForensicWidgets } from './forensic-sim.js';
import { setupModernPlaygroundWidgets } from './modern-sim.js';

let _pgAnchorHookBound = false;

function applyPlaygroundCategoryFilter(category = 'all') {
  const bar = document.getElementById('playground-category-bar');
  if (!bar) return;
  const sections = document.querySelectorAll('.pg-section[data-pg-category]');
  let visible = 0;
  sections.forEach((sec) => {
    const show = category === 'all' || sec.getAttribute('data-pg-category') === category;
    sec.classList.toggle('pg-hidden', !show);
    sec.hidden = !show;
    if (show) visible += 1;
  });
  bar.querySelectorAll('.pg-cat-chip').forEach((btn) => {
    const active = btn.getAttribute('data-pg-filter') === category;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  const status = document.getElementById('pg-filter-status');
  if (status) status.textContent = `Showing ${visible} of ${sections.length} playgrounds`;
}

function unhideSectionForAnchor(rawHash) {
  if (!rawHash || typeof document === 'undefined') return;
  const id = String(rawHash).slice(String(rawHash).lastIndexOf('#') + 1).trim();
  const target = id ? document.getElementById(id) : null;
  if (target && target.closest('.pg-section.pg-hidden, .pg-section[hidden]')) applyPlaygroundCategoryFilter('all');
}

export function setupPlaygroundCategoryFilter() {
  if (typeof document === 'undefined') return;
  const bar = document.getElementById('playground-category-bar');
  if (!bar) return;
  const outline = document.querySelector('#doc-content > details.page-outline');
  if (outline && outline.parentNode === bar.parentNode) bar.parentNode.insertBefore(outline, bar);

  bar.querySelectorAll('.pg-cat-chip').forEach((btn) => {
    btn.addEventListener('click', () => applyPlaygroundCategoryFilter(btn.getAttribute('data-pg-filter') || 'all'));
  });
  applyPlaygroundCategoryFilter('all');

  if (!_pgAnchorHookBound) {
    _pgAnchorHookBound = true;
    document.addEventListener('click', (e) => {
      const link = e.target?.closest?.('a[href*="#"]');
      if (link) unhideSectionForAnchor(link.getAttribute('href'));
    }, true);
    if (typeof window !== 'undefined') {
      const onNav = () => unhideSectionForAnchor(window.location.hash);
      window.addEventListener('hashchange', onNav);
      window.addEventListener('popstate', onNav);
    }
  }
  if (typeof window !== 'undefined' && window.location.hash) unhideSectionForAnchor(window.location.hash);
}

export function setupPlaygroundWidgets() {
  setupPlaygroundCategoryFilter();
  setupMeshSimulatorWidget();
  setupCryptoWidgets();
  setupTaxonomyWidgets();
  setupForensicWidgets();
  setupModernPlaygroundWidgets();
}

export { setupMeshSimulatorWidget } from './mesh-sim.js';
export { setupCryptoWidgets } from './crypto-sim.js';
export { setupTaxonomyWidgets } from './taxonomy-sim.js';
export { setupForensicWidgets } from './forensic-sim.js';
export { setupModernPlaygroundWidgets, computeClientPenalizedEntropy, computeLineageWeightedConsensus } from './modern-sim.js';
export { mountContentEvolutionLab, mountBadgeSecurityLab } from './labs.js';
