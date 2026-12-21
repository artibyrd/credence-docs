/**
 * Credence Documentation Command Palette Search (<dialog>)
 * Full-corpus cross-section search with keyboard navigation & #inv- / #formula- slug jumping.
 * Zero-npm native ES module.
 */

import { DOCS_REGISTRY } from '../app.js';
import { NAV_SECTIONS, resolveSectionForDoc, closeMobileDrawer } from './nav.js';
import {
  getCleanRelativePath,
  getDomainContext,
  getDocsBaseUrl,
  getBlogBaseUrl,
} from './router.js';
import { loadDocument, scrollToAnchor, currentLoadedDocId } from './doc-loader.js';
import { escapeHtml } from './formatters.js';

let _searchInitialized = false;
let _activeScope = 'all';
let _selectedIdx = 0;
let _currentMatches = [];
let _indexedItems = null;

function buildSearchIndex() {
  if (_indexedItems) return _indexedItems;
  const items = [];
  for (const group of DOCS_REGISTRY) {
    for (const item of group.items) {
      const sectionId = resolveSectionForDoc(item.id);
      const sectionObj = NAV_SECTIONS.find((s) => s.id === sectionId);
      const isBlog = item.id.startsWith('blog/');
      items.push({
        item,
        category: group.category,
        sectionId,
        sectionLabel: sectionObj ? sectionObj.label : isBlog ? 'Blog' : 'Docs',
        isBlog,
        titleLower: (item.title || '').toLowerCase(),
        idLower: (item.id || '').toLowerCase(),
        keywordsLower: (item.keywords || []).join(' ').toLowerCase(),
        descLower: (item.desc || '').toLowerCase(),
        categoryLower: (group.category || '').toLowerCase(),
      });
    }
  }
  _indexedItems = items;
  return items;
}

function matchesScope(entry, scope) {
  if (scope === 'all') return true;
  if (scope === 'docs') return !entry.isBlog;
  if (scope === 'blog') return entry.isBlog;
  if (scope === 'playgrounds') {
    return (
      entry.idLower.includes('playground') ||
      entry.idLower.includes('lab-') ||
      entry.keywordsLower.includes('playground') ||
      entry.keywordsLower.includes('simulator')
    );
  }
  if (scope === 'invariants') {
    return (
      entry.idLower.includes('invariants') ||
      entry.keywordsLower.includes('invariant') ||
      entry.categoryLower.includes('invariant')
    );
  }
  if (scope === 'tutorials') {
    return (
      entry.idLower.includes('tutorials/') ||
      entry.idLower.includes('walkthroughs/') ||
      entry.categoryLower.includes('tutorial') ||
      entry.categoryLower.includes('walkthrough')
    );
  }
  return true;
}

function scoreEntry(entry, rawQuery) {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    // Curated ordering when empty: prioritize Start & featured entries
    if (entry.item.id === 'docs/quickstart-mcp') return 100;
    if (entry.item.id === 'docs/intro') return 95;
    if (entry.item.id === 'docs/mathematics/formula-reference') return 92;
    if (entry.item.id === 'docs/invariants') return 90;
    if (entry.item.id === 'docs/playground') return 88;
    if (entry.item.id === 'blog/conflict-of-pun-terest') return 85;
    return 10;
  }

  const terms = q.split(/\s+/).filter(Boolean);
  const haystack = `${entry.titleLower} ${entry.idLower} ${entry.keywordsLower} ${entry.descLower} ${entry.categoryLower}`;
  if (!terms.every((t) => haystack.includes(t))) {
    return 0;
  }

  let score = 20;
  if (entry.titleLower === q) score += 200;
  else if (entry.titleLower.startsWith(q)) score += 120;
  else if (entry.titleLower.includes(q)) score += 80;
  if (entry.idLower.includes(q)) score += 50;
  if (entry.keywordsLower.includes(q)) score += 35;
  if (entry.descLower.includes(q)) score += 15;
  return score;
}

