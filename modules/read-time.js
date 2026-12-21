/**
 * Credence Mechanized Density-Aware Read-Time Engine
 * Zero-npm native ES module — exact parity with credence/cli/commands/docs_impact.py.
 */

export const VALID_READER_LEVELS = new Set([
  'vibe-coder',
  'junior-engineer',
  'senior-engineer',
  'domain-expert',
  'exempt',
]);

export const READER_LEVEL_WPM = {
  'vibe-coder': 230,
  'junior-engineer': 195,
  'senior-engineer': 165,
  'domain-expert': 135,
};

const EXEMPT_DOCS = new Set(['docs/changelog.md', 'docs/roadmap.md']);

const DOMAIN_EXPERT_DOCS = new Set([
  'docs/protocols/adversarial-defense.md',
  'docs/protocols/cross-model-pareto-benchmark.md',
  'docs/protocols/mesh-protocol.md',
  'docs/protocols/scoring.md',
]);

const VIBE_CODER_DOCS = new Set([
  'docs/intro.md',
  'docs/playground.md',
  'docs/quickstart-mcp.md',
  'docs/quickstart.md',
  'docs/sitemap.md',
  'docs/topic-index.md',
]);

const JUNIOR_ENGINEER_DOCS = new Set([
  'docs/feature-parity.md',
  'docs/operator-guide.md',
  'docs/quickstart-node.md',
  'docs/quickstart-worker.md',
]);

const CURRENCY_INNER_RE =
  /^\d+(?:[.,]\d+)?(?:\s*(?:\/[A-Za-z]+|k|M|B|USD|mo|yr|month|year|per|tokens?|spend|cost|audits?))?$/i;

export function resolveReaderLevel(docPath = '', frontmatter = {}) {
  if (frontmatter && typeof frontmatter === 'object') {
    const override = String(frontmatter.reader_level || '').trim();
    if (VALID_READER_LEVELS.has(override)) {
      return override;
    }
  }

  const norm = String(docPath || '')
    .replace(/\\/g, '/')
    .replace(/^\.\//, '')
    .replace(/^\/+/, '');

  if (EXEMPT_DOCS.has(norm)) return 'exempt';
  if (
    norm.startsWith('docs/mathematics/') ||
    norm.startsWith('docs/mesh-engineering/') ||
    norm.startsWith('docs/security/') ||
    DOMAIN_EXPERT_DOCS.has(norm)
  ) {
    return 'domain-expert';
  }
  if (VIBE_CODER_DOCS.has(norm) || norm.startsWith('docs/lab-') || norm.startsWith('blog/')) {
    return 'vibe-coder';
  }
  if (
    JUNIOR_ENGINEER_DOCS.has(norm) ||
    norm.startsWith('docs/tutorials/') ||
    norm.startsWith('docs/walkthroughs/') ||
    norm.startsWith('docs/cookbooks/') ||
    norm.startsWith('docs/integrations/')
  ) {
    return 'junior-engineer';
  }
  return 'senior-engineer';
}

function countAsciiWords(text) {
  const matches = text.match(/[A-Za-z0-9_]+/g);
  return matches ? matches.length : 0;
}

export function computeReadTime(body = '', docPath = '', frontmatter = {}) {
  const readerLevel = resolveReaderLevel(docPath, frontmatter);
  if (readerLevel === 'exempt') {
    return {
      minutes: 0,
      exempt: true,
      readerLevel,
      proseWords: 0,
      codeBlocks: 0,
      codeWords: 0,
      mathBlocks: 0,
      inlineMathCount: 0,
      tableRows: 0,
      images: 0,
      tooltip: '',
    };
  }

  const baseWpm = READER_LEVEL_WPM[readerLevel] || 165;
  const lines = String(body || '').split(/\r?\n/);

  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;
  let inMathBlock = false;

  let proseWords = 0;
  let codeBlocks = 0;
  let codeWords = 0;
  let mathBlocks = 0;
  let inlineMathCount = 0;
  let tableRows = 0;
  let images = 0;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (!inFence) {
      const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
      if (fenceMatch) {
        inFence = true;
        fenceChar = fenceMatch[1][0];
        fenceLen = fenceMatch[1].length;
        codeBlocks += 1;
        continue;
      }
    } else {
      if (
        trimmed.length >= fenceLen &&
        trimmed[0] === fenceChar &&
        /^[`~]+$/.test(trimmed) &&
        trimmed.split('').every((ch) => ch === fenceChar)
      ) {
        inFence = false;
        fenceChar = '';
        fenceLen = 0;
      } else {
        codeWords += countAsciiWords(rawLine);
      }
      continue;
    }

    // Multi-line or single-line display math blocks ($$...$$)
    if (inMathBlock) {
      if (trimmed.endsWith('$$')) {
        inMathBlock = false;
      }
      continue;
    }
    if (trimmed.startsWith('$$')) {
      mathBlocks += 1;
      if (trimmed.length === 2 || !trimmed.endsWith('$$')) {
        inMathBlock = true;
      }
      continue;
    }
    if (trimmed.startsWith('\\[') && trimmed.endsWith('\\]') && trimmed.length > 2) {
      mathBlocks += 1;
      continue;
    }

    // Count illustrations / images on line
    const mdImgs = rawLine.match(/!\[[^\]]*\]\([^)]+\)/g);
    if (mdImgs) images += mdImgs.length;
    const htmlImgs = rawLine.match(/<img\b/gi);
    if (htmlImgs) images += htmlImgs.length;

    // Table rows (exclude separator rows from count; exclude table cells from prose words)
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      const cells = trimmed
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim());
      const isSeparator = cells.length > 0 && cells.every((c) => /^:?-+:?$/.test(c));
      if (!isSeparator) {
        tableRows += 1;
      }
      continue;
    }

    // Count non-currency inline $...$ outside inline code spans
    const withoutCodeSpans = rawLine.replace(/`[^`]+`/g, ' ');
    const mathMatches = withoutCodeSpans.matchAll(/\$([^$\n]+?)\$/g);
    for (const m of mathMatches) {
      const inner = m[1].trim();
      if (inner && !CURRENCY_INNER_RE.test(inner)) {
        inlineMathCount += 1;
      }
    }

    // Strip markdown image syntax, HTML tags, and raw URLs for prose word count
    const cleanedProse = rawLine
      .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/https?:\/\/\S+/g, ' ');
    proseWords += countAsciiWords(cleanedProse);
  }

  const totalMinutes =
    proseWords / baseWpm +
    codeWords / 95.0 +
    mathBlocks * 0.2 +
    inlineMathCount * 0.033 +
    tableRows * 0.05 +
    images * 0.167;

  const minutes = Math.max(1, Math.floor(totalMinutes + 0.5));

  const parts = [`${readerLevel}`, `${proseWords.toLocaleString('en-US')} prose words`];
  if (codeBlocks > 0) parts.push(`${codeBlocks} code ${codeBlocks === 1 ? 'block' : 'blocks'}`);
  if (mathBlocks > 0) parts.push(`${mathBlocks} ${mathBlocks === 1 ? 'equation' : 'equations'}`);
  if (tableRows > 0) parts.push(`${tableRows} table ${tableRows === 1 ? 'row' : 'rows'}`);
  if (images > 0) parts.push(`${images} ${images === 1 ? 'figure' : 'figures'}`);

  return {
    minutes,
    exempt: false,
    readerLevel,
    proseWords,
    codeBlocks,
    codeWords,
    mathBlocks,
    inlineMathCount,
    tableRows,
    images,
    tooltip: `Estimated ${minutes} min read (${parts.join(' · ')})`,
  };
}
