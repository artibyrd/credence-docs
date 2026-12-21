---
title: 'Walkthrough 06: Embeddable Badges & Honest Docs Self-Auditing'
description: Embed the fail-closed <credence-badge> Web Component and run change-scoped documentation verification, staleness advisories, and selective Full-Read sweeps.
since_version: v1.11.0
verified_version: v2.34.0
last_verified: 2026-12-20
sidebar:
  order: 6
last_edited: 2026-12-20
---

# Walkthrough 06: Embeddable Badges & Honest Docs Self-Auditing

A Credence **receipt** (or **attestation**) is a signed JSON record proving a page has not changed since Credence audited it for journalism ethics, logical fallacies, and deceptive patterns. Each receipt binds a page URL, content hash, and audit verdict to an Ed25519 public-key signature, accompanied by optional verification version metadata.

- **Section 1** is for webpage owners embedding the `<credence-badge>` widget.
- **Sections 2–4** are for contributors updating and verifying Credence documentation locally.

---

## 1. Embed the `<credence-badge>` Web Component

Credence separates three public hosts: `credence.run` serves the widget script, `credence.report` serves public audit receipts, and `docs.credence.run` hosts this documentation portal.

Load the zero-build (no npm or bundler) module script in your page `<head>`:

```html
<script type="module" src="https://credence.run/assets/credence-widget.js"></script>
```

Place the badge element on your page, pointing `src` at a signed receipt URL from `credence.report` or your own self-hosted Credence server:

```html
<credence-badge
  src="https://credence.report/api/v1/receipt/<your-receipt-sha256>"
  theme="dark"
  layout="pill">
</credence-badge>
```

- **Theme and layout:** Defaults to `theme="dark"` (or `light`) and `layout="pill"` (compact pill, or `card` for an expanded summary).
- **Local receipt hashes:** Run `poetry run credence audit <url>` or `poetry run credence report <url>` to inspect a locally audited URL's receipt hash (see the [Quickstart Guide](/docs/quickstart) for local CLI setup).
- **Self-hosted servers:** `<credence-badge>` displays `UNTRUSTED_SIGNER` for self-hosted keys until you pin your own public key. See the [Embeddable Attestation Badges Blueprint](/docs/blueprints/embeddable-attestation-badges-and-anti-tamper) for receipt JSON schema, browser CORS setup, and key pinning.

### How Client-Side Verification Works

`<credence-badge>` is **fail-closed**: it starts as `UNVERIFIED` and stays `UNVERIFIED` if a browser lacks WebCrypto (`crypto.subtle`) Ed25519 support or if fetching the receipt fails. Clicking the badge opens a details panel showing the signer key, content hashes, and optional documentation version stamp.

Before showing `VERIFIED`, the browser runs four checks:

1. **Canonical serialization:** Formats receipt JSON into deterministic RFC 8785 bytes (sorted keys so hashes match across languages).
2. **Ed25519 signature and key trust:** Verifies the signature with `crypto.subtle.verify`, then compares `node_pubkey` against Credence's official pinned Genesis root key (`root.pub`).
3. **URL binding:** Compares the receipt's signed host and path against `window.location` to block cross-page replay (pasting one page's receipt onto another).
4. **Content integrity:**
   - **External webpages:** Strips scripts, navigation, headers, and footers from the live page DOM, hashes the remaining body text with SHA-256, and compares against `content_sha256`.
   - **Docs portal:** Because the browser renders HTML rather than raw markdown, the docs portal loader binds receipts from `assets/attestations.json` and verifies signature, key trust, and URL binding client-side. Continuous Integration (CI) enforces the raw markdown body hash via `credence audit-docs --check` ([`inv-canonical-json-ed25519`](/docs/invariants#inv-canonical-json-ed25519)).

| Badge State | Meaning |
| :--- | :--- |
| `VERIFIED` | Signature, Genesis key trust, URL binding, and applicable content hash passed |
| `UNVERIFIED` | No receipt loaded, fetch failed, or browser lacks WebCrypto Ed25519 |
| `ATTENTION` | Valid signature, but external page text changed after signing (hash mismatch) |
| `OTHER_URL` | Valid signature, but receipt was signed for a different URL |
| `UNTRUSTED_SIGNER` | Valid signature from a self-hosted key not pinned in `root.pub` |
| `SIGNATURE_MISMATCH` | Cryptographic signature failed verification |

---

## 2. Change-Scoped Documentation Verification

Every markdown page in `credence-docs/` starts with YAML **frontmatter** (metadata between `---` lines):

```yaml
---
title: Sample Guide
description: Short summary of the page.
since_version: v1.11.0
verified_version: v2.34.0
last_verified: 2026-12-20
# last_edited: 2026-12-20       # auto-set only when body text changes
# reader_level: junior-engineer # optional review-persona override
---
```

`verified_version` and `last_verified` (ISO `YYYY-MM-DD`) record when a reviewer last confirmed a page against live code. `since_version` stays fixed at the release that added the page, and untouched pages keep their prior stamps across releases instead of churning on every merge.

### Prerequisites

Clone the `credence` and `credence-docs` repositories side by side, then run `poetry install` inside `credence/`. Run all commands below from that repository root:

- **Tools:** Python 3.12+, Poetry, and `just` (a command runner similar to `make`).
- **Local signing key:** Local runs sign receipts with a gitignored Ed25519 key at `data/node_identity.key` (auto-created on first run; inspect with `poetry run credence key show`).
- **PR vs. release trust:** Contributors commit updated markdown and `../credence-docs/assets/attestations.json` on their `credence-docs` PR branch. `--check` validates mathematical signatures against each receipt's embedded key offline, and maintainers re-sign branch-changed receipts with the Genesis key before merging/releasing so production badges show `VERIFIED`.
- **Path convention:** File paths passed to `--files` or `just docs-verify` are space-separated and relative to `credence-docs/` (such as `docs/protocols/fastmcp.md`).

### Step 1: Discover Docs Impacted by Your Branch

Before opening a pull request, check which docs relate to your code changes (ensure your local `main` branch is up to date):

```bash
just docs-impact
# Equivalent CLI command:
poetry run credence audit-docs --impact --base main
```

`--impact` compares both sibling repositories against `--base`. It matches changed source paths against the subsystem routing map in `credence/cli/commands/docs_impact.py` and scans `docs/` and `blog/` for direct code references.

```text
Target File                                                      | Target Persona  | Match Reasons
docs/walkthroughs/06-embeddable-badges-and-docs-self-auditing.md | junior-engineer | routing-map:credence/cli/commands/docs_audit.py
```

- **Match Reasons:** Shows whether a file matched via the subsystem routing map (`routing-map:...`) or a direct code mention (`code-ref:...`).
- **Target Persona (`reader_level`):** Sets the audience level for Credence's cold-start documentation review checklist (`fresh-reader`). Optional frontmatter values are `domain-expert`, `senior-engineer`, `junior-engineer`, or `vibe-coder` (non-programmers using AI tools). When omitted, `docs_impact.py` assigns a default by folder.

### Step 2: Update, Review, and Stamp Only Relevant Files

Edit any impacted docs whose behavior changed, then re-sign and stamp them before requesting human PR review ([`inv-mk1-eyeball`](/docs/invariants#inv-mk1-eyeball)):

```bash
poetry run credence audit-docs --verify-changed --base main
```

If you review an impacted doc and confirm it is already accurate without body edits, stamp it explicitly using space-separated paths:

```bash
just docs-verify docs/protocols/fastmcp.md docs/quickstart-mcp.md
# Equivalent CLI command:
poetry run credence audit-docs --verify --files docs/protocols/fastmcp.md docs/quickstart-mcp.md
```

What `--verify-changed` updates on disk (check `git status` inside `../credence-docs/` before committing your docs PR):

- **Included files:** Committed branch diffs against `--base`, staged or unstaged edits, untracked files, and any file with a drifted body hash, frontmatter-to-receipt version mismatch, or missing receipt in `../credence-docs/assets/attestations.json`.
- **Written changes:** Stamps each included file's frontmatter with `v<version>` from `pyproject.toml` and merges updated receipts into `../credence-docs/assets/attestations.json`.
- **Untouched files:** Remain byte-for-byte unchanged, even if `--impact` flagged them for review.
- **Maintainer releases:** `just sync-version <X.Y.Z>` bumps `pyproject.toml` first and runs `--verify-changed --base main` automatically.

> [!NOTE]
> **Honest `last_edited` tracking:** `credence audit-docs` writes `last_edited` (`YYYY-MM-DD`) in frontmatter only when a file's markdown body hash differs from its prior signed receipt. Confirming an unchanged page advances `verified_version` and `last_verified` without fabricating an edit date.

### Step 3: Run Read-Only CI Parity Checks

Run `--check` locally or in CI to verify every doc and blog post without writing to disk:

```bash
poetry run credence audit-docs --check
```

`--check` exits with code 1 if any file fails:

- **Body drift:** Markdown body hash does not match `../credence-docs/assets/attestations.json`.
- **Version drift:** Frontmatter `verified_version` disagrees with the receipt, or exceeds `pyproject.toml`.
- **Invalid metadata:** Malformed `last_verified` date (`YYYY-MM-DD`) or unrecognized `reader_level`.
- **Signature or manifest error:** Invalid Ed25519 signature, missing receipt, or orphaned receipt (a manifest entry whose markdown file was deleted).
- **Stub body:** Fewer than 150 words for `docs/` or 200 words for `blog/`.

Untouched pages holding an older valid `verified_version` pass cleanly.

---

## 3. Staleness Reports & Selective Full-Read Sweeps

A **Full-Read sweep** is an intentional audit of the entire collection of docs and blog essays run before major milestones rather than on every merge. Start with the staleness report:

```bash
just docs-staleness
# Equivalent CLI command:
poetry run credence audit-docs --staleness --lens surface
```

Switch `--lens` to adjust output detail:

- `--lens surface` (default): Summary table of version lag and advisory counts.
- `--lens focus`: Per-file list of stale files and readability warnings.
- `--lens forensic`: Machine-readable JSON with `reader_level` and warning arrays for splitting sweeps across reviewers.

```bash
poetry run credence audit-docs --staleness --lens focus
poetry run credence audit-docs --staleness --lens forensic
```

`--staleness` runs offline and always exits with code 0. It flags non-blocking advisories so readability checks never become brittle merge blockers:

- Wide tables (5 or more columns) or long table cells (over 140 characters).
- Bloated callout boxes (over 80 words) or long paragraphs (over 100 words).
- Dense backticking (6 or more code spans or 3 or more backticked plain numbers in one paragraph).
- Legacy pre-v2.22 CLI subcommands, retired AI model IDs cited as active defaults, or copy-pasted boilerplate footer sections.

To run a Full-Read sweep, review every stale or flagged file against live code and its target `reader_level` (fixing real drift along the way). Only after every file is verified should a maintainer re-stamp the full collection at once:

```bash
poetry run credence audit-docs --verify-all --confirm-full-read
```

> [!WARNING]
> Running `--verify-all` without `--confirm-full-read` exits with code 1 to prevent accidental mass-stamping. The deprecated `--update` flag exits with code 2 with migration guidance.

---

## 4. Verify Locally

Run the verification suites from `credence/`:

- **CLI unit tests:** Hermetic offline tests for `audit-docs` and `docs-impact`.
- **Documentation governance suite (`just test-docs`):** Runs `tests/governance/test_docs_integrity.py` across `../credence-docs/`, enforcing signatures, content hashes, links, CLI flags, and markdown rendering.
- **Browser badge suite (`just test-web-crypto`):** Verifies `<credence-badge>` WebCrypto behavior in headless Chromium (requires Node.js and Playwright).

```bash
poetry run pytest tests/unit/cli/test_docs_audit.py tests/unit/cli/test_docs_impact.py -v
just test-docs
just test-web-crypto
```

---

## Related Reading

- [Embeddable Attestation Badges Blueprint](/docs/blueprints/embeddable-attestation-badges-and-anti-tamper)
- [The Invariant Bible](/docs/invariants) — Cryptographic Custody ([`inv-canonical-json-ed25519`](/docs/invariants#inv-canonical-json-ed25519)) and Human Review Gates ([`inv-mk1-eyeball`](/docs/invariants#inv-mk1-eyeball))