function navigateToResult(result) {
  const dialog = document.getElementById('search-dialog');
  if (dialog && dialog.open) dialog.close();
  closeMobileDrawer();

  const target = result.item;
  const anchorId = result.anchorId || '';
  const { isDocsDomain, isBlogDomain } = getDomainContext();
  const isTargetBlog = target.id.startsWith('blog/');

  if (isDocsDomain && isTargetBlog) {
    const slug = target.id.replace(/^blog\//, '');
    window.location.href = `${getBlogBaseUrl()}/${slug}${anchorId ? '#' + anchorId : ''}`;
    return;
  }
  if (isBlogDomain && !isTargetBlog) {
    const slug = target.id.replace(/^docs\//, '');
    window.location.href = `${getDocsBaseUrl()}/${slug}${anchorId ? '#' + anchorId : ''}`;
    return;
  }

  const nextUrl = getCleanRelativePath(target, isBlogDomain) + (anchorId ? '#' + anchorId : '');
  if (window.location.pathname + window.location.hash !== nextUrl) {
    window.history.pushState(null, '', nextUrl);
  }

  if (currentLoadedDocId && currentLoadedDocId === target.id) {
    if (anchorId) scrollToAnchor(anchorId);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  loadDocument(target.id, anchorId);
}

function renderResults(query) {
  const listEl = document.getElementById('search-results');
  const countEl = document.getElementById('search-results-count');
  if (!listEl) return;

  const q = query.trim();
  const qLower = q.toLowerCase();
  const entries = buildSearchIndex();
  const results = [];

  // Special direct anchor jump for #inv-* / inv-*
  if (qLower.startsWith('#inv') || qLower.startsWith('inv-') || qLower.startsWith('invariant-')) {
    const invAnchor = qLower.replace(/^#/, '');
    const invDoc = entries.find((e) => e.item.id === 'docs/invariants');
    if (invDoc) {
      results.push({
        item: invDoc.item,
        anchorId: invAnchor,
        title: `Jump to Invariant: #${invAnchor}`,
        desc: 'Open The Invariant Bible directly at this anchor.',
        sectionLabel: 'Specs',
        category: 'Invariants & Architecture',
      });
    }
  }

  // Special direct anchor jump for #formula-* / formula-*
  if (qLower.startsWith('#formula') || qLower.startsWith('formula-')) {
    const formulaAnchor = qLower.replace(/^#/, '');
    const formulaDoc = entries.find((e) => e.item.id === 'docs/mathematics/formula-reference');
    if (formulaDoc) {
      results.push({
        item: formulaDoc.item,
        anchorId: formulaAnchor,
        title: `Jump to Formula: #${formulaAnchor}`,
        desc: 'Open the Credence Formula Reference directly at this equation.',
        sectionLabel: 'Specs',
        category: 'Mathematical Foundations',
      });
    }
  }

  const scored = [];
  for (const entry of entries) {
    if (!matchesScope(entry, _activeScope)) continue;
    const score = scoreEntry(entry, q);
    if (score > 0) {
      scored.push({ entry, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.entry.titleLower.localeCompare(b.entry.titleLower));

  const limit = q ? 24 : 12;
  for (const { entry } of scored.slice(0, limit)) {
    results.push({
      item: entry.item,
      anchorId: '',
      title: entry.item.title,
      desc: entry.item.desc || '',
      sectionLabel: entry.sectionLabel,
      category: entry.category,
    });
  }

  _currentMatches = results;
  _selectedIdx = 0;

  if (countEl) {
    countEl.textContent = q
      ? `${scored.length} ${scored.length === 1 ? 'result' : 'results'}`
      : `${entries.length} indexed pages`;
  }

  if (results.length === 0) {
    listEl.innerHTML = `
      <li class="search-empty-state">
        No matching documentation or essays for <strong>${escapeHtml(q)}</strong>. Try a broader keyword or switch scope to <strong>All</strong>.
      </li>
    `;
    return;
  }

  listEl.innerHTML = results
    .map(
      (res, idx) => `
      <li class="search-result-item ${idx === 0 ? 'selected' : ''}" role="option" aria-selected="${idx === 0 ? 'true' : 'false'}" data-result-index="${idx}">
        <button type="button" class="search-result-btn">
          <div class="search-result-top">
            <span class="search-result-title">${escapeHtml(res.title)}</span>
            <span class="search-result-badges">
              <span class="search-section-badge">${escapeHtml(res.sectionLabel)}</span>
              <span class="search-cat-badge">${escapeHtml(res.category)}</span>
            </span>
          </div>
          ${res.desc ? `<div class="search-result-desc">${escapeHtml(res.desc)}</div>` : ''}
        </button>
      </li>
    `
    )
    .join('');

  listEl.querySelectorAll('.search-result-item').forEach((li) => {
    li.addEventListener('click', () => {
      const idx = parseInt(li.getAttribute('data-result-index') || '0', 10);
      if (_currentMatches[idx]) {
        navigateToResult(_currentMatches[idx]);
      }
    });
    li.addEventListener('mouseenter', () => {
      const idx = parseInt(li.getAttribute('data-result-index') || '0', 10);
      setSelectedIndex(idx, false);
    });
  });
}

function setSelectedIndex(nextIdx, scrollIntoView = true) {
  if (_currentMatches.length === 0) return;
  _selectedIdx = (nextIdx + _currentMatches.length) % _currentMatches.length;
  const items = document.querySelectorAll('#search-results .search-result-item');
  items.forEach((el, idx) => {
    const isSel = idx === _selectedIdx;
    el.classList.toggle('selected', isSel);
    el.setAttribute('aria-selected', isSel ? 'true' : 'false');
    if (isSel && scrollIntoView) {
      el.scrollIntoView({ block: 'nearest' });
    }
  });
}

export function openSearchDialog(initialQuery = '') {
  const dialog = document.getElementById('search-dialog');
  const input = document.getElementById('doc-search');
  if (!dialog || !input) return;

  if (!dialog.open) {
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }
  if (initialQuery) {
    input.value = initialQuery;
  }
  renderResults(input.value);
  requestAnimationFrame(() => {
    input.focus();
    input.select();
  });
}

export function setupSearch() {
  if (_searchInitialized || typeof document === 'undefined') return;
  const dialog = document.getElementById('search-dialog');
  const input = document.getElementById('doc-search');
  if (!dialog || !input) return;
  _searchInitialized = true;

  const openBtn = document.getElementById('open-search-btn');
  const closeBtn = document.getElementById('search-close-btn');
  const chipsContainer = document.getElementById('search-scope-chips');

  if (openBtn) {
    openBtn.addEventListener('click', () => openSearchDialog());
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      if (dialog.open) dialog.close();
    });
  }

  // Backdrop click closes native <dialog>
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) {
      dialog.close();
    }
  });

  if (chipsContainer) {
    chipsContainer.querySelectorAll('.scope-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        chipsContainer.querySelectorAll('.scope-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        _activeScope = chip.getAttribute('data-scope') || 'all';
        renderResults(input.value);
        input.focus();
      });
    });
  }

  input.addEventListener('input', () => {
    renderResults(input.value);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(_selectedIdx + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(_selectedIdx - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (_currentMatches[_selectedIdx]) {
        navigateToResult(_currentMatches[_selectedIdx]);
      }
    }
  });

  // Global keyboard shortcuts: '/' (when not typing in an input) or 'Cmd/Ctrl+K'
  window.addEventListener('keydown', (e) => {
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    const isEditable =
      tag === 'input' ||
      tag === 'textarea' ||
      tag === 'select' ||
      Boolean(document.activeElement?.isContentEditable);

    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      if (dialog.open) dialog.close();
      else openSearchDialog();
    } else if (e.key === '/' && !isEditable && !dialog.open) {
      e.preventDefault();
      openSearchDialog();
    }
  });
}
