---
title: Release Changelog
description: Version history, release notes, and milestone accomplishments across the Credence network.
since_version: v1.0.0
verified_version: v2.35.4
last_verified: 2027-01-01
last_edited: 2027-01-01
---

# Release Changelog

## [2.35.4] - 2027-01-01

### Fixed
- **Unconditional Cloud Run `CREDENCE_EDGE_ORIGIN_SECRET` Mount (`credence`)**:
  - Removed the silent `gcloud secrets describe ... >/dev/null 2>&1` pre-check in `.github/workflows/deploy-backend.yml` and `.github/workflows/deploy-dev.yml` that failed with `PERMISSION_DENIED` under least-privilege `roles/secretmanager.secretAccessor` and silently omitted `CREDENCE_EDGE_ORIGIN_SECRET` from deployed Cloud Run revisions. Both workflows now mount `CREDENCE_EDGE_ORIGIN_SECRET=credence-edge-origin-secret:latest` unconditionally, locked by a regression assertion in `tests/unit/server/test_rest_hardening.py`.
- **Honest Cloudflare Edge Cache Purge Diagnostics (`credence`)**:
  - Updated `.github/workflows/deploy-edge.yml` to add `--retry 3 --retry-delay 2` and inspect `.success // false` on Cloudflare's `purge_cache` JSON response, emitting a `::warning::` annotation instead of a false `✅` banner when token permissions reject the purge.

### Changed
- **Optional Dedicated Trusted Worker Pubkey Wiring (`credence`)**:
  - Added optional `CREDENCE_TRUSTED_WORKER_PUBKEYS` passthrough in `deploy-backend.yml` (`vars.CREDENCE_TRUSTED_WORKER_PUBKEYS`), `deploy-dev.yml` (`vars.CREDENCE_DEV_TRUSTED_WORKER_PUBKEYS || vars.CREDENCE_TRUSTED_WORKER_PUBKEYS`), and `terraform/{variables,cloud_run}.tf` (`var.trusted_worker_pubkeys`), using `--set-env-vars="^;^..."` escaping so comma-separated 64-hex Ed25519 pubkeys pass cleanly to Cloud Run.
- **Operational & Mempool Trust-Anchor Runbooks (`credence-agent`, `credence-docs`)**:
  - Documented the least-privilege `secretAccessor` unconditional mount rule and semicolon `--set-env-vars` delimiter in `skills/cloudrun-ops/SKILL.md`, documented the `v2.35.2`–`v2.35.3` trust-anchored mempool quorum and anti-lockout invariants in `skills/mesh-cluster/SKILL.md`, and updated `docs/deployment-cloudrun.md` to reflect unconditional `CREDENCE_EDGE_ORIGIN_SECRET` mounting and optional `CREDENCE_TRUSTED_WORKER_PUBKEYS` wiring.

## [2.35.3] - 2027-01-01

### Changed
- **Release Tooling & PR Automation Hardening (`credence`, `credence-agent`)**:
  - Normalized optional leading `v` prefixes with strict semver validation across `just sync-version`, `just git-tag`, `just tag-push`, and `just release`, demoting the manual bare-semver warning out of `credence-agent/overrides/release-lifecycle.md` into Tier 2 tests.
  - Added `just tag-push <version>` for sandbox-split topological tag pushes (`credence-docs` -> `credence-agent` -> `credence`).
  - Added optional `--body-file` support and out-of-repo `tempfile` handling to `credence-agent/scripts/manage_pr.py` and `just pr-create` / `just pr-update`, and updated the stale `FastAPI` plane label to `Starlette`.

### Fixed
- **Cross-Tier Offline Test Isolation & Zero-Key UX Test Parity (`credence`)**:
  - Scrubbed `_AMBIENT_SECURITY_VARS` and `CREDENCE_TRUSTED_WORKER_PUBKEYS` across all non-`e2e` pytest tiers (`unit` and offline `integration`) in `tests/conftest.py` and updated `tests/integration/test_zero_key_ux.py` to assert the versioned `HEURISTIC_ENGINE_VERSION` method string.

## [2.35.2] - 2027-01-01

### Security
- **Trust-Anchored Mempool Quorum & Anti-Pre-Stuffing Defense (`P0-S2-1`, `credence`)**:
  - Added `CREDENCE_TRUSTED_WORKER_PUBKEYS` and `credence/server/api/queue_trust.py` to require at least one sovereign trust anchor (authenticated operator submission, allowlisted/node/Genesis Ed25519 key, or graduated veteran volunteer with at least 5 concordant finalized rounds, quality score at least 0.75, and zero slashes or grounding rejections) before a mempool job can finalize consensus.
  - Kept unanchored Sybil quorums provisional (`is_consensus_ready=False`, `awaiting_trust_anchor=True`, zero materialized `Audit` rows, zero telemetry/graduation accrual) and required `trust_anchored: true` on cached `AuditJob` verdicts served by `credence_check_url`.
  - Computed authoritative consensus strictly across trust-anchored participants, added `MEMPOOL_UNANCHORED_PROVISIONAL_METHOD` (`worker_unanchored_provisional`) to `NON_AUTHORITATIVE_AUDIT_METHODS` so unanchored newcomer smears never reach `/api/reports` or badges, immediately slashed severe unanchored outliers (deviation >= 40.0), added anti-lockout claim/submit rescue for trusted workers, bounded unanchored staging per job, and enforced a 60/min per-IP claim rate limit for unanchored callers.
- **Bounded `credence_verify_and_anchor` Storage & Rate Limit (`P1`, `credence`)**:
  - Enforced `MAX_ANCHOR_VIOLATIONS = 100` (`status="rejected"`) and a 20/min per-IP sliding-window rate limit (`status="rate_limited"`) for unauthenticated remote HTTP callers on `credence_verify_and_anchor`.

### Documentation
- Updated `docs/protocols/open-epistemic-mempool.md` and `docs/protocols/fastmcp.md` to document trust-anchored quorum finalization, anti-lockout rescue, unanchored provisional isolation, and `credence_verify_and_anchor` violation and rate limits.

## [2.35.1] - 2027-01-01

### Fixed
- **Hermetic Static Web Catalog Test Isolation & Cron OIDC Env Scrubbing (`credence`)**:
  - Extracted `DEFAULT_WEB_REPORT_DIR` in `credence/germinate.py` and added an `autouse` pytest fixture in `tests/conftest.py` redirecting default `export_catalog_to_disk(output_dir=None)` writes into `tmp_path` so parallel test suites never mutate tracked `web/credence.report/reports.json` or `web/credence.nexus/genesis_attestations.json`.
  - Added `CREDENCE_CRON_AUDIENCE` and `CREDENCE_CRON_SERVICE_ACCOUNT_EMAIL` to `_AMBIENT_SECURITY_VARS` in `tests/conftest.py` with unit coverage in `tests/unit/test_conftest_isolation.py`.

### Changed
- **Cloud Run Ops Skill Alignment (`credence-agent`)**:
  - Updated `credence-agent/skills/cloudrun-ops/SKILL.md` to replace stale `145ms -> 413.8 audits/min` synthetic velocity guidance with `v2.35.0` honest telemetry rules, align hermetic ASGI testing with zero internal mocking, fix section numbering, and document Cloudflare `wrangler versions secret put --env=""`, Cloud Run Gen2 pipe-delimited `CREDENCE_CRON_AUDIENCE`, and live probe pacing.

## [2.35.0] - 2026-12-31

### Security
- **Operator-Gated Mesh Ingestion & Quorum Protection (`P0-NEW-1`, `credence`)**:
  - Required operator authentication (`_check_admin_auth`) on `POST /api/mesh/submit`, `/api/mesh/submit-attestation`, and `/api/mesh/submit-batch`, directing anonymous volunteer nodes to the quorum-enforced mempool (`/api/queue/claim` -> `/api/queue/submit`). Enforced `validate_violation_safety`, score/band consistency, `audited_at` skew bounds (`+5 min` / `-365 d`), canonical `evaluation_method` allowlisting, and `MAX_MESH_BATCH_SIZE = 50`.
  - Added `MESH_UNVERIFIED_CONTRIBUTOR_METHOD` to `NON_AUTHORITATIVE_AUDIT_METHODS`, updated CLI and MCP mesh clients to forward `CREDENCE_ADMIN_API_KEY`, and removed the hardcoded `"inmaricopa"` feed fallback from `cli/commands/mesh.py`.
- **Fail-Closed Cloud Scheduler OIDC Auth on `/cron/boredom` (`P0-NEW-2`, `credence`)**:
  - Implemented RS256 Google OIDC JWT verification (`verify_google_oidc_jwt` with JWKS TTL/cooldown caching and multi-audience `CREDENCE_CRON_AUDIENCE` allowlist) alongside `_check_cron_or_admin_auth`, and restricted `/cron/boredom` to `POST`/`OPTIONS` only.
- **Fail-Closed Publisher SVG Badges (`P0-NEW-3`, `credence`)**:
  - Replaced the legacy `85% CLEAN` default on `GET /api/badge/publisher/{domain}` with exact normalized SQLite publisher lookups that fail closed to a grey `UNAUDITED` SVG badge when zero public audits exist.
- **REST Route, Database & Admin Cockpit Hardening (`P1-1`, `P1-3`, `P1-6`, `credence`, `credence-docs`)**:
  - Restricted `/api/db/export-pack` and six state-mutating endpoints (`/api/cost/budget`, `/api/audit`, `/api/germinate`, `/api/roots/expand`, `/api/boredom/cycle`, `/api/feeds/sentinel`) to `POST`/`OPTIONS`, gated `/api/db/export-pack` and `/api/domain/appeal/{domain}` behind operator auth, bounded `/api/db/restore` to `CREDENCE_BACKUP_DIR`, made `GET /api/domain/reputation/{domain}` strictly read-only, and added `400` validation guards for malformed query parameters.
  - Extracted inline script from `admin.credence.run/index.html` into zero-`innerHTML` `web/assets/pages/admin-init.js` (484 LOC), removed hardcoded tenant strings and stale `Gemini 3.7` labels, wired dynamic daemon/node/cache hydration, enforced `if (!res.ok)` error handling, and switched export-pack to `POST`.
  - Wrapped restored inline HTML tags with `sanitizeHtml(...)` in `credence-docs/modules/formatters.js` and applied `CSS.escape(...)` to anchor queries in `credence-docs/modules/doc-loader.js`.

### Performance
- **Bounded Production SQL Queries & Non-Blocking Viewer Hydration (`P0-NEW-4`, `credence`)**:
  - Added `index=True` and idempotent `CREATE INDEX IF NOT EXISTS` hooks in `init_db()` for `feeditem(discovered_at)`, `feeditem(processing_status)`, and `audit(evaluation_method)`.
  - Replaced full-table ORM hydration with SQL `ROW_NUMBER()` deduplicated `LIMIT`, `COUNT(*)`, `CASE`, and `GROUP BY` aggregations across `audits.py`, `merit.py`, `topology.py`, and `stats.py`.
  - Updated `viewer.html` (`viewer-catalog.js`, `viewer-init.js`) to render and verify `./reports.json` immediately while merging `/api/reports?limit=50` asynchronously under a 2.5 s `AbortController` timeout.

### Fixed
- **Honest Telemetry, Real Feed Eviction & N3 Infra Wiring (`P1-2`, `P1-4`, `P1-5`, `credence`)**:
  - Removed fabricated `"Science & Health"` weather rows, hardcoded `145.0 ms` / `413.8 evals/min` stats, hardcoded peer count floors, and synthetic `00..00` leaderboard rows.
  - Hydrated real `AuditReport` inputs in `feeds/sifter.py:run_sifting_cycle` so low-quality feeds (`F_j < 0.40`) genuinely evict to quarantine.
  - Declared `credence-edge-origin-secret` in Terraform (`secret_manager.tf`, `cloud_run.tf`) and wired conditional Cloud Run mounting alongside `CREDENCE_CRON_SERVICE_ACCOUNT_EMAIL` and `CREDENCE_CRON_AUDIENCE` in `deploy-dev.yml` and `deploy-backend.yml`.

## [2.34.5] - 2026-12-21

### Fixed
- **Initial-Paint Scroll Reset in Docs Loader (`credence-docs/modules/doc-loader.js`)**:
  - Moved `window.scrollTo(0, 0)` to run immediately upon rendering Markdown DOM (before async `assets/attestations.json` binding) so early-scrolling readers are never snapped back to the top when badge receipts resolve.

### Added
- **Shift-Left Docs Portal UI Regression Gate (`credence/tests/governance/test_web.py`)**:
  - Added hermetic loopback Playwright gate asserting zero horizontal overflow at `390×844` across the Homepage Hub, Playgrounds Hub, and articles; `scrollWidth <= clientWidth` across all four desktop Launchpad code panels; zero duplicate leading numbers in `.page-outline-link`; and working `#back-to-top-btn` scroll-reveal and click-to-top behavior.
- **Docs Verification Skill Guardrails (`credence-agent/skills/docs-verification/SKILL.md`)**:
  - Documented the `formatters.js` currency-pair `$X ... $Y` math-swallow hazard and the zero-hardcoded-doc-count rule for landing copy.

## [2.34.4] - 2026-12-21

### Added
- **Three New Zero-Build Interactive Playgrounds (`credence-docs/modules/playgrounds/modern-sim.js`, `docs/playground.md`)**:
  - **Astroturf Topic Entropy Collapse Lab (`#playground-entropy-lab`)**: Client-side [Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy) engine with bit-for-bit parity against `credence/pipeline/entropy.py`, 3 live presets (*Balanced Civic Beat*, *"Pizza Hut" Promo Flood*, *Syndicated Spin Cycle*), `< 0.30` quarantine gauge, and top-3 term concentration bars.
  - **Open Epistemic Mempool & Model-Lineage Sybil Lab (`#playground-mempool-lab`)**: Multi-model consensus sandbox comparing independent families against cloned same-lineage Sybil workers (`1/count_family` down-weighting), atomic lease expiry, and [Galileo Override](/docs/mathematics/formula-reference#formula-galileo-override).
  - **Live Read-Time & Content Attestation Estimator (`#playground-readtime-lab`)**: Directly reuses `computeReadTime()` from `modules/read-time.js` across all 4 reader personas alongside live W3C WebCrypto `SHA-256` content hashing.
- **Five New *The Wetware Chronicles (Rule SPJ-42.0)* Essays (`credence-docs/blog/`)**:
  - [`210-lies-in-four-seconds.md`](/blog/210-lies-in-four-seconds), [`death-by-backtick.md`](/blog/death-by-backtick), [`the-library-with-no-front-door.md`](/blog/the-library-with-no-front-door), [`fresh-eyes-for-a-blind-author.md`](/blog/fresh-eyes-for-a-blind-author), and [`when-the-quota-runs-dry.md`](/blog/when-the-quota-runs-dry) — chronicling the `v2.34.x` honest verification, Mk.1 Eyeball typography, V2 homepage prototyping, cold-start `fresh-reader`, and all-Gemini swarm milestones with zero staleness advisories.

### Changed
- **Playgrounds Sidebar Ordering, Category Filter & Live Model Comparator (`app.js`, `modules/playgrounds/index.js`, `docs/lab-*.md`)**:
  - Reordered `Interactive Playgrounds` to put *Interactive Playgrounds Hub* first and removed stale `Playground 13:` / `Playground 14:` prefixes from *Content Evolution Lab* and *Adversarial Badge Lab*.
  - Added interactive category filter chips (`All`, `Core Forensics`, `Crypto & Badges`, `Mesh & Consensus`, `Models & FinOps`) on `docs/playground.md` with automatic filter reset on ToC click, `hashchange`, and `popstate`.
  - Synced Playground #7 (`MODELS_PRICING`) directly to live `credence/pipeline/model_registry.py` (Gemini 4 Hydrogen/Neon/Carbon, local Ollama DeepSeek-R1/Qwen3 14B reasoning models, DeepSeek-R1 API, and Claude Sonnet 5.5).

## [2.34.3] - 2026-12-21

### Added
- **Documentation Homepage Hub (`credence-docs/modules/homepage.js`)**:
  - Dedicated full-width landing hub at `docs.credence.run/` (`dev.credence.run/docs`) featuring a blueprint-mesh Split Evidence Hero with an interactive 3-tab Credence Audit Receipt preview, illustrated Playgrounds & Featured Case Study spotlight banners, a full-width 4-tab Interactive Launchpad with copyable role snippets, a filterable full-width ruled editorial Explore by Section directory (with one-sentence document summaries and zero hardcoded doc counts), and a Quick Reference strip. `docs/intro.md` remains an intact Ed25519-attested article at `/intro`.
- **Canonical Credence Formula Reference (`docs/mathematics/formula-reference.md`)**:
  - Authoritative 20-formula catalog (`#formula-raw-suspicion` through `#formula-bittorrent-savings`) verified 1-to-1 against live Python source modules with display equations, variable tables, and stable heading anchors (`{#formula-...}`).
- **Mechanized Density-Aware Read-Time Engine (`modules/read-time.js`, `credence/cli/commands/docs_impact.py`)**:
  - Live-computes honest `⏱️ X min read` pills on every non-exempt doc and essay from body structure (prose words calibrated to 4-tier `reader_level` WPM, fenced code words, display/inline equations, table rows, and illustrations), ignoring stale manual `frontmatter.read_time` and enforced by a Python ↔ Node cross-language parity gate.
- **Native `<dialog>` Command Palette Search (`modules/search.js`)**:
  - Replaces sidebar DOM hiding with a keyboard-driven (`⌘K` / `/`) modal searching all 214 docs and essays across Docs and Blog, with scope filter chips and direct `#inv-*` / `#formula-*` anchor jumping.

### Changed
- **5-Section Top Navigation, Scoped Sidebar & 2-Column Balanced Layout (`index.html`, `404.html`, `modules/nav.js`, `styles.css`)**:
  - Replaced the overloaded 15-category, 3-Tier `340px` sidebar and competing right-hand `.toc-sidebar` (3 simultaneous scrollbars) with a compact top section switcher (`Home`, `Start`, `Guides`, `Specs`, `Ops`, `Blog`), a streamlined `310px` active-section sidebar (freely collapsible and drag-resizable on desktop; off-canvas drawer at `<=960px`), and an expanded-by-default collapsible in-page `h2` outline (`<details class="page-outline" open>`) placed after the opening intro paragraph.
  - Unified `.markdown-body` into a balanced `820px` column edge-to-edge (removing mismatched `72ch` inner prose caps), softened inline `<code>` to a borderless surface, switched `.math-inline` to a serif/math font stack, and repaired 4 dead legacy footer routes.
- **Upgraded Mk.1 Eyeball Heuristics & Targeted Cleanup Sweep (`docs_impact.py`, `docs-verification/SKILL.md`, `credence-docs`)**:
  - Expanded non-blocking `backtick-heavy` advisories to cover bullet lists and whole-doc inline-code density (`>= 12%`) and added `inline-formula-clutter` advisories.
  - Cleaned 117 flagged docs and essays in a targeted Phase B sweep (`backtick-heavy` 56 → 0, `inline-formula-clutter` 80 → 1 protected HTML cards, 361 verified `/docs/mathematics/formula-reference#formula-*` links added, 0 broken anchors) while leaving 97 already-clean docs untouched at their prior `verified_version`.

## [2.34.2] - 2026-12-20

### Fixed
- **Unwrapped JSON Output on `--lens forensic` (`credence/cli/commands/docs_impact.py`, `tests/unit/cli/test_docs_impact.py`)**:
  - Replaced `console.print(json.dumps(...))` with unwrapped `print(json.dumps(...))` in `render_impact_report` and `render_staleness_report` so piped `json.loads()` never fails on Rich line wrapping; added hermetic unit test coverage.
- **CLI / Justfile / TUI Drift Surfaced by Full-Read Sweep (`credence/cli/dispatch.py`, `credence/just/engine.just`, `credence/tui/app.py`)**:
  - Wired `credence governor` alias into `dispatch.py` (`("quota", "cost", "profile", "governor")`) with unit test coverage.
  - Updated `just sifter-run` and `just sifter-bootstrap` in `just/engine.just` to invoke live `credence sifter` and `credence germinate --burst 3` instead of removed `--once` / `bootstrap-presets` flags.
  - Removed the hardcoded `(36 Canonical Rules)` count from the TUI taxonomy tree header in `credence/tui/app.py`.
- **Docs-Portal Active-Model Parity (`credence-docs/app.js`, `modules/playgrounds/forensic-sim.js`, `docs/sitemap.md`)**:
  - Updated retired `Gemini 3.7 Flash` UI labels and comparator pricing to live `Gemini 4 Hydrogen` (`$0.15/$0.60`).

### Changed
- **Overlay Sync & Low-Churn Proof (`credence-agent/overrides/knowledge-governance.md`)**:
  - Updated the Credence `knowledge-governance` overlay to reflect all 7 domain skills and honest `originally_posted` / body-hash-driven `last_edited` frontmatter provenance, synced via `just sync-overlays`.
  - Dogfooded the change-scoped `just sync-version 2.34.2` patch workflow: only `docs/changelog.md` and `docs/sitemap.md` advanced to `v2.34.2`, leaving the remaining 211 verified docs and essays untouched at `v2.34.1`.

## [2.34.1] - 2026-12-20

### Fixed
- **First Selective Full-Read Sweep Across All 213 Docs & Living Blog Essays (`credence-docs`)**:
  - Audited all `142` `docs/` guides/specs and `71` `blog/` essays against live `v2.34.0` code (`credence/cli/main.py`, `config.py`, `model_registry.py`, `scoring.py`, `mesh/`, `server/mcp/server.py`, and `Justfile`), editing `196` files (`-2,593` net lines of stale filler and fabricated stubs removed) while leaving `15` already-accurate files byte-unchanged so `last_edited` stays honest.
  - Cleared `156` of `160` corpus advisories: stripped all `58` synthetic zombie boilerplate tails (`58 -> 0`), repaired all `6` pre-`v2.22` legacy CLI command docs (`6 -> 0`), updated retired active model defaults (`Gemini 3.7 Flash` / `gemini-2.5-flash-lite`) to live Gemini 4 Hydrogen/Neon/Carbon profiles while preserving historical benchmark tables and verbatim signed receipts, and resolved bloated callouts (`11 -> 0`), dense backticking (`20 -> 0`), wide tables (`42 -> 2` exempt/auto-generated), and long table cells (`18 -> 1` exempt).
  - Corrected formal math and parser defects in deep technical specs (`docs/mathematics/`, `docs/mesh-engineering/`, `docs/security/`, `docs/protocols/`), including Barrat-Weigt clustering arithmetic (`C(0.20) = 0.256`), corrupted `\beta`/`\rightarrow`/`\frac` LaTeX escapes, scoring formula parity (`HEURISTIC_MAX_CONFIDENCE_CEILING = 0.25`, `tau = 12.0`), and MCP 23-tool read-only HTTP allowlist documentation.
  - Honestly re-stamped all `213` attested files to `v2.34.1` via `credence audit-docs --verify-all --confirm-full-read` with fresh Ed25519 signatures and body-hash-driven `last_edited` dates.

### Changed
- **Tightened Objective Docs Governance Gates (`credence/tests/governance/test_docs_integrity.py`)**:
  - Removed the `legacy_pre_v222_subcommands` grandfather allowlist from Gate 3 (`test_docs_cli_commands_and_flags_validity`) now that all 213 files match live `build_parser()` subcommands.
  - Added a narrow regression guard (`test_zero_zombie_boilerplate_tails_in_docs`) banning the copy-pasted four-invariant-gate boilerplate filler while keeping prose/table/backtick Mk.1 Eyeball checks as non-blocking warnings in `credence audit-docs --staleness`.

## [2.34.0] - 2026-12-20

### Added
- **Honest Change-Scoped Docs Verification & 4-Tier Persona Impact Engine (`credence/cli/commands/docs_audit.py`, `credence/cli/commands/docs_impact.py`)**:
  - Replaced blanket release-time stamping (`credence audit-docs --update`, now failing loudly with exit code 2 and migration guidance) with merge-safe differential verification: `--verify --files ...`, `--verify-changed [--base main]`, read-only `--check`, and guarded `--verify-all --confirm-full-read`.
  - Added body-hash-driven `last_edited` tracking: `last_edited` is written only when a markdown body's `content_sha256` actually changes relative to its prior signed receipt, preserving original `date` and avoiding fabricated edit timestamps on unchanged reviews.
  - Added `credence audit-docs --impact` (`just docs-impact`) combining a declarative subsystem routing map with a reverse code-reference scan and deterministic 4-tier `fresh-reader` persona resolution (`domain-expert`, `senior-engineer`, `junior-engineer`, `vibe-coder`, with optional `reader_level:` frontmatter overrides).
  - Added `credence audit-docs --staleness` (`just docs-staleness`) reporting version lag, resolved `reader_level`, and non-blocking Mk.1 Eyeball & drift advisories (wide tables, long table cells, bloated callouts, dense backticking, legacy CLI references, retired active models, and zombie boilerplate tails — always exit code 0).
  - Added `just docs-verify` in `credence/just/quality.just` and switched `just sync-version` in `credence/just/release.just` to `credence audit-docs --verify-changed --base main`.
- **Honest Docs Freshness UI & Mk.1 Eyeball Typography (`credence-docs/modules/markdown-parser.js`, `credence-docs/styles.css`)**:
  - Rendered honest per-file `Verified for <version>` (green `verified-latest` vs. amber `verified-older` with `last_verified` tooltip), `Originally posted <date>`, and body-hash-driven `Last edited <date>` badges with full HTML escaping.
  - Capped prose reading measure (`p`, `ul`, `ol`, `blockquote`, `.alert-box`) at `72ch` while keeping tables, code blocks, and `.doc-illustration` full-width, and softened inline `<code>` styling to stay visually distinct from `#38bdf8` links.
- **`docs-verification` Skill & Updated Overlays (`credence-agent/skills/docs-verification/SKILL.md`, `overrides/release-lifecycle.md`, `skills/invariant-audit/SKILL.md`)**:
  - Codified the branch-scoped Fast Path, selective Full-Read sweep protocol, 4-tier `fresh-reader` persona matrix, and Mk.1 Eyeball advisory rubric; synced standalone overlays via `just sync-overlays`.

### Changed
- **Upgraded CI Gate 1, Gate 3 Semver Strictness & Gate 6 Anti-Stub Floor (`credence/tests/governance/test_docs_integrity.py`)**:
  - Upgraded Gate 1 (`test_docs_attestation_and_manifest_version_parity`) from forcing blanket `verified_version == current` bumps to verifying real per-file `content_sha256` match against disk, valid semver `verified_version <= current`, frontmatter-to-receipt parity, zero missing/orphaned receipts, and valid Ed25519 signatures.
  - Fixed Gate 3 (`test_docs_cli_commands_and_flags_validity`) to parse semver `>= (2, 22, 0)` instead of matching `v2.2[2-9]`, closing the strict-flag blind spot on `v2.30+` docs.
  - Replaced Gate 6's inflated 450–700 word floor (`test_docs_minimum_meaningful_length`) with an honest anti-stub floor (150 words for `docs/`, 200 for `blog/`), removing the incentive for synthetic boilerplate padding.
- **Refreshed Walkthrough 06 (`credence-docs/docs/walkthroughs/06-embeddable-badges-and-docs-self-auditing.md`)**:
  - Rewrote [Walkthrough 06](/docs/walkthroughs/06-embeddable-badges-and-docs-self-auditing) to document the fail-closed `<credence-badge>` flow and change-scoped `credence audit-docs` commands, stripped its zombie boilerplate tail, and verified it via the upgraded `fresh-reader` cascade.

## [2.33.1] - 2026-12-20

### Fixed
- **CLI Stdin Piping for `credence evaluate` (`credence/cli/dispatch.py`, `tests/unit/cli/test_cli_evaluate_stdin.py`)**:
  - Wired `credence evaluate` to read piped text from `sys.stdin` whenever the positional `text` argument is omitted or `-` is passed, and exit cleanly with code `2` on empty/TTY stdin instead of raising `AttributeError`.
  - Added 4 hermetic unit tests in `tests/unit/cli/test_cli_evaluate_stdin.py`.

### Changed
- **PR Brief & Release Lifecycle Overlays (`credence-agent/overrides/`, synced to `credence/.agents/overrides/`)**:
  - Updated `overrides/pr-brief.md` to require an explicit bulleted list of every Newly Added and Refreshed doc/blog linked directly to its rendered Dev URL (`https://dev.credence.run/blog/<slug>` and `https://dev.credence.run/docs/<path>`) in both PR descriptions and `walkthrough.md`, and updated the QA checklist gate range to `Gates 1–18`.
  - Updated `overrides/release-lifecycle.md` with exact Dev rendered blog/doc URL conventions and a `validate-pr` reminder that conventional PR titles must be passed upfront (or followed by a `synchronize` push after `gh pr edit`).

## [2.33.0] - 2026-12-20

### Added
- **New Research Essays & Open-Weights Benchmarking Cookbook (`credence-docs`)**:
  - Published [The Grounding Paradox: Why 100% Verbatim Citations Don't Stop a 70B Model from Flunking ProPublica](/blog/the-grounding-paradox-open-weights-on-real-news), unpacking the `v2.32.0` dual-track Colab GPU benchmark results across 6 quantized Ollama models (`8B`–`70.6B`) and the `ollama/deepseek-r1:14b` reasoning breakthrough.
  - Published [Auditing Our Own Receipts: How Cold-Start Adversarial Verification Caught What 560 Unit Tests Missed](/blog/auditing-our-own-receipts), documenting the `v2.32.0` retraction, AST write-sink guard, cross-vendor routing fix, and mutation-tested entropy parity regexes.
  - Published [Cookbook: Zero-API-Spend Open-Weights Benchmarking on Google Colab GPUs](/docs/cookbooks/colab-gpu-open-weights-benchmarking), a reproducible 12-cell Ollama + `colab-mcp` runbook for Track A and Track B sweeps with mandatory `runtime.unassign()` teardown.
  - Registered all three publications in `credence-docs/app.js` and verified all four new/refreshed docs through a multi-pass `fresh-reader` top-down cascade (`senior-engineer` + `junior-engineer` + live code accuracy verification).

### Fixed
- **Null-Safe LLM Violation Parsing (`credence/pipeline/subagents.py`, `credence/tests/unit/pipeline/test_subagents.py`)**:
  - Extracted defensive JSON extraction and field-coercion helpers (`_extract_json_dict`, `_coerce_violation_finding`) across `parse_cluster_response`, `parse_specialist_response`, and `parse_satire_response` (472 LOC `< 500`) so JSON `null` citations (`"quote_or_element": null`, observed live on `ollama/gemma3:27b` during Track B `track_b_01`), null `reasoning`/`summary`/`confidence`, or non-dict list entries degrade cleanly into `is_grounded=False` rejections instead of crashing the 14-cluster article pass into offline heuristic fallback.
  - Added 7 hermetic unit tests in `tests/unit/pipeline/test_subagents.py`.

### Changed
- **Operational Skills & Sovereign Air-Gap Documentation (`credence-agent`, `credence-docs`)**:
  - Updated `credence-agent/skills/invariant-audit/SKILL.md` (documenting Shift-Left Gates 17 & 18) and `credence-agent/skills/epistemic-benchmark/SKILL.md` (adding the Dual-Track Open-Weights Colab/Ollama Protocol and `resolve_compatible_model_id` guard).
  - Updated `credence-docs/docs/roadmap.md` (retiring remaining `gemini-3.8-flash` / `~3.8s` references and adding Horizon 2 Item `#12` for Open-Weights Reasoning Volunteer Worker Calibration) and refreshed `credence-docs/docs/portability/local-llm-airgap.md` around empirically calibrated `ollama/deepseek-r1:14b`, `OLLAMA_BASE_URL` / `OLLAMA_MODEL`, `systemd` + macOS + offline `.tgz`/wheelhouse procedures, and honest `2/6` control-review guidance.

## [2.32.0] - 2026-12-20

### Added
- **Live Colab GPU Open-Weights Volunteer-Worker Benchmark (`data/benchmarks/tournament_v2_32_open_weights.json`, `credence`)**:
  - Executed a live dual-track open-weights benchmark via Ollama `0.40.25` across `NVIDIA L4` (`23,034 MiB`) and `NVIDIA A100-SXM4-40GB` (`40,960 MiB`) GPUs (`$0.00` external API spend) covering 6 quantized models (`ollama/llama3.1:8b`, `ollama/gemma3:12b`, `ollama/qwen2.5:14b`, `ollama/deepseek-r1:14b`, `ollama/gemma3:27b`, and `ollama/llama3.3:70b-instruct-q3_K_M`).
  - Evaluated both **Track A** (`calibration_corpus_v1.json`, `N=104` synthetic LLM-labeled ~27-word corpus at `batch_size=1` `single_article_ms` + 24-article `batch_size=4` probe) and **Track B** (real archived DOM replay cohort `N=12`: `6` `inmaricopa.com` + `6` investigative controls across `themarkup.org`, `www.npr.org`, and `www.propublica.org`, 180 full multi-agent calls per model), establishing that reasoning-distilled `ollama/deepseek-r1:14b` achieves the highest open-weights `RuleMicroF1` (`0.3784`) and strongest real-DOM separation (`InMaricopaMean=57.72` vs. `ControlsMean=34.23`, `FP>LOW=2/6`, Spearman $\rho=0.5552$), whereas non-reasoning open-weights models (`llama3.1:8b`, `gemma3:12b`, `gemma3:27b`, `llama3.3:70b`) collapse to `6/6` control false positives.
- **Evidence Integrity Shift-Left Gates (`credence/tests/governance/test_docs_integrity.py`)**:
  - Added Gate 17 (`test_zero_test_files_write_into_data_benchmarks`) scanning `credence/tests/` via AST to guarantee zero test files write or copy into `data/benchmarks/`.
  - Added Gate 18 (`test_entropy_formula_constants_parity_with_invariants_doc`) enforcing exact anchored regex parity between `credence/pipeline/entropy.py` constants (`ASTROTURF_ENTROPY_THRESHOLD`, `_MATTR_MIN_TOKENS`, `_MATTR_SCALE_FACTOR`, `mattr_window`, `default_below_min_tokens`, `min_articles`) and `credence-docs/docs/invariants.md`.

### Fixed
- **Live Profile Model Routing, Cross-Vendor Guard, Fail-Closed Spend Cap & `agy models` Catalog Gate (`P1-15`, `P1-16`, `P1-17`, `P2-1`, `credence`)**:
  - Extended `get_llm_provider(provider_override, model_id)` in `credence/pipeline/adapters.py` (441 LOC) with `resolve_compatible_model_id` in `credence/pipeline/adapters_thinking.py` and wired `evaluate_snapshot` + `credence/pipeline/evaluator_routing.py` (keeping `evaluator.py` at 443 LOC) so `COST_PROFILES` (`primary_model`, `triage_model`, `escalation_model`) execute live for Gemini/Antigravity/Vertex while preserving vendor defaults for Anthropic, OpenAI, Ollama, DeepSeek, and custom OpenAI-compatible environments.
  - Hardened `compute_call_cost_usd` in `credence/pipeline/cross_model_scoring.py` to fail closed (`UnpricedModelError(ValueError)`) on unregistered models when dispatching to billable API venues (`venue="api"` or default `allow_unpriced=False`).
  - Updated `credence/pipeline/model_registry.py` (`gemini-helium` registered; `"antigravity-harness"` removed from rotated-off `gemini-3.8-flash`, `gemini-4-argon`, `gpt-oss-120b`), extended `credence models check --live` in `credence/cli/commands/models.py` to inspect `agy models` via `shutil.which("agy")` with graceful sandbox error handling alongside the Gemini REST API, aligned `COST_PROFILES` (`FREE`/`ECONOMY`/`BALANCED`) and worker CLI default onto `google/gemini-4-hydrogen`, and expanded `credence check --profile` and `credence evaluate --profile` in `credence/cli/main.py` to accept all 5 profiles (`offline`, `free`, `economy`, `balanced`, `ultra`).

### Changed
- **Benchmark Provenance Integrity, Case-Study Reconciliation & Docs Parity (`P0-7`, `P1-11`–`P1-14`, `P1-18`, `P1-19`, `credence`, `credence-docs`, `credence-agent`)**:
  - Relabeled `data/benchmarks/model_garden_tournament_results.json` (`"run_mode": "illustrative_projection"` with explicit `projection_notice`) and refactored `test_cross_model_benchmark.py` and `test_thinking_token_benchmark.py` as deterministic unit-test projections isolated strictly to `tmp_path`.
  - Annotated `data/benchmarks/tournament_v2_26_results.json` with `corpus_label`, `latency_methodology_note`, and per-model `latency_metric` (`amortized_batch_ms` vs. `single_article_ms`) without mutating any measured metrics.
  - Rewrote `blog/the-pareto-frontier-of-truth.md`, `docs/protocols/cross-model-pareto-benchmark.md`, `blog/case-study-the-heuristic-ceiling.md`, `blog/the-4000-token-trance.md`, `docs/portability/gemini-economic-rationale.md`, `docs/agentic/04-multi-model-pareto-and-token-governance.md`, `blog/case-study-dual-tier-finops.md`, and `blog/the-art-of-not-over-engineering-ai-trust.md` to retract `v2.19.0` projection claims and lead with authentic `v2.26.0` Antigravity + `v2.32.0` Colab GPU open-weights measurements.
  - Reconciled `blog/conflict-of-pun-terest.md` and `modules/case-study.js` programmatically against `web/credence.report/reports.json` (`50` signed `inmaricopa.com` reports, `80.1` catalog DCI / `86.5` composite DCI, `84.0%` named bylines / `16.0%` generic staff, real `content_sha256` digests, zero-ellipsis verbatim quotes, and real verifiable Ed25519 `signable_payload` + `node_signature` receipts).
  - Synced `credence/CHANGELOG.md` (`2.23.1` → `2.32.0`), `docs/quickstart-worker.md`, `credence/README.md`, and `credence-agent/skills/epistemic-benchmark/SKILL.md` onto `google/gemini-4-hydrogen` and `v2.32.0` open-weights guidance; aligned `docs/invariants.md` and 4 entropy docs with exact `entropy.py` constants; and qualified all remaining `92.3%` references across `credence-docs/` as theoretical ceilings.

## [2.31.1] - 2026-12-19

### Changed
- **Wave 2 Plan D `/learn` Ops, Secret Preflight & Web Guardrails (`credence`, `credence-agent`)**:
  - Expanded `credence-agent/skills/cloudrun-ops/SKILL.md` with a 3-part GCP Secret Manager readiness preflight (secret creation, newline-trimmed `:latest` version, and `roles/secretmanager.secretAccessor` IAM binding on the active Cloud Run revision service account) plus interactive `$SHELL` detection before emitting copy-paste operator commands.
  - Updated `credence-agent/overrides/architecture-review.md` (synced to `credence/.agents/overrides/architecture-review.md` via `just sync-overlays`) to record inline HTML `<script>` coverage in the 1,000-LOC anti-god-file safety rail and the shared `web/assets/pages/dom-safety.js` contract.
  - Updated `credence-agent/skills/invariant-audit/SKILL.md` to document the `v2.31.0` inline `<script>` LOC rail, backend AST telemetry literal gate, cross-module ESM checks, and Playwright XSS/Copy-Key/deep-link/history behavioral suite.
  - Companion upstream plugin guardrails PR: `artibyrd/antigravity-customizations#18`.

## [2.31.0] - 2026-12-19

### Security
- **Zero-Mock Web Surfaces, DOM XSS Defense & Inline-Script Anti-God-File Rail (`P0-8`, `P1-9`, `P1-10`, `credence`)**:
  - Purged all fabricated web datasets (`SAMPLE_DATABASE`, `PUBLISHER_DATABASE`, `GENESIS_AUDIT_REGISTRY`, `MOCK_PUBLISHER_DATA`, `AUTHENTIC_CASE_STUDIES`, hardcoded publisher tables, synthetic `HEALTHY 100%` Nexus fallback nodes, fake Foundation `13/13` RATIFIED RFC tallies/hashes, and `'000...000'` Copy Key literals) across `credence.report/{index,viewer,history}.html`, `credence.nexus/index.html`, and `credence.foundation/index.html`. All views now render exclusively from real catalogs (`reports.json`, `/api/reports`, `/api/analytics/publishers`, `/api/v1/history/*`, `/api/rfcs`, `/keys/root.pub`) and fail closed to `.ws-empty-card` when un-audited or unreachable.
  - Added shared zero-npm DOM safety primitives in `web/assets/pages/dom-safety.js` (`escapeHtml`, `escapeAttr`, `safeHttpUrl`, `safeHref`, `createEl`), neutralized 32+ `innerHTML` XSS sinks and inline `onclick` string interpolations across report, viewer, history, nexus, and foundation views, replaced HTML string split/join reader highlighting with DOM `Text`-node `<mark>` construction, and escaped `<` in `#schema-claim-review` JSON-LD output.
  - Extracted 6,238+ lines of inline HTML `<script>` monoliths into 28 cohesive `<500`-LOC zero-npm ES modules under `web/assets/pages/` while preserving `v2.30.0` WebCrypto Ed25519 `verifyAuditReport` and SHA-256 CAS verification parity.
  - Extended `test_1000_loc_anti_god_file_safety_rail` in `tests/governance/test_architecture_governance.py` to count inline `<script>` lines across `web/**/*.html` and `credence-docs/**/*.html`, and added zero-mock, cross-module import/syntax, and offline Playwright behavioral XSS/Copy-Key/deep-link/history tests in `tests/governance/test_web.py`.
- **Cloudflare Edge Origin-Secret & Dual-Ingress Client-IP Attribution (`Follow-Up N3`, `credence`)**:
  - Updated `web/_worker.js` to strip untrusted incoming `X-Credence-Edge-Auth` headers across all 3 proxy builders, inject `env.CREDENCE_EDGE_ORIGIN_SECRET` exclusively on Cloud Run backend requests using `redirect: 'manual'`, and fail cleanly when unset.
  - Added `CREDENCE_EDGE_ORIGIN_SECRET: Optional[str] = None` in `credence/config.py` (scrubbed in `tests/conftest.py` unit runs) and hardened `extract_client_ip` in `credence/server/middleware/rate_limit.py` to trust validated `CF-Connecting-IP` only upon constant-time `hmac.compare_digest` verification of `X-Credence-Edge-Auth`, failing closed to rightmost-hop `TRUSTED_PROXY_HOPS` whenever unset or unauthenticated.
  - Pinned `TRUSTED_PROXY_HOPS=1` explicitly in `.github/workflows/deploy-dev.yml` and `deploy-backend.yml` and aligned `CREDENCE_ADMIN_API_KEY` secret parity in `deploy-backend.yml` (holding `CREDENCE_EDGE_ORIGIN_SECRET` Cloud Run secret mounts until Secret Manager + Cloudflare Workers provisioning completes).

### Fixed
- **Measured-or-Null Backend Telemetry & AST Literal Gate (`P0-8`, `credence`)**:
  - Replaced hardcoded `work_sharing_savings` in `credence/server/api/system.py` (492 LOC) and synthetic telemetry defaults (`uptime_pct`, `memory_mb`, `grounding_quotient`, `avg_grounding_quotient`, `score_delta_stdev`, `galileo_convergence_pct`, `signature_verified: True`, stale `root_pubkey`, fallback version strings, and `adopted_from_mesh * 4200` estimates) in `credence/mesh/topology.py` (494 LOC) and `credence/mesh/stats.py` (425 LOC) with measured-or-null helpers backed by `public_audit_clause()` DB queries, live `verify_seed_file`, unified `root.pub`, and `credence.__version__`.
  - Added an AST telemetry literal gate in `tests/governance/test_production_telemetry_boundary.py` rejecting hardcoded numeric/boolean telemetry literals across `credence/server/` and `credence/mesh/`.
- **Hosted One-Line Installer GitHub Source (`P1-20`, `credence`)**:
  - Updated `web/credence.run/install.sh` to verify `git` availability and install from `git+https://github.com/artibyrd/credence` via `uv tool install --upgrade` → `pipx` → `python3 -m pip install --user --upgrade` while remaining POSIX `sh -n` clean.

## [2.30.1] - 2026-12-19

### Changed
- **Wave 1 Plan C `/learn` Governance & Crypto Testing Hygiene (`credence`, `credence-agent`)**:
  - Added Tier 2 AST governance gate `test_zero_hardcoded_absolute_tool_paths_in_tests` in `tests/governance/test_architecture_governance.py` enforcing portable `shutil.which(...)` / `PATH` binary resolution in tests instead of OS-specific `/usr/bin/...` or `/usr/local/bin/...` paths.
  - Updated `credence-agent/skills/invariant-audit/SKILL.md` to reference deep fail-closed `verifyAuditReport`, the 205-item 3-catalog Python/Node Ed25519 parity gate, and the headless Chromium `just test-web-crypto` Playwright suite.
  - Updated `credence-agent/overrides/architecture-review.md` (synced via `just sync-overlays`) to codify the fail-closed `<credence-badge>` boot contract (`UNVERIFIED` default, ignored spoofed HTML attributes, `window.location` cross-URL replay guard `OTHER_URL`, and byte-identical widget parity across `credence` and `credence-docs`).
  - Companion upstream plugin guardrails PR: `artibyrd/antigravity-customizations#16`.

## [2.30.0] - 2026-12-19

### Security
- **RFC 8785 JCS Parity, Deep `verifyAuditReport`, Root Key Unification & CLI `credence verify` (`P0-10`, `P1-7`, `P1-8`, `credence`, `credence-docs`)**:
  - Normalized `credence/identity.py::canonical_json_bytes` to true RFC 8785 ES6 number formatting (`6.0` -> `6`, `-0.0` -> `0`, rejecting `NaN`/`Infinity`/lone surrogates/cycles, UTF-16BE key sort), caught `RecursionError` in `verify_ed25519_payload_signature`, and implemented byte-matching `canonicalizeJson(obj)` + deep fail-closed `verifyAuditReport(report, options)` in `web/assets/workstation-crypto.js` (strict 64/128-hex validation, required `AuditReport` schema validation, outer envelope consistency checks, cloned verified `payload`, and `trustedSigner` provenance against `GENESIS_NODE_PUBLIC_KEY_HEX`), verified across Python-vs-Node (`/usr/bin/node`) parity tests.
  - Unified `credence/root.pub` with `credence/web/credence.foundation/keys/root.pub` (`9580dc91601992b33e3fd76718fcf94a69c76bf233b634221a9ae2ee59974cd0`), re-signed `web/credence.nexus/peers.json`, pinned `BootstrapDiscovery.trusted_root_pubkey` default fallback to `NETWORK_ROOT_PUBLIC_KEY_HEX`, replaced 8-hex prefix Genesis provenance matching in `audits.py` and `weather.py` with exact 64-hex equality, and documented Network Root Authority vs. Genesis Node Identity in `docs/blueprints/security-architecture-and-threat-model.md`.
  - Fixed `credence/cli/dispatch.py` to pass `[args.file]` and propagate exit codes (`sys.exit(run_verify_command([args.file]))`) and hardened `credence/cli/commands/verify.py` to defensively normalize string arguments, verify Ed25519 signatures and canonical payloads, distinguish trusted Genesis vs. unknown/sovereign signers, and return `0` on valid bundles and `1` on missing, corrupt, or tampered files.
- **Pack & Germination Signature Enforcement & Resealed Third-Party-Verifiable Static Catalogs (`P1-6`, `P1-7`, `credence`)**:
  - Hardened `credence/storage/backup/packs.py` (`import_attestation_pack`, `export_attestation_pack`, `persist_verified_attestation`, `build_signed_attestation_from_db`) and `credence/germinate.py` (`_inoculate_single_attestation`, `inoculate_from_mesh_seeds_with_stats`, `export_catalog_to_disk`, keeping `germinate.py` under 500 LOC and preserving `public_audit_clause()`) to verify outer `bundle_signature` and every per-item Ed25519 signature, reject tampered/unsigned items with explicit `rejected_invalid_signatures` counts, pin default bundled Genesis germination to `GENESIS_NODE_PUBLIC_KEY_HEX`, prevent `content_sha256` squatting by allowing Genesis attestations to supersede untrusted rows, preserve original signed `audited_at` timestamps, and skip corrupt stored DB signatures on export.
  - Resealed all 3 static catalogs (`web/credence.report/reports.json` — 74 items, `web/credence.nexus/genesis_attestations.json` — 76 items, `credence/seeds/genesis_attestations.json` — 55 items) with complete reproducible `signable_payload`s and valid per-item + bundle Ed25519 signatures, backed by a Tier 2 governance gate verifying all 205 items in both Python and Node WebCrypto.
- **Fail-Closed WebCrypto UI, `<credence-badge>` Hardening & Headless Playwright Behavioral Gates (`P0-6`, `credence`, `credence-docs`)**:
  - Fixed `web/credence.report/viewer.html` and `web/credence.report/index.html` to call `window.CredenceWS.verifyAuditReport`, branch strictly on `result && result.valid === true && result.payload`, auto-verify on live user card clicks/searches (eliminating static `"Verified Evaluation"` / `"Ed25519 Signed"` claims), prefer signed catalog entries over `SAMPLE_DATABASE` without grafting signed envelopes onto samples, render verified scores/evidence from `result.payload`, escape all report-derived HTML interpolations + block non-`http(s)` `rule_uri` schemes against DOM XSS, and enforce strict 64-hex `computedSha === sha` checks in unsigned CAS fallback branches.
  - Hardened `<credence-badge>` (`credence/web/assets/credence-widget.js` synced byte-for-byte with `credence-docs/assets/credence-widget.js`) to boot fail-closed (`status: 'UNVERIFIED'`, `score: null`, `isHashMatch: false`), ignore spoofed status/score HTML attributes, verify Ed25519 receipts via real WebCrypto, and bind receipts to `window.location` (flagging cross-URL replays as `OTHER_URL` / `VERIFIED · OTHER URL`), documented in `docs/blueprints/embeddable-attestation-badges-and-anti-tamper.md`.
  - Added headless Chromium Playwright behavioral tests (`tests/governance/test_web_crypto_playwright.py`) wired into `just check` (`test-web-crypto`) proving valid vs. 1-byte-tampered signatures, XSS immunity, real user-flow verification, unsigned CAS branches, and `<credence-badge>` fail-closed/replay behavior.

## [2.29.1] - 2026-12-16

### Changed
- **Wave 1 Plan B `/learn` Governance & Ops Hygiene (`credence`, `credence-agent`)**:
  - Tightened Tier 2 AST governance gate `test_all_audit_queries_enforce_public_audit_clause` in `tests/governance/test_architecture_governance.py` to also flag `.join(Audit)` / `.outerjoin(Audit)` queries lacking `public_audit_clause()`.
  - Updated `credence-agent/skills/mesh-cluster/SKILL.md` to codify `v2.29.0` mempool quorum floors, structural pre-consensus staging (`AuditJob.staged_submissions_json`), remote anchor isolation, `<untrusted_source_text>` MCP wrapping, earned Galileo authority gates, and `credence worker --no-fetch`.
  - Updated Cloud Run fallback URLs in `credence/just/cloud.just`, `credence-agent/skills/cloudrun-ops/SKILL.md`, and `credence-agent/overrides/pr-brief.md` (synced via `just sync-overlays`) to the live active service URLs (`credence-dev-wukzqiyqbq-uc.a.run.app` / `credence-server-psgqr4nwoq-uc.a.run.app`) and documented the explicit `User-Agent` header requirement when probing Cloudflare-proxied domains from Python.
  - Companion upstream plugin guardrails PR: `artibyrd/antigravity-customizations#12`.

## [2.29.0] - 2026-12-16

### Security
- **Mempool Public Quorum Floor, Pre-Consensus Staging, Server-Side Score Verification & Proxy-Safe Rate Limits (`P0-3`, `credence`)**:
  - Enforced a public quorum floor of $\ge 3$ workers across $\ge 2$ distinct model families (`compute_effective_quorum`, `has_met_consensus_quorum`, `validate_enqueue_payload` clamping non-operator `target_quorum` to `[3, 7]`), added additive SQLite migrations (`AuditJob.is_operator_enqueued`, `AuditJob.enqueued_by_pubkey`, `AuditJob.staged_submissions_json`, `DomainMetric.seen_domains_json`), and applied the same quorum floor to anonymous remote MCP `credence_check_url` enqueues.
  - Replaced pre-consensus `Audit` row inserts with structural staging on `AuditJob.staged_submissions_json`, materializing public `Snapshot`/`Audit`/`Violation` rows only once `has_met_consensus_quorum` finalizes (and never for anonymous `text://` jobs), closing pre-consensus leaks across `/api/badge/attestation/{url}`, `/api/v1/history/{url}`, MCP resources, and cache lookups; added read-time quorum validation in `eval_tools.py` to block legacy quorum-1 cached rows.
  - Added server-side evidence-to-score and classification verification (`validate_score_and_classification_consistency` in `credence/pipeline/scoring.py`) on `/api/queue/submit` and `credence_verify_and_anchor`, rejecting zero-evidence high scores (`violations == []` and `suspicion_score > 15.0`), out-of-tolerance score tampering (`> 15.0` pts), fabricated classifications, and unsubstantiated `is_satire=True` whitewashing while preserving `CLOAKED_DISINFORMATION` parity.
  - Removed the `text://` rate-limit exemption in `credence/server/api/queue.py`, hardened client IP extraction (`extract_client_ip` / `compute_rate_limit_key`) to read the rightmost untrusted proxy hop with IPv6 `/64` bucketing and configurable `TRUSTED_PROXY_HOPS` (`K_SERVICE` default `1`, local default `0`), and mounted per-client LRU-bounded `HttpRateLimitMiddleware` (`ServerRateLimiter`) in `credence/server/app.py` (exempting `/health` and `/api/health`) with automatic test reset in `tests/conftest.py`.
- **Galileo Verified Authority Maturity Gate & Real `seen_domains_json` FQDN Deduplication (`P0-4`, `credence`)**:
  - Hardened `extract_root_domain` in `credence/ingestion/extractor.py` (including IDNA Punycode normalization and IPv4-mapped IPv6 unwrapping) and wired `DomainMetric.seen_domains_json` in `credence/subjects/expertise.py` so `unique_domains_count` reflects deduplicated normalized root domains (excluding raw IPv4/IPv6 literals, capped at 50 deterministically sorted FQDNs) instead of incrementing blindly per evaluation; added an idempotent migration in `credence/db.py` clamping pre-`v2.29.0` `DomainMetric` rows lacking `seen_domains_json` provenance.
  - Applied an Empirical Bayes maturity ramp (`EXPERTISE_MATURITY_EVALS = 20`) in `compute_subject_expertise` and required earned multi-peer history (`evaluations_count >= 25`, `unique_domains_count >= 5`, and `days_active >= 14` longevity) inside `_is_verified_authority` (`credence/mesh/consensus.py`), closing 1-job and rapid multi-key Galileo Verified Authority farming while preserving `test_subject_consensus_beekeeper_vs_dogwalker` and `test_subject_consensus_canine_reversal`.
  - Extracted `credence/server/api/worker_telemetry.py` so domain expertise and worker reputation telemetry (`bounties_cleared`, `quality_score`, badges) accrue strictly on finalized multi-peer `http(s)://` consensus jobs (never on pre-consensus, quorum `< 3`, `< 2` model families, anonymous `text://`, or operator self-enqueued jobs), and restricted `enqueued_by_pubkey` binding to authenticated operators only.
- **Unaudited Attestation Badge Parity (`credence`)**: Updated `generate_attestation_badge_svg` in `credence/mesh/badges.py` and `credence_generate_badge` in `credence/server/mcp/merit_tools.py` so unaudited URLs/hashes render neutral `"Credence Unaudited"` badges instead of `"Credence Verified: 100.0"`.
- **Anchor Timestamp/Classification Clamping, Remote Anchor Isolation, Pre-Quorum Prompt Isolation & Model-Slug Binding (`P1-2`, `P1-3`, `P1-5`, `ADR-0001`, `credence`)**:
  - Hardened `execute_verify_and_anchor` in `credence/server/mcp/anchor_service.py` to validate `model_name` via `MODEL_SLUG_REGEX`, enforce `validate_score_and_classification_consistency`, clamp `audited_at` to `[now - 365d, now + 5m]` in UTC, persist unauthenticated remote worker-signed anchors with `evaluation_method = "fastmcp_remote_worker_anchor"` (preserving `ADR-0001`), and enforce `public_audit_clause()` across all public `Audit` queries and `Violation` aggregates backed by Tier 2 AST gate `test_all_audit_queries_enforce_public_audit_clause`.
  - Gated `_COMPLETED_REPORTS` and `_COMPLETION_EVENTS` in `credence/server/api/queue.py` strictly on `is_consensus_ready` (serving finalized consensus summaries, never raw pre-quorum worker JSON) and wrapped worker-authored `quote_or_element`, `reasoning`, `line_or_selector`, and `satire_notes` returned by MCP tools/resources in `<untrusted_source_text>...</untrusted_source_text>` with tag-breakout escaping (`wrap_untrusted_mcp_text`).
  - Replaced unanchored `"phi"` / `"llama"` substring matching in `credence/worker/leases.py` with delimiter-anchored regexes (fixing `dolphin-*` -> `microsoft/phi` and `ollama/*` -> `meta/llama` collisions) and enforced lease-to-submit `model_slug`, `model_family`, and `report.evaluation_model` binding (`HTTP 422` on mismatch) on `/api/queue/submit`.

### Added
- **Volunteer Worker `--no-fetch` Opt-Out (`P2-2`, `credence`)**: Added `credence worker --no-fetch` (`cli/main.py`, `cli/dispatch.py`, `worker/daemon.py`) so workers peering with third-party coordinators skip URL-only jobs lacking `normalized_text` and release the lease without initiating direct outbound HTTP fetches.
- **Mempool Admission & Verdict Integrity Regression Suites (`credence`)**: Added `tests/integration/test_mempool_admission_integrity.py` and `tests/integration/test_mempool_anchor_prompt_model_integrity.py` covering Vectors 16–21, pre-consensus staging isolation, remote anchor isolation, `<untrusted_source_text>` breakout escaping, and `--no-fetch` opt-out.

### Changed
- **Onboarding & Lexicon Synchronization (`credence-docs`)**: Updated `docs/quickstart.md`, `docs/quickstart-worker.md`, and Section 9 (`Worker Verdict`) of `docs/blueprints/terminology-and-ontology-lexicon.md` to document consensus-only verdict gating and `credence worker --no-fetch`.

## [2.28.1] - 2026-12-16

### Fixed
- **Hermetic Unit Test Settings-Singleton & Provider Isolation (`credence`)**:
  - Extended `auto_hermetic_unit_env` in `tests/conftest.py` to scrub both all ambient LLM provider env vars (`CREDENCE_GEMINI_API_KEY`, `CREDENCE_LLM_PROVIDER`, `CREDENCE_MODEL_API_KEY`, `DEEPSEEK_API_KEY`, `OLLAMA_HOST`, `OLLAMA_BASE_URL`, `OPENAI_COMPATIBLE_BASE_URL`, `VERTEX_BEARER_TOKEN`, etc.) and pre-loaded `credence.config.settings` singleton attributes during `@pytest.mark.unit` runs, preventing unsandboxed `just release` or developer shells with `.env` from leaking into live LLM API calls.
  - Upgraded `test_hermetic_unit_env_scrubs_ambient_llm_keys` in `tests/governance/test_architecture_governance.py` to assert `get_llm_provider() is None` end-to-end inside unit tests.

### Changed
- **Cloud Run Secret Version Preflight & Live URL Alignment (`credence-agent`)**:
  - Updated `credence-agent/skills/cloudrun-ops/SKILL.md` with a **Secret Version Readiness Preflight** guardrail for `--set-secrets` rollouts and refreshed stale Cloud Run URLs to match `just/cloud.just` (`credence-dev-865363499314.us-central1.run.app` and `credence-server-663899237633.us-central1.run.app`).
  - Companion upstream plugin guardrails PR: `artibyrd/antigravity-customizations#10`.

## [2.28.0] - 2026-12-15

### Security
- **Transport-Agnostic Auth Seam & Strict `security.py` Hardening (`P0-5`, `P0-9`, `credence`)**:
  - Deleted hardcoded `"dev_admin_key"` / `"local_admin_token"` fallbacks from `credence/server/middleware/security.py` and `credence/server/api/queue_guards.py`, and wired a real Secret Manager `CREDENCE_ADMIN_API_KEY` into `.github/workflows/deploy-dev.yml`.
  - Changed `Settings.ENV` default in `credence/config.py` from `"development"` to `"production"` and gated implicit `LOCAL_LOOPBACK` operator elevation behind explicit `CREDENCE_TRUST_LOOPBACK=1` + `ENV != "production"` + absence of proxy forwarding headers (`X-Forwarded-For`, `Forwarded`, `CF-Connecting-IP`, `X-Real-IP`).
  - Removed the dead unverified Mode 2 base64 JWT block and raw `Cf-Access-Authenticated-User-Email` header trust; replaced Cloudflare Access operator authentication with cryptographic RS256 JWKS verification of `Cf-Access-Jwt-Assertion` using existing `cryptography` (zero new dependencies), pinning `alg="RS256"`, `kid` + `kty="RSA"` ($\ge$ 2048-bit), `iss`, `aud`, `exp`/`nbf`/`iat`, strict `CREDENCE_CF_ACCESS_TEAM_DOMAIN` validation, bounded TTL JWKS caching with unknown-`kid` refetch cooldown, and fail-closed defaults when verification settings are unset.
  - Exported shared action-level `require_operator(ctx_or_request, transport_mode="http", *, allow_loopback=True)` and `OperatorAuthError`, unified `queue_guards.is_authenticated_operator` onto `get_auth_identity`, fixed constant-time UTF-8 byte comparisons, and fixed an inverted `_check_admin_auth` guard on `POST /api/config/profile` in `credence/server/api/system.py`.
- **Least-Privilege HTTP/SSE vs. `stdio` MCP Tool Surfaces, Paid-LLM Gating & CORS (`P0-1`, `P1-1`, `ADR-0001`, `credence`)**:
  - Split `create_mcp_server(transport_mode=...)` in `credence/server/mcp/server.py` so `http`/`sse` registers only the 23-tool `PUBLIC_HTTP_MCP_TOOLS` allowlist with a fail-closed post-registration assertion, while all 24 privileged/mutating/egress/paid/local-read tools register only on `stdio` and enforce handler-level `require_operator(..., allow_loopback=False)` defense-in-depth.
  - Redacted local filesystem paths (`key_path`, `storage_gravity.database_path`) from public HTTP MCP resources/tools and made domain reputation lookups strictly read-only.
  - Hardened anonymous HTTP `credence_check_url` to strictly cache-or-enqueue with shared public enqueue rate limiting (`check_public_enqueue_rate_limit`), ignoring caller `force`/`profile` upgrades and returning `queued` (or `rate_limited`) without ever invoking synchronous coordinator `audit_url`; hardened anonymous HTTP `credence_evaluate_text` to strictly unsigned offline heuristics while preserving `ADR-0001` worker-signature enforcement on `credence_verify_and_anchor`.
  - Hardened CORS policy (`credence/server/middleware/cors.py`, `credence/server/app.py`) so wildcard `allow_origins=["*"]` never pairs with `allow_credentials=True` (enabling credentials only for explicit non-wildcard `CREDENCE_CORS_ALLOW_ORIGINS`).
- **Egress SSRF Prevention & Fail-Closed DNS-Rebinding Pinning (`P0-2`, `P1-4`, `credence`)**:
  - Hardened `credence/ingestion/security.py` and `credence/ingestion/snapshot.py` with single-lookup DNS resolution (`resolve_and_pin_ip`), fail-closed `is_safe_domain(..., require_resolvable=True)` on `socket.gaierror`, IPv4-mapped/6to4/Teredo/NAT64 IPv6 unwrapping + `not ip.is_global` blocking (closing CGNAT `100.64.0.0/10`), and `_PinnedIPAsyncTransport` wired into `create_safe_async_client` preserving IDNA `Host` headers and TLS `sni_hostname` while validating and pinning every redirect hop with `trust_env=False` and `max_keepalive_connections=0`.
  - Hardened `credence/server/mcp/mesh_tools.py` (`credence_submit_mesh_attestation`, `credence_submit_mesh_batch`, `credence_get_seed_nodes`) and `credence/mesh/discovery.py` with HTTP(S)-only `validate_safe_url`, `create_safe_async_client`, and non-JSON upstream error-body redaction.

### Fixed
- **Dynamic `DB_PATH` → `DATABASE_URL` Sync (`P1-21`, `credence`)**: Added a Pydantic `@model_validator(mode="after")` and `_DefaultAwareDotEnvSource` on `Settings` in `credence/config.py` so overriding `DB_PATH` (via env, kwargs, or `.env`) dynamically derives `DATABASE_URL` whenever `DATABASE_URL` was not explicitly overridden.

### Changed
- **Onboarding Documentation Security Alignment (`credence-docs`)**: Updated `docs/quickstart-node.md`, `docs/quickstart-mcp.md`, and `docs/quickstart.md` to match locked-down HTTP `/mcp`/`/sse`, `ENV="production"` default, `DB_PATH` sync, anonymous HTTP `queued`/`rate_limited` mempool behavior, unsigned offline heuristic `credence_evaluate_text`, and `ADR-0001`.
- **Security & Auth Regression Coverage (`credence`)**: Added `tests/unit/server/test_security_middleware.py`, `tests/integration/test_mcp_http_auth.py`, and `tests/unit/ingestion/test_ssrf_dns_pinning.py`, and migrated existing operator-auth tests off hardcoded dev keys.

## [2.27.3] - 2026-12-13

### Changed
- **External Onboarding Documentation `fresh-reader` Audit (`credence`, `credence-docs`)**:
  - Completed Pass 2 of the `v2.27` Graduation Audit across all 6 external onboarding documents (`credence/README.md`, `docs/intro.md`, `docs/quickstart.md`, `docs/quickstart-mcp.md`, `docs/quickstart-worker.md`, `docs/quickstart-node.md`) via 44 cold-start subagent passes (`senior-engineer` → `junior-engineer` → `vibe-coder` → final `senior-engineer` accuracy sanity check: PASS Clean).
  - Grounded CLI flags, environment variables, security/privacy caveats (`just dev` LAN binding, 4-flag air-gapped boot, Cloud Run secret names, worker budget behavior), cost profiles, and score thresholds against the codebase with zero cross-document contradictions.
  - Restructured `docs/intro.md`, `docs/quickstart.md`, and `docs/quickstart-mcp.md` for zero-terminal beginners (concrete opening example, separated free cloud vs. optional local stdio paths, Antigravity chat-prompt setup, clarified free Claude Desktop Node.js helper caveat, split clickbait/live-URL verification prompts, and inline plain-English glosses).
- **Domain Modeling Lexicon Modernization, Overlay Hardening & ADR-0001 (`credence-docs`, `credence-agent`, `credence`)**:
  - Updated `docs/blueprints/terminology-and-ontology-lexicon.md` to fix 5 stale/corrupted entries (canonical 4-band + satire article bands & 5-tier DCI, `1,000-LOC` hard rail, MATTR topic entropy + KaTeX tab-escape fixes, Gemini 3.8 / 4 `thinkingLevel` calibration, and separating Anthropic's MCP standard from the internal FastMCP 2.0 library), add Section 8 (`v2.22–v2.27` domain concepts), and add Section 9 (canonical `_Avoid_` & false-friend disambiguation table).
  - Expanded `credence-agent/overrides/domain-modeling.md` (synced to `credence/.agents/overrides/domain-modeling.md`) with `v2.22–v2.27` domain primitives, external `_Avoid_` guardrails, and lexicon currency rules (companion upstream PR: `artibyrd/antigravity-customizations#7`).
  - Added lazy Historical ADR `credence/docs/adr/0001-remote-mcp-verify-and-anchor-signature-boundary.md` documenting the `credence_verify_and_anchor` remote Ed25519 signature trust boundary.

## [2.27.2] - 2026-12-13

### Changed
- **Upstream-Aware `/learn` Routing & Split Patch Delivery (`credence-agent`, `credence`, `credence-docs`)**:
  - Extended `credence-agent/overrides/knowledge-governance.md` (synced to `credence/.agents/overrides/knowledge-governance.md`) with **Gate 0 (Credence-vs-Upstream Portability)** across all 4 candidate repositories (Credence PR triad plus optional `artibyrd/antigravity-customizations`), **Overlay Promotion & Pruning**, and zero-lock-in `## Upstream Candidates` fallback.
  - Extended `credence-agent/overrides/release-lifecycle.md` and `pr-brief.md` with the **Split `/learn` Delivery** protocol (merging standalone upstream `antigravity-customizations` PRs first under their own QA/versioning, cross-linking upstream companion PRs in Triad PR briefs, and skipping no-op Credence patch releases on upstream-only `/learn` passes).
  - Hardened `tests/governance/test_docs_integrity.py::test_learning_lifecycle_and_invariant_governance_contracts` to assert upstream-aware `/learn` routing, Overlay Promotion, graceful fallback, and split delivery contracts.
  - Updated `docs/agentic/02-continuous-learning-and-invariant-synthesis.md` and `docs/agentic/08-antigravity-customizations-and-skill-overlays.md` to document Gate 0 portability routing and Overlay Promotion.

## [2.27.1] - 2026-12-12

### Changed
- **Plan 8 `/learn` Retrospective Skill & Overlay Updates (`credence-agent`, `credence`)**:
  - Updated `credence-agent/skills/forensic-audit/SKILL.md` to document strict emitted $G = 1.00$ report-boundary filtering (`evaluate_snapshot`) and Body-vs-DOM calibration boundaries (`SPJ-4.2` full-DOM accountability links, fallback byline recovery, Use-Mention Distinction, and single-source police blotter vs. multi-topic digest calibration).
  - Updated `credence-agent/skills/epistemic-benchmark/SKILL.md` to codify the two-stage `credence replay` regression gate, `agy models` catalog rotation (`--model <slug>`), stop-on-regression rule before catalog resealing, and the `v2.27.0` empirical replay baseline.
  - Updated `credence-agent/overrides/release-lifecycle.md` (synced to `credence/.agents/overrides/release-lifecycle.md`) with canonical production blog (`blog.credence.run/<slug>`), API health, and static catalog (`reports.json`, `genesis_attestations.json`) post-release probe paths.

## [2.27.0] - 2026-12-12

### Added
- **Reusable Domain-Agnostic Longitudinal Replay Engine & CLI (`credence`, `credence-agent`)**:
  - Added `credence/pipeline/replay.py`, `credence/pipeline/replay_io.py`, `credence/pipeline/replay_report.py`, and `credence/cli/commands/replay.py` (wired into `credence replay` and `just replay` in `just/engine.just`) supporting `--baseline` (`reports.json` / SQLite), `--domain`, `--urls-file`, `--source snapshots|live|auto`, `--venue auto|agy|api` (local-first `AntigravityCLIProvider` at `$0.00` external billing), `--profile`, `--model`, `--max-spend-usd` (defaulting to `COST_PROFILES[profile].max_daily_budget_usd`), `--limit`, `--dry-run`, `--output`, and `--markdown-out`.
  - Enforced strict `inv-sovereign-config-decoupling` (zero hardcoded tenant domains), default synthetic-URL and dummy-hash filtering (`is_synthetic_record`), SHA-256 + canonical/OG URL archived snapshot indexing, upfront `model_registry.py` pre-flight cost estimation, tie-aware Spearman rank correlation, Plan 4 canonical `MATTR` topic entropy comparison, and Mk1 Eyeball flagging (`|Δ Score| >= 15.0` or band flip).
  - Added hermetic `@pytest.mark.unit` test suites `tests/unit/pipeline/test_replay.py` and `tests/unit/pipeline/test_pipeline_calibration_guards.py`, plus public catalog synthetic-leak & Ed25519 signature regression gate in `tests/governance/test_web.py`.
  - Documented `just replay` / `credence replay` commands in `credence-agent/skills/epistemic-benchmark/SKILL.md`.

### Fixed
- **Strict Emitted $G = 1.00$ Grounding & Calibration Remediation (`credence`)**:
  - Filtered `AuditReport.violations` in `credence/pipeline/evaluator.py` to emit strictly grounded (`is_grounded=True`) findings and fixed a non-verbatim `FALLACY-2.2` heuristic quote in `credence/pipeline/heuristics/fallacies.py`.
  - Added fallback byline extraction (`<meta name="author">`, JSON-LD `author`, `rel="author"`, `class*=byline` with date-only rejection) and full-DOM accountability link detection (`has_accountability_links`, `accountability_links`) in `credence/ingestion/extractor.py` — lifting `themarkup.org` byline recovery from `0%` to `100%` (Tier A DCI `96.2`) and eliminating `SPJ-4.2` body-only footer false positives (`63/74` -> `0/14`).
  - Added Use-Mention Distinction, `SPJ-4.2` body-extraction scope, and Single-Source Blotter vs. Multi-Topic Digest directives in `credence/pipeline/subagents.py`, updated `SPJ-1.1` / `SPJ-4.2` in `credence/taxonomies/spj_ethics.yaml` (synced to `web/credence.foundation/v1/spj_ethics.json`), and restored single-source law-enforcement blotter detection with an independent-corroboration guard in `credence/pipeline/heuristics/ethics.py`.
- **Public Web Catalog Hygiene & Ed25519 Resealing (`credence`)**:
  - Purged all `11` synthetic test-leak entries from `web/credence.report/reports.json` (`85` -> `74` authentic reports) and `1,785` synthetic/inline entries from `web/credence.nexus/genesis_attestations.json` (`1,862` -> `76` authentic deduplicated attestations), resealed with a verified Ed25519 `bundle_signature`.

### Changed
- **Case Study Canonical Alignment & Longitudinal Re-Audit Addendum (`credence-docs`)**:
  - Updated `blog/conflict-of-pun-terest.md` to canonical 5-tier DCI bands (`Tier A ≥90` through `Tier E <45`) and monotonic article bands (`≤15 / ≤40 / ≤70 / >70`, replacing legacy `DECEPTIVE_OR_UNETHICAL`) and added a verbatim-backed Longitudinal Re-Audit Addendum (`v2.19` -> `v2.27.0`) covering Gemini 4, cross-family Claude 5.5 consensus, hardened Galileo integrity, and Plan 4 MATTR entropy (`N=74`).

## [2.26.3] - 2026-12-12

### Fixed
- **Hermetic Unit Test API-Key Isolation (`credence`)**:
  - Added `auto_hermetic_unit_env` (`autouse=True`) in `tests/conftest.py` to scrub ambient commercial LLM API keys (`ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `GOOGLE_API_KEY`, `OPENAI_API_KEY`, `OPENROUTER_API_KEY`) for `@pytest.mark.unit` tests, preventing unsandboxed `just release` or developer shells from leaking into live API calls.
  - Added regression gate `test_hermetic_unit_env_scrubs_ambient_llm_keys` in `tests/governance/test_architecture_governance.py`.

### Changed
- **Overlay Sequencing & Demotion List Parity (`credence-agent`, `credence`)**:
  - Updated `credence-agent/overrides/release-lifecycle.md` to document adding `## [X.Y.Z]` to `credence-docs/docs/changelog.md` prior to running `just sync-version <X.Y.Z>`.
  - Added `inv-dual-env-least-privilege-cicd` to the demotion guard list in `credence-agent/overrides/knowledge-governance.md` and synchronized `credence/.agents/overrides/`.

## [2.26.2] - 2026-12-12

### Changed
- **Synthetic Fixture Benchmark Nomenclature (`credence`, `credence-agent`)**:
  - Replaced rigid `"Golden 12"` naming with extensible `SYNTHETIC_FIXTURES_METADATA` and `"synthetic fixture benchmark suite"` across `credence/pipeline/benchmark.py`, `tests/integration/test_benchmark.py` (`>= 12`), `just/engine.just`, `credence-agent/skills/epistemic-benchmark/SKILL.md`, `credence-agent/README.md`, `credence-agent/plugin.json`, and all three `AGENTS.md` mirrors.
- **1,000-LOC Anti-God-File Rail Naming Parity (`credence`, `credence-agent`, `credence-docs`)**:
  - Renamed `test_500_loc_ceiling_invariant` to `test_1000_loc_anti_god_file_safety_rail` in `tests/governance/test_architecture_governance.py`, updated `credence-agent/overrides/architecture-review.md` (synced to `credence/.agents/overrides/`), refreshed active Python module docstrings, and updated the `-k` filter in `blog/the-500-loc-ceiling-law.md`.
- **Proactive Tier 0 Invariant Demotion (`credence`, `credence-docs`, `credence-agent`)**:
  - Demoted `inv-dual-env-least-privilege-cicd` from Tier 0 in all three byte-identical `AGENTS.md` mirrors (565 words, well under the 800-token ceiling), confirmed explicit coverage in `credence-agent/skills/cloudrun-ops/SKILL.md`, and added it to `demoted_to_test_gates` in `test_architecture_governance.py`.

### Fixed
- **Dynamic Benchmark User-Agent (`credence`)**:
  - Replaced hardcoded `CredenceBenchmark/2.18.0` in `credence/pipeline/heuristics/benchmark.py` with dynamic `f"CredenceBenchmark/{__version__}"`.
- **Qualified `92.3%` Cooperative Mesh Ceiling References (`credence-docs`)**:
  - Qualified remaining `92.3%` references as the theoretical 13-node cooperative ceiling ($1 - 1/13$) across `blog/bittorrent-for-truth.md` (including inline SVG text), `blog/bittorrent-economics-of-fact-checking.md`, `docs/blueprints/high-efficiency-scaling-and-resiliency.md`, `docs/sitemap.md`, and `docs/topic-index.md`.

## [2.26.1] - 2026-12-11

### Added
- **Local-First Antigravity Benchmark Entrypoint & Policy (`credence`, `credence-agent`)**:
  - Added `just benchmark-tournament` in `credence/just/engine.just` defaulting to `--venue auto --max-spend-usd 6.00` (local Antigravity CLI at `$0.00` external API billing).
  - Documented the **Local-First Antigravity Execution Policy** (`agy` before paid external APIs, `--print="<prompt>"` flag order, and `--batch-size 4` tuning for `high`-thinking models) in `credence-agent/skills/epistemic-benchmark/SKILL.md`.
- **Protected-`main` Release Tag Regression Gate (`credence`)**:
  - Added `test_just_release_respects_protected_main_and_topological_tag_order` in `credence/tests/governance/test_architecture_governance.py` enforcing that `just release` never commits directly to branch-protected `main` and pushes release tags in topological order (`credence-docs` -> `credence-agent` -> `credence`).

### Changed
- **Modularized Cross-Model Benchmark Scoring Helpers (`credence`)**:
  - Extracted pure prompt builders, batch JSON parsing, spend-cap governance, latency percentiles, and safe F1 scoring into `credence/pipeline/cross_model_scoring.py` (with full backward-compatible re-exports in `credence/pipeline/cross_model_benchmark.py`), restoring generous headroom below the 1,000-LOC anti-god-file rail.
- **Branch-Protected `main` Tag-Only Release Flow (`credence`, `credence-agent`)**:
  - Updated `just release` in `credence/just/release.just`, `just pr-merge` guidance in `credence/just/vcs.just`, and `credence-agent/overrides/release-lifecycle.md` (synced to `credence/.agents/overrides/`) to verify clean, pre-synced `main` manifests and push `vX.Y.Z` tags in topological order (`credence-docs` -> `credence-agent` -> `credence`), plus `curl -sSL` redirect guidance for production docs probes.

## [2.26.0] - 2026-11-28

### Added
- **Local Antigravity CLI Provider & Multi-Provider Tournament Harness (`credence`)**:
  - Added `credence/pipeline/adapters_antigravity.py` (`AntigravityCLIProvider`, `resolve_antigravity_cli_model`) exported from `credence/pipeline/adapters.py`, making the local Antigravity CLI (`agy --print --output-format json`) the default `$0.00` execution venue (`--venue auto`) for all `"antigravity-harness"` models while retaining direct commercial API routing (`--venue api`).
  - Refactored `credence/pipeline/cross_model_benchmark.py` onto multi-provider adapters with strict `thinkingLevel`-only enforcement via `compute_thinking_config`, dropped the unused `client` parameter, added pre-dispatch hard spend-cap enforcement (`SpendCapExceededError`, `--max-spend-usd 6.00`), fast-fail billing/auth guards, and CLI flags (`--models`, `--output`, `--dry-run`, `--venue`, `--batch-size`).
  - Added hermetic unit test suite `tests/unit/pipeline/test_cross_model_benchmark_unit.py` covering multi-provider routing, `thinkingLevel` hygiene, spend-cap enforcement, `--dry-run`, batch parsing, and zero-completion billing guards.
- **Live `v2.26.0` Empirical 9-Model Benchmark Artifact (`credence`)**:
  - Executed a live local Antigravity sweep over the `N=104` Golden Calibration Corpus (`$0.00` spend) across Gemini 3.8 Flash, Gemini 4 (`hydrogen`, `argon`, `neon`, `carbon`), Claude 5.5 (`sonnet`, `opus`), GPT-OSS 120B, and local `offline-heuristic`, persisting authentic zero-extrapolation results in `data/benchmarks/tournament_v2_26_results.json` (`run_mode: "live_empirical"`).

### Changed
- **Hermetic Integration Test Isolation & Provenance Separation (`credence`)**:
  - Isolated `tests/integration/test_cross_model_benchmark.py` to `tmp_path` so pytest never mutates tracked `data/benchmarks/model_garden_tournament_results.json`, tagged the `v2.19.0` baseline with `"run_mode": "historical_snapshot"`, and added a read-only schema, spend-cap, and active-registry provenance check across committed tournament artifacts.
- **Triad Benchmark Docs, Invariant Calibration & Skill Sync (`credence-docs`, `credence-agent`)**:
  - Updated `credence-docs/blog/the-pareto-frontier-of-truth.md` with the new `v2.26.0` measured Gemini 4 / Claude 5.5 matrix cleanly separated from the archived `v2.19.0` historical snapshot.
  - Modernized `inv-4k-thinking-budget` in `credence-docs/docs/invariants.md` (preserving slug stability) to codify discrete `thinkingLevel` calibration and mutual exclusion with legacy `thinkingBudget = 4096`, updated `credence-docs/docs/roadmap.md` from deprecated `Gemini 3.7 Flash 4k thinking` to active `COST_PROFILES` (`gemini-3.8-flash` / `gemini-4-neon` with `thinkingLevel`), and aligned `credence-agent/skills/epistemic-benchmark/SKILL.md`.

## [2.25.1] - 2026-11-28

### Added
- **Action-Owned Mechanical Mk1 Eyeball PR Checkbox Gate (`credence`, `credence-docs`, `credence-agent`)**:
  - Added `.github/workflows/mk1-eyeball-gate.yml` across all three repos to automatically post a dedicated sticky review comment (`<!-- mk1-eyeball-gate -->`) outside the PR description, listen to `issue_comment: edited`, and publish the `Mk1 Eyeball Gate` commit status (`pending` → `success`) on the PR head SHA.
  - Added `validate_mk1_eyeball_comments` and all-or-nothing triad preflight blocking in `credence-agent/scripts/manage_pr.py`, removed duplicated checkbox boilerplate from PR bodies, registered `"Mk1 Eyeball Gate"` in `credence-agent/scripts/configure_branch_protection.py`, and added unit tests in `credence/tests/governance/test_validate_pr.py`.
- **Mechanical Alphabetical Ordering Gate (`credence`)**:
  - Enabled Ruff `RUF022` (`unsorted-dunder-all`) in `credence/pyproject.toml` and added `test_constant_string_sets_alphabetically_sorted` in `credence/tests/governance/test_architecture_governance.py` enforcing alphabetical sorting on module-level constant string sets/frozensets and opt-in `# sort: alpha` lists/tuples, remediating all 9 unsorted `__all__` lists and 10 unsorted constant string sets across `credence/`.

### Changed
- **Mandatory `walkthrough.md` Human Review Surface Before Mk1 Eyeball Sign-Off (`credence`, `credence-docs`, `credence-agent`)**:
  - Updated `inv-mk1-eyeball` in all ecosystem `AGENTS.md` files and Credence's `pr-brief.md` / `release-lifecycle.md` overlays (synced to `credence/.agents/overrides/`) to require updating `walkthrough.md` prior to requesting Mk1 Eyeball review and to prohibit agents from self-checking Mk1 Eyeball PR boxes.

### Fixed
- **Untracked-File Detection in `just commit` (`credence`)**:
  - Updated `credence/just/vcs.just` to check `git status --porcelain` instead of `git diff --quiet && git diff --staged --quiet` so newly created untracked files are never silently skipped, backed by `test_just_commit_detects_untracked_files`.

## [2.25.0] - 2026-11-28

### Added
- **Canonical Length-Invariant Topic Entropy Engine (`credence`)**:
  - Added `credence/pipeline/entropy.py` as the single source of truth for `inv-topic-entropy-defense`, exporting `ASTROTURF_ENTROPY_THRESHOLD = 0.30`, `TopicEntropyResult`, `compute_penalized_topic_entropy`, `compute_topic_entropy`, and `is_astroturf_flagged` with zero third-party NLP dependencies.
  - Replaced global Type-Token Ratio with length-invariant Moving-Average Type-Token Ratio ($\text{MATTR}_{W}$, $W = 50$ content tokens, calibrated scale $1.1\times$) to eliminate Heaps' Law false positives on longform investigative journalism and 50+ article feeds while collapsing repetitive commercial spam below `0.30`.
  - Added hermetic corpus-scale unit suite `tests/unit/pipeline/test_entropy.py` calibrating across single longform articles, 5-title publisher streams, civic-vs-spam and Pizza Hut fixtures, and 50-article slices of `calibration_corpus_v1.json`.

### Changed
- **Consolidated 4 Fragmented Entropy Callers & Aligned Thresholds (`credence`, `credence-docs`, `credence-agent`)**:
  - Migrated `credence/feeds/health.py` (aligning preflight quarantine threshold from `< 0.25` to `< 0.30`), `credence/subjects/weather.py` (eliminating duplicate title tokenization), `credence/subjects/analytics.py`, and `credence/pipeline/heuristics/benchmark.py` onto `credence.pipeline.entropy` while preserving backward-compatible `compute_topic_entropy` re-exports.
  - Updated `tests/integration/test_case_study_astroturfing_entropy.py` to test canonical `compute_penalized_topic_entropy` directly rather than an inline reimplementation.
  - Aligned `inv-topic-entropy-defense` in `credence-docs/docs/invariants.md` (adding $\text{MATTR}_{W}$ to the variable anatomy table and replacing stale `sifter.py`/`test_sifter.py` references) and `credence-agent/skills/forensic-audit/SKILL.md` (updating the formula and removing the misplaced satire neutralization sentence).

## [2.24.1] - 2026-11-26

### Changed
- **PR-Before-Mk1-Eyeball Governance Alignment (`credence`, `credence-agent`, `credence-docs`)**:
  - Amended `inv-mk1-eyeball` and `inv-commit-before-deploy` across all ecosystem `AGENTS.md` files and `credence-docs/docs/invariants.md` to eliminate the contradiction between feature-branch PR staging and human release gating: staged Triad PRs, CI checks, and live Dev deploy verification now explicitly run *before* requesting Mk1 Eyeball sign-off, while `main` merges, release tags, and production deploys require explicit human approval.
  - Added the **PR-Before-Mk1-Eyeball Rule** override to `credence-agent/overrides/pr-brief.md` and `credence-agent/overrides/release-lifecycle.md` (synced to `credence/.agents/overrides/`).

### Fixed
- **Relocated `.venv` Stale Shebang Resilience & Preflight Detection (`credence`)**:
  - Updated `credence/just/quality.just` and `credence/just/release.just` to invoke `poetry run python -m pytest` and `poetry run python -m mypy` so local `just check` and `just sync-version` runs remain immune to relocated console-script shebangs.
  - Enhanced `just preflight poetry` in `credence/just/preflight.just` to fail fast with an actionable remediation command when `.venv/bin/pytest` or `.venv/bin/mypy` references a nonexistent interpreter path.

## [2.24.0] - 2026-11-26

### Added
- **Galileo Rule Attack Vector Mitigation & Rolling-Window Expertise Hardening (`credence`, `credence-docs`)**:
  - Added rolling-window concordance (`min(lifetime_concordance, recent_concordance)`), `compute_divergence_acceleration_dampening`, acceleration-dampened Galileo floor (`0.70 * grounding_ratio * dampening`), and automated `slash_domain_expertise()` after 3 consecutive zero-dampening windows in `credence/subjects/expertise.py`.
  - Extended `DomainMetric`, `WorkerRecord`, and `AuditJob` in `credence/models.py` with additive, idempotent SQLite migrations in `credence/db.py` (`recent_deviations_json`, `consecutive_zero_dampening`, `divergence_slashes_count`, `consensus_evaluations_count`, `median_deviations_sum`, and optional `AuditJob.subject_id`).
  - Hardened `BayesianConsensusAggregator` in `credence/mesh/consensus.py` with acceleration dampening, `<= 15.0` silent-swarm anchoring, `galileo_override`, `galileo_escalated_nodes`, and backward-compatible deviation kwargs.
  - Added single-lineage Galileo `+1` quorum escalation (`provisional_galileo`, cap `4`), live worker divergence slashing, and Vector 15 / 13-node mesh cartel tests across `tests/unit/subjects/test_subject_consensus.py`, `tests/integration/test_mempool_cluster_simulation.py`, `tests/integration/test_worker_redteam_gauntlet.py`, and `tests/integration/test_mesh_byzantine_cartel.py`.

### Fixed
- **Zero-Reputation Mempool Galileo Hijack & Verdict Band Drift (`credence`, `credence-docs`)**:
  - Removed the unconditional `max(max(scores), 45.0)` score override in `credence/server/api/queue_guards.py`, delegating mempool consensus directly to `BayesianConsensusAggregator.compute_consensus(...)` and replacing the coarse 3-band split with canonical 5-tier `classify_verdict`.
  - Updated `credence-docs/docs/protocols/open-epistemic-mempool.md` and `credence-docs/docs/mathematics/robust-consensus-proofs.md` to match the hardened Galileo Rule and Vector 15 defenses.

## [2.23.1] - 2026-11-23

### Added
- **Deterministic Version-Bump & PR-Title Parity Gate (`credence`, `credence-agent`)**:
  - Added `credence/scripts/validate_pr.py` (wired into GitHub Actions `ci.yml` `validate-pr-conventions`) and `validate_triad_version_parity` in `credence-agent/scripts/manage_pr.py` to hard-fail on every PR branch whenever `branch_version <= main_version`, `[vX.Y.Z]` PR titles diverge from manifest versions, or triad manifests drift across repos.
  - Added unit tests in `credence/tests/governance/test_validate_pr.py` covering all branch types (`feat/*`, `fix/*`, `docs/*`, `ci/*`, `hotfix/*`, `release/*`), title mismatches, and triad drift.
- **Documentation Prose Readability Guardrail (`credence-agent`, `credence`)**:
  - Recorded the plain-English readability standard in `credence-agent/overrides/knowledge-governance.md` (and synced `credence/.agents/overrides/knowledge-governance.md`), discouraging walls of comma-separated inline code snippets in prose and table cells.

### Fixed
- **Hermetic `test_cli_germinate` Fixture Isolation (`credence`)**: Added optional `output_dir` support to `cli_germinate` and redirected `tests/unit/cli/test_cli.py::test_cli_germinate` to `tmp_path` so running unit tests never mutates tracked `web/credence.report/reports.json` or `web/credence.nexus/genesis_attestations.json`.
- **Silent `credence-docs` CI Checkout Failure (`credence`)**: Replaced the failing `actions/checkout@v4` `path: ../credence-docs` step (previously swallowed by `continue-on-error: true`) in `ci.yml` and `release.yml` with a deterministic sibling `git clone` step, and aligned `manage_pr.py` PR staging order to push `credence-docs` before `credence`.

## [2.23.0] - 2026-11-23

### Added
- **Gemini 4 & 3.8 `thinkingLevel` Adapter Contract & Model Lifecycle Gate (`credence`)**:
  - Added canonical `credence/pipeline/model_registry.py` centralizing active, deprecated, and retired model metadata, `supported_surfaces`, `thinking_mode` (`level` vs. `budget`), pricing, and sunset dates.
  - Added `compute_thinking_config`, `compute_thinking_level_from_budget`, and `compute_thinking_budget_from_level` in `credence/pipeline/adapters.py` enforcing strict mutual exclusion between `thinkingLevel` (Gemini 4 / 3.8) and `thinkingBudget` (legacy 2.5 / 3.7).
  - Added `credence models check` (`--live` optional) and `just check-models`, plus offline Tier 2 gate `test_model_catalog_freshness_and_sunset_dates` inside `just check`.
- **Self-Contained Skill Overlays & Featured Documentation (`credence-agent`, `credence-docs`)**:
  - Authored 6 self-contained, harness-agnostic overlays in `credence-agent/overrides/` (`architecture-review.md`, `bootstrap-approvals.md`, `domain-modeling.md`, `knowledge-governance.md`, `pr-brief.md`, `release-lifecycle.md`) synced into `credence/.agents/overrides/` via `just sync-overlays` with Tier 2 checksum parity.
  - Published featured guide `docs/agentic/08-antigravity-customizations-and-skill-overlays.md` (*"Optimized for Antigravity, compatible with other harnesses"*) and dark-theme Vector SVG `antigravity-customizations-overlay-architecture.svg` (SHA-256 parity synced to `credence/web/assets/illustrations/`).
- **Platform-Agnostic Hygiene Gates (`credence`, `credence-agent`, `credence-docs`)**:
  - Added `.gemini/` and `.cursor/` ignore entries across all three repositories and Tier 2 gates (`test_zero_tracked_vendor_ide_dotfolders`, `test_zero_machine_local_paths_in_governance_files`).

### Changed
- **Antigravity-Aligned `COST_PROFILES` & Derived Pricing (`credence`)**: Aligned all 4 active cost profiles (`FREE`/`ECONOMY`: `gemini-3.8-flash`; `BALANCED`: `gemini-3.8-flash` + `gemini-4-neon`; `ULTRA`: `gemini-4-neon` + `gemini-4-carbon` + `gemini-4-hydrogen`), derived `MODEL_PRICING_PER_MILLION` directly from `model_registry.py`, and retired legacy `gemini-2.0-flash-lite`, `gemini-2.5-flash-lite`, `gemini-3.7-flash`, and `gemini-1.5-pro` from active defaults ahead of the Dec 1, 2026 cutover.
- **Native Antigravity Plugin Layout & Governance Modernization (`credence-agent`, `credence`)**:
  - Consolidated 6 retained Credence domain skills into `credence-agent/skills/` and moved plugin rules to `credence-agent/rules/AGENTS.md` (passing `agy plugin validate --strict` with 0 errors and 0 warnings).
  - Adopted generalized `antigravity-customizations` workflow patterns (`architecture-review` Deep Modules with a 1,000-LOC anti-god-file rail, harness-neutral off-repo scratch scripts for `inv-clean-scratch-scripts`, vertical-slice TDD alignment for `inv-cart-before-horse`, and dynamic No-Spicy-Prefixes `bootstrap-approvals`).
  - Removed hardcoded machine-local paths across `AGENTS.md`, `just/vcs.just`, `docs_audit.py`, `generate_illustrations.py`, and `credence-agent/README.md`.

### Removed
- Removed duplicated `.agents/skills/` copies across `credence/`, `credence-docs/`, and umbrella root, duplicate `architecture-governance`/`bootstrap-approvals`/`knowledge-governance` skills in `credence-agent`, and obsolete `credence/scripts/bootstrap_approvals.py`.

## [2.22.1] - 2026-11-22

### Added
- **Shift-Left Governance Gates (Gates 15 & 16)**:
  - Added `test_deploy_workflows_strip_workers_config_before_pages_deploy` in `tests/governance/test_docs_integrity.py` asserting both `deploy-dev.yml` and `deploy-edge.yml` strip Workers-mode `_worker.js` and `wrangler.toml` with `--commit-dirty=true` prior to Cloudflare Pages deployment.
  - Added `test_zero_raw_html_arrow_or_bullet_entities_in_docs` to enforce Unicode arrows (`→`) and bullets (`•`) over raw HTML arrow/bullet entities across all documentation and blog markdown prose.

### Changed
- **Cross-Repo PR Merge Ordering (`credence-agent`)**: Updated `scripts/manage_pr.py` with explicit `MERGE_ORDER = ("credence-docs", "credence-agent", "credence")` so Production `deploy-edge.yml` always clones newly merged `credence-docs/main`.
- **Living Governance & Progressive Skills (`/learn` Retrospective)**:
  - Clarified `inv-artifact-curation` in `AGENTS.md` (explicitly naming `implementation_plan.md` and `walkthrough.md` as append-only ledgers while staying under the 800-token budget).
  - Updated and synchronized `architecture-governance`, `cloudrun-ops`, and `mesh-cluster` skills across all repository mirrors (Safe DOM Construction, Platform Neutrality & Plain-English Spec Guides, Lazy-Image Playwright checks, Artifact Ledger Governance, cross-repo merge & Workers-vs-Pages stripping rules, and Open Mempool / FastMCP trust boundary guardrails).

## [2.22.0] - 2026-11-22

### Added
- **FastMCP 2.0 Epistemic Brake, Genuine `stdio` Transport & Dual HTTP Mounts**:
  - Wired `credence serve --mcp` and `--transport stdio` to genuine stdin/stdout JSON-RPC execution with zero stdout contamination, alongside simultaneous Streamable HTTP (`/mcp`) and legacy SSE (`/sse`) server mounts.
  - Implemented cache-first lookup and 25-second adaptive mempool wait window in `credence_check_url` (active on hosted coordinators with online workers; instant local execution in standalone `stdio` mode).
  - Hardened `credence_verify_and_anchor` with transport-aware cryptographic trust boundaries: coordinator sovereign key signing is disabled for untrusted remote callers, requiring valid Ed25519 `worker_pubkey` + `worker_signature` matching a real server-captured `Snapshot` and $G=1.00$ verbatim grounding.
- **Open Epistemic Mempool & Hardened Security Guardrails**:
  - Implemented `/api/queue/enqueue`, `/api/queue/claim`, `/api/queue/submit`, and `/api/queue/stats` Starlette REST endpoints with atomic `asyncio.Lock` claim serialization and bounded completion event caches.
  - Enforced coordinator-side SSRF-safe, rate-limited, 10 MB-capped Trafilatura fastpath capture on public `http(s)://` enqueues and fail-closed $G=1.00$ grounding verification on submit.
  - Enforced Ed25519 proof-of-possession signatures (`claim_timestamp` + `claim_signature`, 300s window) on `/api/queue/claim`, server-side canonical model family resolution, cross-URL/SHA replay checks, active lease enforcement, and duplicate-worker pass blocking.
  - Added 180-second soft lease reclamation and 15-second tight lease slicing for Priority 1 interactive FastMCP queries.
- **Distributed Volunteer Worker Daemon (`uvx --from git+https://github.com/artibyrd/credence credence worker`)**:
  - Implemented platform-agnostic multi-model worker daemon in `credence/worker/daemon.py` supporting Google Gemini (`x-goog-api-key` header), Anthropic Claude, OpenAI, DeepSeek, Ollama (`OLLAMA_HOST`/`OLLAMA_BASE_URL`), Vertex AI, and any OpenAI-compatible endpoint (`CREDENCE_MODEL_API_KEY`).
  - Fixed multi-model evaluation in `evaluator.py` so non-Gemini providers execute genuine LLM pipelines without requiring `GEMINI_API_KEY`, reporting authentic token usage (`tokens_donated`).
  - Added Self-Serve Affinity (`--affinity`), `--key-file`, `--once`, and bounded `--concurrency` execution.
- **Multi-Model Bayesian Consensus Quorum (`BayesianConsensusAggregator`)**:
  - Wired real `BayesianConsensusAggregator` with worker quality weighting ($Q_w$) and Galileo Rule override scoped to each job's verified submissions, and removed destructive startup audit deduplication in `db.py` so multi-model passes persist intact.
- **Contributor Telemetry, Safe DOM Leaderboards & All 10 Achievement Badges (`credence.nexus`)**:
  - Added zero-XSS (`createElement`/`textContent`) fail-closed Worker Leaderboard and Dossier modal (`#worker/{pubkey}`) with zero mock fallback arrays or dev URL leaks.
  - Implemented full award evaluation for all 10 registered worker badges (`first_bounty`, `speed_demon`, `bounty_hunter`, `bounty_legend`, `diversity_champion`, `model_pioneer`, `night_owl`, `weekend_warrior`, `precision_striker`, `iron_worker`) and dynamic vector SVG profile badges (`/api/badge/worker/{pubkey}.svg`).
  - Wired grounding rejection slashing into `compute_worker_quality_score()`.
- **Identity Key Custody & Migration CLI**:
  - Added `credence key show`, `credence key export`, `credence key import` (supporting both positional file paths and `-i`), and `credence key generate` commands, plus `CREDENCE_NODE_KEY_PEM` injection.

## [2.21.1] - 2026-09-08

### Added
- **ES Module Submodule Decomposition & Explicit Import Binding Law**:
  - Codified the ES module binding invariant in Tier 1 skill `architecture-governance`: in zero-build ES environments, bare `export * from ...` statements do not bind symbols in the local module execution scope.
  - Mandated explicit `import` declarations for all referenced variables, functions, and state objects across decomposed modular subpackages (`app.js` and `credence-workstation.js`).
  - Added pre-commit AST cross-module export/import reference scanner to detect missing imports prior to staging.
- **Playwright Headless Browser Verification Gate (`inv-playwright-rendering-tests`)**:
  - Codified the automated browser verification protocol in `architecture-governance`: pure HTTP 200 checks are insufficient for client-side zero-build applications.
  - Enforced automated headless browser validation via Playwright asserting zero uncaught page exceptions (`page.on('pageerror')`) and substantive DOM rendering before requesting Mk1 review.
- **Non-Interactive Tool Execution Invariant**:
  - Codified standard non-interactive CLI flags (`just --yes`, `npx -y`, `CI=true`) across automated agent workflows to prevent hanging on interactive terminal confirmation prompts.

## [2.21.0] - 2026-09-08

### Added
- **500 LOC Ceiling Law Extension to JavaScript & Automated Governance Gate**:
  - Enforced `inv-500-loc-ceiling` permanently across both Python and JavaScript ecosystems.
  - Extended `test_500_loc_ceiling_invariant()` in `tests/governance/test_architecture_governance.py` to scan all `.js` files across `web/` and `credence-docs/`, asserting every file remains strictly $\le 500$ LOC.
- **Modular Zero-Build ES Subsystem Architecture**:
  - Decomposed monolithic `credence-workstation.js` (1,940 LOC) into 8 modular native ES submodules: `topics/reports.js` (345 LOC), `topics/foundation.js` (200 LOC), `topics/nexus.js` (307 LOC), `workstation-topics.js` (16 LOC), `workstation-auth.js` (176 LOC), `workstation-crypto.js` (40 LOC), `workstation-modals.js` (489 LOC), and `workstation-nav.js` (127 LOC), reducing the entrypoint coordinator to 295 LOC.
  - Decomposed monolithic docs application engine `app.js` (5,029 LOC) into 16 modular native ES submodules under `credence-docs/modules/`: `taxonomy-rules-core.js` (380 LOC), `taxonomy-rules-extended.js` (387 LOC), `taxonomy-rules.js` (14 LOC), `formatters.js` (363 LOC), `markdown-parser.js` (482 LOC), `router.js` (418 LOC), `nav.js` (362 LOC), `search.js` (148 LOC), `case-study.js` (468 LOC), `playgrounds/crypto-sim.js` (307 LOC), `playgrounds/forensic-sim.js` (462 LOC), `playgrounds/labs.js` (152 LOC), `playgrounds/mesh-sim.js` (246 LOC), `playgrounds/taxonomy-sim.js` (257 LOC), `playgrounds/index.js` (22 LOC), and `doc-loader.js` (371 LOC), reducing the entrypoint coordinator to 372 LOC.
  - Maintained strict zero-npm invariant (`inv-zero-build-standards`) and full backward compatibility with existing HTML `<script>` mounts.
- **Pipeline & Epistemic Benchmark Hygiene**:
  - Refactored `credence/pipeline/benchmark.py`: clarified docstring to distinguish the canonical Golden 12 benchmark suite from the $N=104$ calibration corpus, introduced `GOLDEN_12_FIXTURES_METADATA` while preserving backward-compatible `GOLDEN_12_METADATA` alias, added `resolve_benchmark_fixtures_dir()`, wired CLI command `credence benchmark` to `run_epistemic_benchmark()`, and purged dead duplicate `return 0`.
  - Refactored `credence/pipeline/cross_model_benchmark.py`: instantiated `GeminiProvider` directly from `credence.pipeline.adapters`, unified exception handling, and cleaned unused imports.
- **Theoretical 13-Node Mesh Work-Sharing Documentation Qualification**:
  - Systematically audited and qualified all references to "92.3%" compute savings across documentation and blog articles as theoretical/projected maximum savings for a 13-node cooperative mesh cluster ($1 - 1/13 = 92.3\%$).

## [2.20.0] - 2026-09-07

### Added
- **Governance Demotion Highway Execution & Prompt Context Economy**:
  - Compressed root and repository `AGENTS.md` files from ~3,300 tokens down to 596 words (~792 tokens), strictly adhering to the `< 800` token budget ceiling.
  - Retained 13 high-density behavioral directives across Class α (Sovereign Safety & Authority), Class β (Topology & Lifecycle), and Class γ (Ergonomics & Governance) in Tier 0.
  - Enforced 100% byte-for-byte symmetry across all three ecosystem repositories (`credence`, `credence-docs`, and `credence-agent`) to prevent drift.
- **Shift-Left Automated Integrity Test Gates**:
  - Implemented `test_agents_md_token_budget_ceiling` in `test_architecture_governance.py` to prevent token bloat across all `AGENTS.md` files in CI.
  - Implemented `test_tier0_invariants_demotion_redundancy` in `test_architecture_governance.py` to prevent re-accumulation of mechanically enforced rules in Tier 0.
  - Added `--strict` CLI flag to `credence-agent/scripts/audit_demotions.py` to automatically fail CI if token ceilings are exceeded or un-demoted mechanical rules are detected.
- **Tier 1 Progressive Subsystem Skills Routing**:
  - Pruned `knowledge-governance/SKILL.md` (down from 444 to 211 LOC), establishing the `/learn` Invariant Admission Gate while preserving core release contracts.
  - Enriched `mesh-cluster` with `inv-5factor-node-quality` ($Q_i$ formula) and `inv-canonical-json-ed25519`.
  - Enriched `cloudrun-ops` with `inv-3plane-governance` (Edge, Compute, Infra planes).
  - Added `forensic-audit` skill mirrored across all repositories with $G=1.00$ DOM grounding and $H < 0.30$ topic entropy defense.
  - Enriched `architecture-governance` with `inv-multi-model-sovereignty`.
  - Maintained zero-drift across all 9 skills across `.agents/skills/` in all 3 ecosystem repositories.
- **Code-Level Comment Guards**:
  - Embedded `inv-web-component-isolation` in `web/assets/credence-widget.js`.
  - Embedded `inv-fastmcp-datetime-serialization` in `credence/server/mcp/governance_tools.py`.

## [2.19.1] - 2026-09-07

### Added
- **Docker Artifact & Build Cache Hygiene Toolchain (`just docker-clean`)**:
  - Implemented `just docker-clean` in `engine.just` to safely prune dangling BuildKit caches, untagged images, and dangling volumes without stopping active project containers.
  - Implemented interactive `just docker-prune-all` for periodic deep operator maintenance.
  - Codified the *Docker Artifact & Build Cache Hygiene Standard* in Tier 1 skill `architecture-governance`.
- **Architecture & Knowledge Governance Enhancements**:
  - Codified *Universal Internal Cross-Reference Density & Hyperlinked Invariants Standard* and *Zero-Reload Invariant Anchor Navigation & Dynamic Offset Standard* into `architecture-governance`.
  - Documented *Case Study: v2.19.0 Hypertext, Plot Fidelity & Docker Demotions* in `knowledge-governance`.
  - Added `--yes` auto-confirm guidance to release workflow state chaining.

## [2.19.0] - 2026-09-07

### Added
- **Empirical Reality Check & Golden Calibration Corpus ($N=104$)**:
  - Replaced synthetic fixtures with 104 authentic journalism articles across 8 archetypes (`calibration_corpus_v1.json`).
  - Implemented 4 diagnostic verification suites: `test_case_study_dual_tier_finops.py` (Mode A, Mode B, Mode C 82.7% token savings), `test_case_study_heuristic_ceiling.py` ($C_0 \to C_5$ generational tuning curve and overfitting regression proof), `test_thinking_token_benchmark.py` (the 4,000 token trance curve), and `test_case_study_astroturfing_entropy.py` (Shannon entropy & SimHash clustering).
- **14-Model Model Garden & Frontier Cross-Model Tournament**:
  - Implemented `test_cross_model_benchmark.py` evaluating 14 models (7 Antigravity native @ $0.00, 6 Vertex Model Garden models @ $1.74 total spend, 1 local heuristic) under hard $6.00 spend cap.
  - Exported canonical tournament data to `data/benchmarks/model_garden_tournament_results.json`.
- **Public Catalog Hygiene & De-Synthetic Resealing**:
  - Purged all synthetic test URLs (`example.com`, `deceptive-news.fake`, `text://inline`) from syndicated public reports.
  - Re-exported `web/credence.report/reports.json` with 85 authentic verified journalism articles, explicitly declaring `evaluation_method` and `evaluation_model`.
- **Automated Docs Test Paths & `-k` Filters Integrity Gate (Gate 11)**:
  - Added `test_docs_test_paths_and_k_filters_validity` to `tests/governance/test_docs_integrity.py` asserting all documented test commands point to real existing test files and valid `-k` filters.
  - Rectified all 53 broken `-k` filters and 16 stale test paths across 68 documentation files.
- **Published Case Studies**:
  - Published `blog/case-study-the-heuristic-ceiling.md` detailing the mathematical limits of deterministic heuristics.
  - Updated `blog/case-study-dual-tier-finops.md` and `blog/the-pareto-frontier-of-truth.md`.

## [2.18.3] - 2026-08-29

### Added
- **Workspace Root Scratch Directory Isolation Gate ([`inv-clean-scratch-scripts`](/docs/invariants#inv-clean-scratch-scripts))**:
  - Implemented automated shift-left test `test_workspace_root_scratch_directory_isolation` in `tests/governance/test_architecture_governance.py`.
  - Enforced strict filesystem topology: scratch scripts reside exclusively at `/scratch/<name>.py` outside all git sub-repositories.
- **Bidirectional Documentation & Blueprint Staleness Guard ([`inv-documentation-expansion`](/docs/invariants#inv-documentation-expansion))**:
  - Implemented automated shift-left test `test_docs_schema_and_blueprint_staleness_guard` in `tests/governance/test_docs_integrity.py` scanning existing technical blueprints and reference manuals for deprecated mock schemas and outdated function implementations.
- **Intelligent Triad Completeness Pre-Check**:
  - Added proactive warning in `manage_pr.py` during `just pr-create` to remind operators/agents to review existing blueprints and expand documentation whenever code changes are made.
- **Governance Skills & Invariant Refinements**:
  - Refined [`inv-clean-scratch-scripts`](/docs/invariants#inv-clean-scratch-scripts) and [`inv-documentation-expansion`](/docs/invariants#inv-documentation-expansion) in `AGENTS.md`.
  - Updated `invariant-audit` and `knowledge-governance` Tier 1 skills.

## [2.18.2] - 2026-08-29

### Added
- **Zero-Mock Production Telemetry Boundary ([`inv-production-telemetry-boundary`](/docs/invariants#inv-production-telemetry-boundary))**:
  - Purged all synthetic and hallucinated data generators across production web workstations (`synthesizeDomainAudit()`).
  - Added authentic "Un-Audited Source" state cards in `credence.report` with 1-click triggers for live engine evaluations.
  - Replaced all dummy zero-padded hashes with authentic SHA-256 CAS digests and genesis revision labels.
- **In-Browser WebCrypto Ed25519 Verification Architecture**:
  - Implemented genuine client-side WebCrypto cryptographic verification using `SubtleCrypto.digest('SHA-256')` and `SubtleCrypto.verify('Ed25519')` over RFC 8785 canonical JSON bytes in `credence.report/viewer.html` and `credence.report/index.html`.
  - Replaced legacy `setTimeout` spinner simulations with dynamic cryptographic verification badges (`✅ ED25519 VERIFIED (RFC 8785)`, `⚠️ UNVERIFIED`, `❌ SIGNATURE MISMATCH`).
- **Shift-Left Telemetry Boundary Automated Test Suite**:
  - Created `tests/governance/test_production_telemetry_boundary.py` enforcing 4 static AST and runtime gates:
    - *Gate 1*: Prohibits synthetic generator functions and random jitter in web workstations.
    - *Gate 2*: Verifies authentic WebCrypto APIs in client verification paths.
    - *Gate 3*: Asserts transparent network failure error toasts in catch blocks.
    - *Gate 4*: Verifies standalone node telemetry zero floors ($0.0\%$ efficiency, exact active database peers, dynamic daemon uptime).
- **Backend Telemetry Zero-Floor Realignment**:
  - Purged artificial `92.3%` default worksharing ratio and `max(4, ...)` peer floor in `credence/mesh/stats.py`.
  - Dynamically bound node uptime to daemon status and defined live memory readings (`my_memory_mb`) in `credence/mesh/topology.py`.
  - Replaced static public keys and cache statistics in `admin.credence.run` with live `/api/mesh/status` bindings.
- **Comprehensive Documentation Expansion**:
  - Published case study essay: `blog/the-zero-mock-production-boundary.md`.
  - Deepened `docs/blueprints/node-and-mesh-telemetry-dashboard.md` with the 4 Shift-Left Governance Gates and standalone baseline response schemas.
  - Expanded `docs/invariants.md` with complete deontic rules for [`inv-production-telemetry-boundary`](/docs/invariants#inv-production-telemetry-boundary).
  - Updated `.agents/skills/invariant-audit/SKILL.md` with Gate 11 telemetry boundary audit rules.

## [2.18.1] - 2026-08-28

### Added
- **Credence Operational Compass & Justfile Guidance Highway**:
  - Implemented the default Operational Compass header on `just` / `just help` mapping the canonical 8-step lifecycle.
  - Enhanced reminder banners across `branch`, `commit`, `pr-create`, `pr-merge`, and `release` to guide developers and agents through the exact execution sequence.
- **The Artifact Archival & Anti-Wipe Invariant ("That Belongs in a Museum!") ([`inv-artifact-curation`](/docs/invariants#inv-artifact-curation))**:
  - Codified the permanent artifact preservation rule preventing wholesale overwrites of past phases, test tables, and audit logs during long development sessions.
- **Workspace Root Scratch Directory & 3-Step Script Ritual ([`inv-clean-scratch-scripts`](/docs/invariants#inv-clean-scratch-scripts))**:
  - Unified the scratch location to workspace root `/scratch/<name>.py` and established the mandatory 3-step ritual (write with session headers $\to$ chat link preview $\to$ python execution).
- **Git Hygiene & Immediate Branching Lifecycle ([`inv-incremental-commits-staging`](/docs/invariants#inv-incremental-commits-staging))**:
  - Codified mandatory immediate feature branching on plan approval before making edits, coupled with frequent discrete commits.
- **Architecture Governance & Shift-Left Integrity Gates**:
  - Added `test_5tier_dci_and_monotonic_score_thresholds_parity` in `test_architecture_governance.py`.
  - Expanded `knowledge-governance`, `architecture-governance`, and `forensic-audit` skills.

## [2.18.0] - 2026-08-28

### Added
- **Decentralized Multi-Agent Forensic Specialist Evaluator Subsystem**:
  - Implemented granular specialist cluster swarms (3–6 rules per pass) with exact verbatim DOM quote grounding ($G=1.00$).
  - Expanded continuous InMaricopa seed cohort to $N=50$ articles, sealed with root Ed25519 signatures over canonical RFC 8785 JSON bytes.
- **Calibrated 5-Tier Domain Credence Index (DCI) Standard**:
  - Calibrated DCI trust bands into rigorous 5-tier standard: Tier A ($\ge 90.0$), Tier B ($80.0 - 89.9$), Tier C ($65.0 - 79.9$, `inmaricopa.com` 77.1), Tier D ($45.0 - 64.9$), and Tier E ($< 45.0$).
  - Filter chips and multi-column sorting (`sortDciTable`) on `credence.report/#dci`.
- **Monotonic Score & Categorical Verdict Alignment**:
  - Enforced strict canonical thresholds across all APIs, SQLite persistence, and UI dossiers ($\le 15.0 \implies \text{CLEAN}$, $\le 40.0 \implies \text{LOW\_SUSPICION}$, $\le 70.0 \implies \text{SUSPICIOUS}$, $> 70.0 \implies \text{DECEPTIVE}$).
  - Re-classified and re-signed landmark COI case study (*Copper Sky Land Sale is No Scandal*, 78.4) as `DECEPTIVE`.
- **4-Way Source Provenance Engine**:
  - Distinctly attributes and visualizes **Genesis Seeder**, **Sentinel Feed**, **P2P Mesh**, and **CLI / Manual** across all search and dossier views.
- **High-Priority Ingestion Sentinel Mode Subsystem (`credence.feeds.sentinel`)**:
  - Implemented dedicated Sentinel Mode enabling node operators to designate high-priority sources for continuous, longitudinal 5-minute ingestion cycles to eliminate cherry-picking bias.
  - Implemented SSRF security boundaries rejecting loopback (`127.0.0.1`), private IP subnets, and cloud metadata (`169.254.169.254`).
  - Added strict capacity ceiling ($N \le 10$ active sentinels) and minimum poll interval safety guards ($\ge 60\text{s}$).
  - Enforced the Guaranteed Organic Soil Floor ($C_{\text{organic}} \ge 50\%$) via `partition_ingestion_burst()` during boredom and germination cycles to guarantee un-starved citation graph expansion.
- **Universal Multi-Interface Sentinel Parity ([`inv-multi-interface-parity`](/docs/invariants#inv-multi-interface-parity))**:
  - **CLI**: Added `credence feeds sentinel` command group (`list`, `enable <target>`, `disable <target>`, `set-interval <target> <seconds>`).
  - **FastMCP 2.0**: Added `credence_set_feed_sentinel_mode` and `credence_list_sentinel_sources` tools.
  - **REST API**: Added `/api/feeds/sentinels` and `/api/feeds/sentinel` endpoints.
  - **Textual TUI**: Added split-panel feeds inspector, real-time sentinel status formatting, and `t` interactive toggle keybinding.
  - **Web Dashboard**: Added Sentinel Mode status cards and ingestion controls in `admin.credence.run`.
- **Anti-Abuse & Germination Gauntlet Test Suites**:
  - Created `tests/unit/feeds/test_sentinel_anti_abuse.py` validating SSRF rejections, capacity boundaries, and interval guards.
  - Created `tests/integration/test_sentinel_germination_gauntlet.py` validating organic soil floor preservation and `inmaricopa.com` preset bootstrap.
- **Comprehensive Documentation Expansion**:
  - Expanded headline case study (`blog/conflict-of-pun-terest.md`), Morning Feed Sifter cookbook (`docs/cookbooks/morning-feed-sifter.md`), Zero-Trust Feed Sifting walkthrough (`docs/walkthroughs/02-zero-trust-feed-sifting.md`), Quarantine Protocol (`docs/protocols/reputation-quarantine-and-redemption.md`), and Mesh Partitioning (`docs/mesh-engineering/rendezvous-hashing-feed-partitioning.md`).

## [2.17.4] - 2026-08-26

### Added
- **Shift-Left Web Governance Gates & Demotion Highway (`tests/governance/test_web.py`)**:
  - Added `test_zero_jargon_surface_glance_and_anti_truncation_invariant` statically asserting zero formula notation in Lens 1 Surface Glance and zero client-side mock dictionaries (`MOCK_CORPUS`) in production viewers.
  - Added `test_dynamic_category_counts_and_fullheight_table_governance` asserting dynamic category counts derivation (`updateCategoryCounts()`) and sticky table headers.
  - Added `test_universal_scrollbar_styling_invariant` statically asserting universal custom scrollbar styles across all workstation containers.
- **Workstation Viewport & Epistemic Lensing Skill Standard (`architecture-governance`)**:
  - Formulated Section 13 covering vertical flex scrolling mechanics, universal scrollbar styling, epistemic lensing semantic separation, and dynamic count calculation.
- **Sharpened Core Invariants (`AGENTS.md`)**:
  - Sharpened [`inv-mk1-eyeball`](/docs/invariants#inv-mk1-eyeball) requiring live Dev deployment and browser validation proof before Mk1 review.
  - Sharpened [`inv-zero-build-standards`](/docs/invariants#inv-zero-build-standards) and [`inv-epistemic-lensing`](/docs/invariants#inv-epistemic-lensing) with universal scrollbars and zero-jargon surface lensing boundaries.

## [2.17.3] - 2026-08-26

### Added
- **Universal Custom Scrollbar Styling & Governance Contract (`credence-ui.css`, `test_web.py`)**:
  - Extended sleek 6px cyan-accented custom scrollbars across all scrollable containers and tab panels (`*`, `html`, `body`, `.tab-panel`, `.tab-panel.active`, `#tab-search`, `#search-results-list`, `.ws-scroll-pane`, `.ws-table-container`, `#sifter-stream-container`).
  - Added shift-left governance test `test_universal_scrollbar_styling_invariant` in `tests/governance/test_web.py` to prevent unstyled scrollbar regressions.
- **Contextual Cross-Linking & Human-Readable Surface Lensing (`credence.report/index.html`)**:
  - Removed all mathematical notation and formula jargon ($G=1.00$, $\Delta St$) from Surface Glance (Lens 1) in favor of clear qualitative takeaways and plain-English executive verdicts.
  - Implemented interactive contextual cross-linking hub with direct Publisher Dossier links, related audits list with 1-click inspect, standalone verification certificate links, and revision diff timeline links.
  - Converted Search Landing screen into an interactive exploration hub with 4 featured case studies, publisher profile quick chips, and forensic issue filter shortcuts.

### Fixed
- **Workstation Tab Panel Vertical Scrolling Invariant (`credence-ui.css`, `test_web.py`)**:
  - Restored vertical mouse wheel scrolling across multi-card workstation tabs by setting `.tab-panel.active` to `display: flex !important; flex-direction: column; height: 100%; min-height: 0; overflow-y: auto; overflow-x: hidden;`.
  - Added automated 7-view Playwright scroll matrix assertion in `test_workstation_scroll_and_lensing_governance`.
- **Dynamic Category Filter Counts & Full-Height Viewports (`credence.report/index.html`)**:
  - Implemented dynamic database category counts `updateCategoryCounts()` (`All Audits (20)`, `Clean Wire (5)`, `Flagged Violations (12)`, `Satire (2)`, `Local (6)`).
  - Maximized vertical viewport height for DCI Honor Roll and Sifter Ingestion Stream.
  - Realigned Publisher Dossier header with top-right DCI Hero Score and stacked action buttons.

## [2.17.2] - 2026-08-25

### Fixed
- **InMaricopa Forensic Case Study ReferenceError (`credence-docs/app.js`)**:
  - Corrected JavaScript identifier casing typo on widget invocation from `setupInmaricopaCaseStudyWidget();` to `setupInMaricopaCaseStudyWidget();`, resolving production outage and "Error Loading Document" failure on `https://blog.credence.run/conflict-of-pun-terest`.
  - Added math- and code-aware markdown table cell splitting in `app.js` to preserve mathematical formulas containing pipe characters (`|`) without breaking GFM table column alignment.
  - Added newline formatting separation after hero SVG illustration in `blog/conflict-of-pun-terest.md` to prevent DOM block tag nesting issues.
- **Shift-Left Interactive Widget Mount Integrity Gate (Gate 2)**:
  - Enhanced `test_all_registered_playgrounds_have_active_dom_mounts` in `tests/governance/test_docs_integrity.py` to assert that all interactive widget and laboratory mount handlers invoked in `loadDocument()` match declared and exported function signatures in `app.js`.

## [2.17.1] - 2026-08-25

### Added
- **Curated Workspace Scratch Space & Archival Lifecycle ([`inv-clean-scratch-scripts`](/docs/invariants#inv-clean-scratch-scripts))**:
  - Transitioned scratch script storage from ephemeral brain directories to a curated, reusable workspace root `/scratch/` folder.
  - Implemented multi-session modification provenance tracking in script headers (`# Created Session ID: <id>`, `# Modified Session IDs: [<id>, ...]`).
  - Added structured archival lifecycle (`/scratch/archive/`) to preserve historical exploration context while preventing active workspace root clutter.
  - Enhanced shift-left governance test `test_invariant_variable_anatomy_and_scratch_script_previews` asserting workspace scratch routing, multi-session provenance headers, and pre-execution chat links.

## [2.17.0] - 2026-08-25

### Added
- **Dual-Optimized Living Invariant Canon Architecture (`invariants.md`)**:
  - Implemented dual-view layout delivering human-readable explanations, "Why It Matters" rationale callouts, and KaTeX/LaTeX display math on the surface, paired with expandable Agent Deontic HUDs (`<details class="agent-translation">`) specifying machine-executable MUST/FORBIDDEN rules and trigger scopes.
  - Built **Variable Anatomy Tables** (`.variable-anatomy-table`) for mathematical invariants breaking down Symbol, Component Factor, Weight, and Epistemic Role.
- **Two-Tier Portability Scope Classification & Starter Pack Exporter (`app.js`, `styles.css`)**:
  - Cleanly partitioned invariants into `🌐 Universal Agentic Standards` (37 rules) and `🔬 Credence Domain Standards` (20 rules).
  - Built interactive scope filter bar (`[All]`, `[🌐 Universal]`, `[🔬 Domain]`) with 1-click `📦 Export Universal Agentic Starter Pack` clipboard generator.
- **Adoption Guide: Bootstrapping Agentic Workflows with Invariants (`07-bootstrapping-agentic-workflows-with-invariants.md`)**:
  - Authored comprehensive adoption documentation detailing the mathematical rationale, comparison matrices, and setup instructions for external agentic teams.
- **Shift-Left SVG Illustration Visual Integrity Gate**:
  - Added automated test `test_svg_illustrations_visual_integrity_and_text_budget` enforcing zero bullet points, concise labels, character budgets, and visual-first geometry across all 42 ecosystem SVG illustrations.
- **Clean Scratch Script Previews ([`inv-clean-scratch-scripts`](/docs/invariants#inv-clean-scratch-scripts))**:
  - Codified invariant mandating clickable markdown chat links before executing scratch scripts requiring human approval.

### Changed
- Streamlined all 42 SVG illustrations in `credence-docs/assets/illustrations/` from text-heavy bullet cards into sleek, high-signal visual architectural schematics.

## [2.16.8] - 2026-08-25

### Added
- **Anti-Headless Leading H1 Integrity Gate (Gate 9)**: Added automated shift-left test `test_all_articles_and_docs_have_leading_h1_title_headers` in `tests/governance/test_docs_integrity.py` asserting that all 194 markdown documents begin with an `# <Title>` header matching their frontmatter.
- **Defensive Client-Side Title Synthesis (`credence-docs/app.js`)**: Updated `parseMarkdown()` in `app.js` to automatically synthesize `<h1>${frontmatter.title}</h1>` if a document body omits a top-level H1 header.
- **Anti-Headless Article Law ([`inv-article-h1-header`](/docs/invariants#inv-article-h1-header))**: Codified invariant across `AGENTS.md` and `architecture-governance/SKILL.md`.

### Fixed
- Added leading `# <Title>` headers across 24 previously headless articles and documentation guides (including `blog/the-pizza-hut-problem.md`).
- Clarified Functional Bugfix vs Declarative Learning Patch lifecycle gates in `knowledge-governance/SKILL.md`.

## [2.16.7] - 2026-08-25

### Fixed
- **Zero-Hash Clean URL Routing & Canonical Slugs (`credence-docs/app.js` & `_worker.js`)**:
  - Eliminated legacy hash-based routing (`#blog/...` and `#docs/...`) in favor of pure, clean URL path slugs across all documentation and blog essays (e.g. `https://blog.credence.run/the-pizza-hut-problem` and `https://docs.credence.run/protocols/scoring`).
  - Added `resolveDocument()`, `getCanonicalDocUrl()`, and `getCleanRelativePath()` to decouple path resolution from fragment identifiers, reserving `#hash` strictly for in-page section DOM anchors.
  - Implemented zero-reload internal client transitions via HTML5 `history.pushState` and `popstate` event listening.
  - Added Cloudflare Pages SPA rules (`_redirects` with `/* /index.html 200` and `404.html`) and edge proxy fallback in `web/_worker.js`.
  - Converted all 30 workstation modal knowledge topic URLs and static landing links to clean path canonical URLs.
  - Added dynamic `<base>` tag injection in `index.html` to support nested clean paths and dev preview isolation without broken asset resolution.

## [2.16.6] - 2026-08-24

### Added
- **Target Version & Scope Alignment Invariant (`knowledge-governance` skill)**:
  - Codified Section 3.1 in `.agents/skills/knowledge-governance/SKILL.md` requiring explicit identification of the target release version (`vX.Y.0` feature branch vs `vX.Y.Z` patch on main) during implementation planning to lock down delivery boundaries before execution.
- **Pure Forward-Looking Roadmap Standard (`knowledge-governance` & `invariant-audit` skills)**:
  - Codified Section 4.1 in `.agents/skills/knowledge-governance/SKILL.md` and Section 6 in `.agents/skills/invariant-audit/SKILL.md` establishing that `docs/roadmap.md` exists exclusively as a forward-looking decision engine and strategic compass with zero retrospective duplication.

## [2.16.5] - 2026-08-24

### Added
- **Pure Forward-Looking Roadmap Architecture (`docs/roadmap.md`)**:
  - Overhauled the ecosystem roadmap into a pure, forward-looking strategic decision engine, permanently eliminating retrospective milestone lists and redundant architectural summaries.
  - Embedded the **Comprehensive Horizon Decision Matrix** evaluating all 11 candidate initiatives across **Difficulty (Effort)**, **Impact / Value**, target subsystems, and strategic trade-offs.
  - Embedded **3 Strategic Execution Pathways**: Pathway A (Low-Hanging Fruit Rapid Wins), Pathway B (High-Impact Structural Leap), and Pathway C (Balanced Hybrid).
  - Streamlined the roadmap into 6 focused sections: Empirical Drivers (The Why), Decision Matrix (The Triage), Strategic Pathways (The Strategy), Detailed Horizons (The Deep Dives), Known Edge Cases (The Gaps), and Guiding Invariants (The Rules).
- **Shift-Left Automated Integrity Gate 9 (`test_roadmap_pure_forward_looking_and_horizon_integrity`)**:
  - Added automated test gate in `tests/governance/test_docs_integrity.py` asserting roadmap purity, prohibiting retrospective foundation sections, enforcing active horizon liveliness, and validating frontmatter parity.
- **Pre-Release Sync Guardrail Enhancement (`just sync-version`)**:
  - Updated `just/release.just` to run Gate 9 during version synchronization and enforce simultaneous alignment across both `docs/changelog.md` and `docs/roadmap.md`.

## [2.16.4] - 2026-08-24

### Added
- **5 New Vector SVG Architecture Illustrations**:
  - `testing-13-node-swarms-on-a-raspberry-pi.svg`: Visualizes hardware resource governor memory boundaries ($\ge 2\text{GB}$ 13-node swarm vs $<2\text{GB}$ 3-node triangle fallback).
  - `gamifying-truth-without-the-casino.svg`: Visualizes 4-tier peer quality traffic shaping classes (`FAST_LANE`, `STANDARD`, `CHOKED`, `QUARANTINED`).
  - `single-vs-dual-project-gcp.svg`: Compares single-project name-prefixing vs dual-project IAM/WIF boundary isolation.
  - `disaster-recovery-and-cross-region-failover.svg`: Diagrams Active-Active multi-region replication and automated DNS failover.
  - `the-anti-diploma-invariant.svg`: Illustrates credentialist bias vs character-exact verbatim grounding ($G=1.00$).
- **Shift-Left Automated Integrity Gate 8 (`test_zero_pseudo_box_art_and_dashed_boundaries_invariant`)**:
  - Enforces 100% eradication of dashed box lines, loose pipe pseudo-boxes, bare arrows, and unformatted ALL CAPS headers across all 194 documentation files.

### Fixed
- **Catalog-Wide Formatting & Truncation Remediation**:
  - Fixed Section 2 broken dashed boxes and truncated text in `blog/testing-13-node-swarms-on-a-raspberry-pi.md`.
  - Cleaned all residual pseudo-boxes and loose connector pipes across 14 documentation files.

## [2.16.3] - 2026-08-24

### Added
- **Vector SVG Illustration Architecture & Anti-Pseudo-Diagram Standard (`.agents/skills/`)**:
  - Enhanced `architecture-governance` skill with Section 1.5 codifying dark-themed Vector SVG Illustration design tokens (`viewBox="0 0 880 380"`, drop shadows, directional vectors) and prohibiting the downgrading of diagrams to plain text.
  - Enhanced `invariant-audit` skill with Gates 6 & 7 (`test_docs_minimum_meaningful_length`, `test_zero_empty_or_sparse_sections`), 100% SHA-256 illustration checksum parity assertions, and Mk1 Eyeball human verification requirements.
- **Ecosystem Skills Synchronization (`.agents/skills/`)**:
  - Synchronized updated progressive skills across `credence-agent`, `credence`, and `credence-docs` with identical governance parameters.

## [2.16.2] - 2026-08-24

### Added
- **Minimum Meaningful Documentation Length Standards & Quality Invariants**:
  - Established formal architectural standards and minimum word count thresholds across all documentation archetypes: Sovereign Blog & Essays ($\ge 600\text{w}$), Protocols & Technical Blueprints ($\ge 700\text{w}$), Operations, Runbooks & Tutorials ($\ge 500\text{w}$), and Cookbooks & Integrations ($\ge 450\text{w}$).
  - Codified shift-left automated integrity test gates in `tests/governance/test_docs_integrity.py` (`test_docs_minimum_meaningful_length`, `test_zero_empty_or_sparse_sections`, `test_zero_stray_comment_headings`).
- **Comprehensive Documentation Expansion & Section Completion Across Catalog**:
  - Expanded 64+ articles across `docs/` and `blog/` to ensure zero empty sections, deep actionable technical explanations, reproducible CLI workflows, RFC 8785 canonical JSON schemas, and mathematical rigor.
  - Resolved empty P2P gossip specification in `docs/protocols/mesh-protocol.md`, 5-layer token governor architecture in `docs/protocols/token-governor.md`, zero-build edge routing in `docs/blueprints/zero-build-edge-routing-and-subdomain-dispatch.md`, and medical claim forensics in `docs/blueprints/health-medical-claims.md`.
  - Expanded foundational essays including `blog/giving-claude-and-cursor-an-epistemic-brake.md`, `blog/blast-radius-containment-in-decentralized-networks.md`, `blog/the-sovereign-stack-escaping-cloud-feudalism.md`, and `blog/the-beauty-of-hermetic-environments.md`.
- **Dynamic Canon Naming Alignment ([`inv-living-canon`](/docs/invariants#inv-living-canon))**:
  - Replaced legacy hardcoded invariant numbers across documentation prose with semantic invariant slugs (`inv-...`) and references to **The Invariant Bible**.

### Fixed
- **Stray Heading Comment Formatting**:
  - Fixed shell comments (`# ...`) in markdown prose across operational runbooks and walkthroughs that were incorrectly parsing as top-level H1 headers.
- **Cryptographic Attestation Manifest Parity**:
  - Re-audited and cryptographically signed all 196 documentation files with Ed25519 node signatures in `assets/attestations.json` with `verified_version: v2.16.2`.

## [2.16.1] - 2026-08-24

### Added
- **Continuous Learning Governance & Red-Team Standards Skills Update (`.agents/skills/`)**:
  - Enhanced `invariant-audit` skill with Section 10 (Autonomous RFC Standards Governance & Golden FPR $0.00\%$ Defense) and Section 11 (Zero-Mock Dashboard Telemetry Boundary).
  - Enhanced `mesh-cluster` skill with 13-Node Mesh Red-Team Standards Governance Testing patterns (4-node Byzantine cartel defense, headroom floor defense $<40\%$, temporal trajectory DAG immutability).
  - Enhanced `architecture-governance` skill with Section 4 (Zero-Mock Dashboard & Telemetry Invariant) and Section 5 (High-Density Tables & Anti-Box-Art Documentation Standard).

### Fixed
- **Autonomous Lean Patch Release Invariant Enforcement (`AGENTS.md` & `knowledge-governance`)**:
  - Clarified [`inv-4phase-release-learning`](/docs/invariants#inv-4phase-release-learning) in `AGENTS.md` and added Section 13 in `knowledge-governance` skill to mandate immediate, autonomous execution of the lean patch release sequence (`vX.Y.1`) upon `/learn` approval, preventing continuous learning from stalling in unreleased working trees.

## [2.16.0] - 2026-08-24

### Added
- **Autonomous RFC Standards Ratification & Evolution Pipeline (`credence/pipeline/rfc.py`)**:
  - Implemented 3-Tier Standards Hierarchy: **Tier 0 Universal General** (SPJ Ethics, IEP Fallacies, Deceptive UI), **Tier 1 Domain Specialist** (SEC Financial Disclosures, Clinical Medicine), and **Tier 2 Sovereign Niche** (Enterprise Org & Municipal bylaws).
  - Implemented 5-stage automated ratification state machine: `Draft` $\rightarrow$ `Proposed` (AST schema gate $<0.3\text{s}$) $\rightarrow$ `Candidate` (Adversarial Synthetic Gauntlet $\mathcal{F}_1 \ge 0.87, \text{FPR}=0.00\%, G=1.00$) $\rightarrow$ `Shadow Trial` (500-audit live mesh canary with $\ge 40\%$ headroom floor) $\rightarrow$ `Voting` (Deterministic Ed25519 node attestation quorum) $\rightarrow$ `Ratified` (Hot-reload CAS pinning).
  - Added Golden Control Corpus (`credence/pipeline/golden_baseline.py`) asserting $FPR = 0.00\%$ to prevent Goodhart's Law gaming.
  - Added RFC CLI subcommands (`credence rfc list`, `credence rfc show`, `credence rfc validate`, `credence rfc benchmark`, `credence rfc vote`, `credence rfc hash`).
  - Added FastMCP 2.0 governance tools (`credence_list_rfcs`, `credence_get_rfc`, `credence_validate_standard`, `credence_benchmark_standard`) and resource endpoints (`credence://governance/rfcs`).
  - Upgraded Textual TUI workstation (`credence/tui/widgets/taxonomy_tree.py`) with 3-tier taxonomy tree rendering and RFC stage badges.
- **13-Node Local Mesh Red-Team Integration Test Suite (`tests/integration/test_mesh_rfc_redteam.py`)**:
  - Verified 13-node consensus, 4-node Byzantine cartel attack resistance ($f=4, 3f+1$ tolerance), headroom floor circuit breakers, and temporal trajectory DAG immutability.
- **Interactive Governance Web Workstation (`credence.foundation/#governance`)**:
  - Overhauled Tab 5 with 3-tier standards cards, live RFC standards table, 5-stage pipeline architecture, and in-browser YAML catalog validator and synthetic gauntlet simulator.
- **Comprehensive Documentation Handbook & Architectural Blueprint**:
  - Authored [`defining-and-adopting-custom-standards.md`](cookbooks/defining-and-adopting-custom-standards.md) and [`autonomous-standards-ratification-and-governance.md`](blueprints/autonomous-standards-ratification-and-governance.md).

### Fixed
- **Zero-Mock Remediation & Dashboard Sanitization Across All Surfaces**:
  - Purged fake `getDemoData()` and demo dropdown in `credence.nexus/dashboard.html`; implemented authentic Standalone Local Node Genesis state.
  - Purged fake mock entries and zeroed SHA-256 hashes in `credence.report/history.html` and `credence.report/viewer.html`.
  - Replaced fake `setTimeout` and swallow-all catch blocks in `admin.credence.run/index.html` with authentic API calls and error handling.
  - Replaced dummy test vector in `credence.foundation/index.html` with verified WebCrypto Ed25519 attestation payload.

## [2.15.1] - 2026-08-23

### Fixed
- **Decoupled Subdomain Routing & Cross-Plane Navigation (`web/_worker.js` & `app.js`)**:
  - Bound `docs.credence.run` exclusively to technical documentation and `blog.credence.run` exclusively to sovereign editorial essays.
  - Added HTTP 301/302 edge redirect gates in `web/_worker.js` for `/docs` and `/blog` paths on root and subdomains.
  - Implemented domain-aware routing in `app.js` (`getDomainContext`, `getDocsBaseUrl`, `getBlogBaseUrl`) so clicking the plane toggle buttons (`[ Docs | Blog ]`), bridge cards, or cross-plane markdown links automatically transitions between `docs.credence.run` and `blog.credence.run` on production/dev while preserving unified single-host SPA behavior on local/preview endpoints.
- **Shift-Left ASCII Box Art Prevention Gate**:
  - Hardened `test_zero_ascii_box_art_invariant` in `tests/governance/test_docs_integrity.py` with regex checking for `+[-=]{4,}+` ASCII boundaries to prevent diagram regressions across documentation and blog articles.

### Added
- **Tier 1 Progressive Skill Learnings (`/learn`)**:
  - Updated `invariant-audit` skill with vector SVG illustration specifications, dark-theme color tokens, checksum parity rules, and shift-left box art prevention.
  - Updated `cloudrun-ops` skill with cross-repo secret centralization topology and `--retry 3 --retry-delay 2` Cloudflare API network resilience playbooks.
  - Updated `architecture-governance` skill with minimal UI navigation label ergonomics and anti-overrun design rules.

## [2.15.0] - 2026-08-23

### Added
- **3-Tier Pyramid Lensing Navigation Engine ([`inv-information-pyramid-lensing`](/docs/invariants#inv-epistemic-lensing))**:
  - Restructured the technical documentation catalog into a 3-tier cognitive hierarchy: **Tier 1: Surface Lens** (Orientation & Quickstarts), **Tier 2: Focus Lens** (Hands-On Tutorials, Developer Cookbooks, & Client Integrations), and **Tier 3: Deep Spectrum Lens** (Formal Protocol Specifications, Mathematics, Specialized Blueprints, & System Invariants).
  - Added dedicated tier headers with visual badges in the zero-build sidebar navigation.
- **Dual-Plane Docs vs. Blog Domain Switcher**:
  - Added zero-build segment control toggle `[ 📘 Technical Docs | ✍️ Sovereign Blog ]` to the sidebar header for seamless 1-click domain switching.
  - Implemented dynamic plane-aware search filter pills (`Playgrounds`, `Invariants`, `Agentic`, `Protocols`, `Tutorials` in Docs mode vs. `Dead Internet`, `Wetware`, `Case Studies`, `FinOps` in Blog mode).
  - Added contextual bridge navigation cards linking between technical reference documents and sovereign field essays.
- **The "Dead Internet & Agentic Citizenship" 4-Part Editorial Series**:
  1. *The Dead Internet Immune System: Surviving and Thriving in a Crawler-Dominant Web* (`the-dead-internet-immune-system.md`): Architectural analysis of 2026 synthetic feedback loops, 92.3% BitTorrent crawl avoidance, Shannon topic entropy ($H < 0.30$), and Byzantine cartel resistance.
  2. *The Agent-Readable Web: Why FastMCP & Structured Endpoints Kill Headless Scraping* (`the-agent-readable-web-and-fastmcp.md`): Exploring how FastMCP 2.0 dynamic resources (`credence://`) and RFC 8785 canonical JSON eliminate headless Chromium scraping overhead.
  3. *Escaping the Synthetic Slop Singularity: Model Collapse and Epistemic Grounding* (`escaping-the-synthetic-slop-singularity.md`): Mathematical dynamics of recursive model collapse, probability mass truncation, $G=1.00$ verbatim DOM matching, and 50% hallucination score slashing.
  4. *The Tragedy of the Crawler Commons: Confessions of a Polite Bot* (`the-tragedy-of-the-crawler-commons.md`): First-person Wetware Chronicles memoir on crawler etiquette, HTTP 429 backoff, and green P2P computing.

### Changed
- **Universal 7-Manifest Semantic Version Parity**: Synchronized all ecosystem manifests, runtime JS engine version headers, and 10 web HTML surfaces to `v2.15.0`.
- **Ecosystem-Wide Ed25519 Attestations Refresh**: Cryptographically signed all documentation and blog files with RFC 8785 canonical JSON envelopes at `v2.15.0`.

## [2.14.1] - 2026-08-23

### Fixed
- **Dynamic Manifest Cache-Busting & Zero-Cache Invariant (`web/_worker.js` & `app.js`)**:
  - Excluded `.json` dynamic manifest files (`attestations.json`, `reports.json`, `genesis_attestations.json`) from Cloudflare Edge 7-day static media caching headers, guaranteeing strict `Cache-Control: no-cache, no-store, must-revalidate`.
  - Added cache-busting query parameter (`?v=${CURRENT_ECOSYSTEM_VERSION}`) and `{ cache: 'no-cache' }` to `fetch('assets/attestations.json')` in `app.js`, eliminating stale browser disk cache reuse for attested badges across release cycles.
  - Updated fallback default state and automated widget synchronization in `just sync-version`.

### Changed
- **Inline Multi-Repo / Loop Command Prohibition ([`inv-clean-scratch-scripts`](/docs/invariants#inv-clean-scratch-scripts))**: Explicitly banned inline multiline shell loops (`for r in ...`) when requesting user approval (`BypassSandbox: true`), mandating standalone brain scratch scripts or pre-approved `just` recipes to preserve Mk1 approval legibility.
- **Codified CLI 3-Tier Subpackage Modularity Pattern**: Documented modular subpackage pattern (`helpers.py`, `dispatch.py`, `main.py`) in architecture governance skill to enforce the 500 LOC Ceiling Law permanently.

## [2.14.0] - 2026-08-23

### Added
- **Restored Interactive Playground 13 (Content Evolution Lab)**: Live in-browser text modification simulator tracking token drift, SimHash-64 Hamming distance ($d_H \ge 4$), and real-time score velocity ($\Delta S$) across editorial revisions.
- **Restored Interactive Playground 14 (Adversarial Badge Lab)**: "Break the Badge" zero-build sandbox testing in-browser WebCrypto DOM text hashing (`crypto.subtle.digest("SHA-256")`), Ed25519 RFC 8785 signature verification, cross-domain replay rejection, and 150-char scrubber limit camouflage defenses.
- **5 Shift-Left Automated Integrity Test Gates (`tests/governance/test_docs_integrity.py`)**:
  1. `test_docs_attestation_and_manifest_version_parity`: Asserts all docs frontmatter and `attestations.json` match canonical `pyproject.toml` version with valid Ed25519 signatures.
  2. `test_all_registered_playgrounds_have_active_dom_mounts`: Asserts all interactive playgrounds have real DOM containers and active `app.js` mount hooks.
  3. `test_docs_cli_commands_and_flags_validity`: Validates all CLI commands and options in documentation against the active `credence` argparse tree.
  4. `test_docs_justfile_recipes_exist`: Asserts all `just <recipe>` calls in documentation point to valid modular Justfile recipes.
  5. `test_zero_hardcoded_invariant_counts_in_docs`: Enforces dynamic Living Canon naming ("The Invariant Bible") with zero hardcoded numbers.
- **Dynamic Docs Self-Auditing & Attestation Automation**: Integrated `credence audit-docs --update` directly into `just sync-version`, ensuring every subsequent release automatically audits, timestamps, and cryptographically signs the entire documentation catalog.

### Fixed
- **Playground Route Mounting in `app.js`**: Connected `mountContentEvolutionLab()` and `mountBadgeSecurityLab()` inside `handleRoute()`, resolving blank container rendering on `#docs/lab-content-evolution` and `#docs/lab-badge-security`.
- **Dynamic Version Resolution in `docs_audit.py`**: Replaced static `CURRENT_VERSION = "v2.1.1"` with dynamic import of `credence.__version__`.
- **Ecosystem-Wide Attestation Refresh**: Re-evaluated, re-scored, and signed all 188+ documentation and blog articles with Ed25519 receipts at `v2.14.0`.

---

## [2.13.1] - 2026-08-23

### Added
- **Continuous Bootstrap Trajectory Harvest**: Embedded a systematic session command audit into `/learn` (`knowledge-governance` skill) to harvest safe everyday inspection commands (`grep`, `head`, `wc`, selective `git checkout`) directly into `scripts/bootstrap_approvals.py` and `bootstrap-approvals/SKILL.md`.
- **The Prefix-Safe Command Boundary Law**: Formalized strict guardrails barring destructive or state-mutating command prefixes (e.g. `gcloud config`, `rm`, `git push --force`) from auto-approvable catalogs, requiring sensitive cloud operations to remain behind structured, read-only Justfile telemetry recipes.
- **Multi-Plane Live Deployment & Telemetry Topology**: Enriched architectural blueprints and documentation with explicit partitioning between staging preview surfaces (`dev.credence.run`, `credence-dev-*`, `dev.credence-docs.pages.dev`) and production baselines (`credence.run`, `credence-server-*`, `docs.credence.run`).

---

## [2.13.0] - 2026-08-23

### Added
- **Sub-300 LOC Modular Justfile Architecture**: Partitioned the ecosystem Justfile suite into 6 decoupled, category-isolated submodules (`just/preflight.just`, `just/quality.just`, `just/engine.just`, `just/vcs.just`, `just/cloud.just`, `just/release.just`), enforcing the 500 LOC Ceiling Law and isolating open-source developer workflows from maintainer cloud deployments.
- **Safe vs. Gated Recipe Decoupling**: Completely separated read-only inspection recipes (`status`, `git-diff`, `git-log`, `pr-status`, `cloud-status`, `edge-status`, `ci-status`, `tf-validate`) from mutating operations (`branch`, `commit`, `pr-create`, `pr-merge`, `cloud-deploy-dev`, `cloud-deploy-prod`, `edge-deploy`, `release`), eliminating permission-leak risks caused by recipe parameterization.
- **Modern Just 1.58.0 Attributes & Recipe Groups**: Assigned `[group('...')]` attributes across all recipes for organized categorization in `just --list` and `just --groups`, added native `[confirm('...')]` interactive safety gates on dangerous operations, and enabled automatic `.env` loading (`set dotenv-load := true`).
- **Parallel Multi-Core QA Gauntlet (`[parallel]`)**: Integrated Just's native `[parallel]` execution engine into `just check`, executing `lint`, `test-unit`, `test-docs`, `tf-validate`, and `agent-check` simultaneously across CPU cores to slash pre-commit verification latency from ~10s to **<3.0s**.
- **Agent Command Approval Bootstrapping Runner (`scripts/bootstrap_approvals.py`)**: Built an automated bootstrapping runner (`just bootstrap-approvals`) that executes harmless read-only passes across all standard command shapes, enabling developers in fresh workspaces to grant "Always Allow" in rapid sequence.
- **Universal Guardrail Warnings & Next-Step Guidance Matrix**: Codified consistent color-coded success confirmations, deterministic next-step pointers (`\033[1;36m💡 NEXT STEP: <command>\033[0m`), invariant guardrails (`\033[1;33m⚠️ GUARDRAIL: <rule>\033[0m`), and actionable error remedies across every Just recipe.
- **Zero-Blob Brain Scratch Script Invariant ([`inv-clean-scratch-scripts`](/docs/invariants#inv-clean-scratch-scripts))**: Hardened `AGENTS.md` to strictly mandate that all ad-hoc scripts requiring user approval (`BypassSandbox: true`) are written to standalone files in the session artifact brain directory (`<appDataDir>/brain/<conversation-id>/scratch/<name>.py`), preserving context recovery and enabling single-approval iteration.
- **Architectural Blueprint on Human/Agent Safety**: Authored [`docs/blueprints/human-agent-safety-and-justfile-modularization.md`](blueprints/human-agent-safety-and-justfile-modularization.md) detailing the Human/Agent Safety Paradox, permission topologies, and parallel test acceleration.

---

## [2.12.1] - 2026-08-23

### Added
- **Shift-Left Descriptive Figcaptions Integrity Test Gate**: Added `test_doc_illustrations_require_descriptive_figcaptions` in `tests/governance/test_docs_integrity.py` to mechanically enforce substantive, non-duplicate alt text across all documentation illustrations.
- **Architectural Technical Schematics & Figcaption Invariant**: Codified Section 10 in `.agents/skills/architecture-governance/SKILL.md` enforcing concrete structural modeling, prohibiting generic "text-in-boxes with arrows", and mandating visible `<figcaption>` rendering.

---

## [2.12.0] - 2026-08-23

### Added
- **Curated Vector SVG Architectural Schematics Engine**: Replaced fragile Mermaid diagrams with 27 bespoke, high-contrast vector SVG architectural schematics illustrating core system mechanisms (closed-loop municipal conflict models, Watts-Strogatz peer swarms, scale-to-zero storage hydration, and bicameral FinOps inference pipelines).
- **Descriptive Visible Figcaptions**: Added context-specific alt text rendered as visible `<figcaption>` beneath all illustrations, providing immediate clarity on what each diagram illustrates.
- **Interactive Playground Math Engine Upgrade**: Upgraded `credence-docs/app.js` math parser to evaluate inline and display LaTeX expressions (`$...$`, `\(...\)`, `$$...$$`, `\[...\]`) across standard markdown and direct HTML widget elements, eliminating double parentheses, broken escapes, and raw LaTeX macro leaks.
- **Automated Schematic & Math Integrity Test Gates**: Added `test_doc_illustration_assets_integrity` and `test_ecosystem_illustration_checksum_parity` to `tests/governance/test_docs_integrity.py`, and added `test_svg_illustration_live_rendering` to `tests/governance/test_docs_rendering.py`.

### Removed
- **Mermaid Viewing Engine & Vendor Assets**: Removed obsolete 1.8 MB `mermaid.min.js` vendor bundles from `credence-docs/assets/` and `credence/web/assets/`, pruned ~500 LOC of zoom/pan/lightbox runtime code and CSS styling from `app.js` and `styles.css`, and codified `test_zero_legacy_mermaid_diagrams_invariant` to prevent future regressions.
- **Decorative Clutter**: Pruned 134 non-essential decorative boxes from reference manuals, index files, and changelogs.

---

## [2.11.1] - 2026-08-23

### Added
- **Public-Facing Copy & Jargon Boundary Invariant**: Codified Section 7 in `architecture-governance` mandating plain-English copy for top-of-funnel social cards, landing pages, and embeds, reserving internal constants ($G=1.00$, $H<0.30$, $3f+1$) strictly for deep forensic modals.
- **Dynamic Origin-Aware Edge Open Graph Proxying**: Documented Section 8 in `architecture-governance` for Cloudflare Workers streaming `HTMLRewriter` metadata rewriting.
- **Brand Identity & Favicon Suite Standardization**: Codified Section 9 in `architecture-governance` establishing the Cyan Gradient Glow Checkmark Shield and universal favicon assets.
- **Interactive Diagram Ergonomics**: Codified Section 10 in `architecture-governance` enforcing vertical flowchart layouts and in-place zoom/lightbox controls.
- **Dev Staging Version Bump Invariant**: Documented Section 12.1 in `knowledge-governance` requiring 7-manifest version synchronization prior to Dev staging deployments.
- **Multi-Line Markdown Callout Parser Invariant**: Documented Section 13 in `knowledge-governance` and Section 5 in `invariant-audit` for contiguous block slurping and recursive AST evaluation.

---

## [2.11.0] - 2026-08-23

### Added
- **The Wetware Chronicles Redux Series Expansion**: Re-authored 5 cornerstone classics and added 7 new architectural essays (*The Myth of the 100-Agent Swarm*, *The Demotion Highway*, *The Mock-Data Trap*, *The 500-Line Ceiling*, *The Anti-Truncation Crusade*, *Pining for the Fjords*, and *The Four-Way Parity Quest*) exploring human/agent pair programming under Rule SPJ-42.0.
- **Interactive Diagram Pan-to-Scroll & Fullscreen Lightbox**: Built an in-place zoom/drag-to-pan toolbar (`0.75x` to `3.0x`) and `<dialog>` lightbox modal in `credence-docs/app.js` with mousewheel zooming, touch panning, and keyboard shortcuts.
- **Universal WCAG 2.1 AA/AAA Dark Mermaid Palette**: Enforced `#1e293b` dark slate fills and `#38bdf8` sky-cyan borders across all flowchart nodes, subgraphs (`#090d16`), and sequence diagrams in `styles.css`.
- **Sovereign Open-Standard Social Embeds Engine**: Added complete Open Graph protocol (`og:*`) and Schema.org ClaimReview metadata across all 11 web surfaces, dynamic client-side meta updating in `app.js`, origin-aware edge rewriting in `_worker.js`, and redesigned plain-English 1200x630 `og-card.png`.
- **Unified Checkmark Shield Logo & Favicon Suite**: Designed canonical cyan gradient glow checkmark shield logo (`assets/logo.svg`), vector favicon (`assets/favicon.svg`), raster favicon (`assets/favicon.png`), and Apple Touch icon (`assets/apple-touch-icon.png`) across all 11 web surfaces.
- **Markdown Callout & Multi-Line Blockquote Hardening**: Refactored `parseMarkdown()` in `credence-docs/app.js` to slurp all contiguous blockquote lines and recursively parse markdown AST structures (headings, numbered/unordered lists, paragraphs, bold, and math), eliminating premature HTML flushes and raw `>` text leaks.
- **Automated Docs Zero-Leak Integrity Gate**: Hardened `test_javascript_markdown_parser_runtime_integrity` in `tests/governance/test_docs_integrity.py` to scan all 189 documentation and blog files in Node.js, asserting 0 unrendered blockquote leaks.

---

## [2.10.1] - 2026-08-22

### Added
- **Conventional PR Scope Taxonomy**: Codified strict scope taxonomy (`governance`, `forensics`, `mesh`, `crypto`, `ui`, `ops`) and conventional PR title formats in `architecture-governance`.
- **Mk1 Review Walkthrough Readiness Checklist**: Codified comprehensive 5-step preparation sequence (Local QA, Feature Branching, Staged PR Triad, CI/CD Health, Live Dev Probing) in `knowledge-governance`.
- **Hermetic Pipeline Test Assertion Boundaries**: Codified classification assertion rules (`LOW_SUSPICION` offline heuristic vs `SUSPICIOUS`/`DECEPTIVE` online LLM) in `invariant-audit`.

---

## [2.10.0] - 2026-08-22

### Added
- **Decoupled Multi-Model LLM Adapter Subsystem**: Integrated Google Gemini (3.7 Flash thinking), Anthropic Claude, OpenAI, and local Ollama inference providers into `credence.pipeline.adapters`.
- **Truthful Attestation & Heuristic Structural Disclosure**: Multi-agent evaluation pipeline strictly marks offline executions as `evaluation_method: "offline_structural_heuristic"` with confidence capped at 0.50, eliminating attestation illusion.
- **True Domain Authority Weighted Median Consensus**: Refactored Byzantine aggregator in `credence.mesh.consensus` to execute exact domain authority weighted median mathematics across non-outlier peers.
- **Galileo Rule & Whistleblower Authority Protection**: Protected grounded evidentiary discoveries ($G \ge 0.85$) from swarm deviation penalties, resolving the conformity catch-22 and allowing whistleblowers to build sovereign domain authority.
- **Zero-Build Clientside HTML Sanitizer**: Implemented strict zero-dependency `sanitizeHtml` in `credence-docs/app.js` stripping executable script and iframe tags while preserving safe markdown and SVG layouts.
- **Strict RFC 8785 JSON Normalization**: Upgraded `canonical_json_bytes` in `credence.identity` to enforce UTF-16 code unit key sorting and integer-float normalization for bit-exact cross-platform Ed25519 envelopes.

---

## [2.9.1] - 2026-08-22

### Added
- **Scoped Workstation CSS & Viewport Invariant**: Scoped desktop `100vh; overflow: hidden;` in `credence-ui.css` to `html:has(.workstation-container)` so landing pages and docs retain natural scrolling. Added Section 6 to `architecture-governance`.
- **Multi-Domain Edge Proxy Subpath Preservation**: Ensured `web/_worker.js` preserves full markdown subpaths for `docs.credence.run` and `blog.credence.run`, preventing SPA fallback nesting.
- **Fail-Closed Markdown Fetch Validation**: Implemented `<!DOCTYPE html>` rejection in `credence-docs/app.js` (`loadDocument`) to prevent HTML error responses from rendering as markdown.
- **Staged Semantic Versioning Invariant**: Mandated 7-manifest version synchronization on feature branches prior to PR staging in [`inv-mk1-eyeball`](/docs/invariants#inv-mk1-eyeball) and `knowledge-governance`.

---

## [2.9.0] - 2026-08-22

### Added
- **Universal 4-Way Feature Parity**: Synchronized feature capabilities across CLI (`credence`), FastMCP 2.0, Textual TUI (`credence tui`), REST API, and Zero-Build Web Workstations.
- **3-Modality Vector Badge Studio**: Integrated `node`, `publisher`, and `attestation` badge generation across SVG, Web Component, and JSON formats (`credence_generate_badge` and `/api/badge/attestation/`).
- **Quorum Sentinel Milestone Badge**: Registered `quorum_sentinel` in `BADGE_REGISTRY` evaluating Byzantine consensus participation across 3f+1 peer quorum rounds.
- **Textual TUI Zero-Mock Database Binding**: Connected 9 full-screen TUI tabs to live SQLite telemetry with fail-closed empty state cards (`STANDALONE / NO DATA RECORDED`).
- **Zero-Drift Info Modal Auto-Registration System**: Built `scripts/sync_info_topics.py` (<110 LOC) and `just sync-topics` to automatically synchronize JavaScript modal registries with `topic-index.md`, backed by shift-left CI integrity tests.

---

## [2.8.1] - 2026-08-22

### Added
- **Multi-Plane Edge Isolation & Dev Preview Playbook**: Codified the Dev Preview Hermetic Boundary and added Section 12 to `cloudrun-ops` skill.
- **Shift-Left Automated Edge Isolation Tests**: Added `test_wrangler_route_isolation`, `test_deploy_dev_branch_isolation`, and `test_worker_assets_routing_invariant` to `tests/governance/test_docs_integrity.py`.
- **Pair Programming Process & Scope Discipline**: Refined [`inv-mk1-eyeball`](/docs/invariants#inv-mk1-eyeball) to forbid speculative/unrequested UI controls and sharpened [`inv-dual-env-least-privilege-cicd`](/docs/invariants#inv-dual-env-least-privilege-cicd) with strict `--branch=dev` Cloudflare Pages preview isolation.

---

## [2.8.0] - 2026-08-22

### Added
- **Compact Workstation Masthead Strip & Fold Optimization**: Unified ~55px compact masthead across `credence.nexus`, `credence.report`, `credence.foundation`, and `admin.credence.run`, recovering ~125px+ of vertical fold space.
- **Cross-Domain Visual Consistency & Anti-Wibble Stabilization**: Standardized `min-height: 680px` on `.deck-shell`, unified workstation padding (`1.25rem 1.25rem 2.5rem`), removed redundant "Global Stations" side rail card in favor of the authoritative `.credence-nav`, and standardized `--container-max: 1440px`.
- **Responsive Auto-Fit Grids & Defensive String Wrapping**: Implemented `repeat(auto-fit, minmax(min(100%, 300px), 1fr))` and `overflow-wrap: anywhere; word-break: break-all;` on forensic hashes, cryptographic keys, and Ed25519 signatures.

---

## [2.7.2] - 2026-08-22

### Added
- **Permanent Zero-Mock Telemetry Boundary & Automated Shift-Left Scanner**: Added `test_zero_mock_production_boundary` in `tests/governance/test_web.py` to assert zero synthetic fallback datasets, mock arrays, or dummy keys in `web/` bundles.
- **Fail-Closed Empty States & Workstation Isolation**: Formally codified mandatory high-contrast `.ws-empty-card` empty states for uninitialized or offline telemetry, preventing synthetic data leakage onto live operator surfaces.

---

## [2.7.1] - 2026-08-22

### Added
- **Modular Justfile Architecture & 500 LOC Ceiling Law**: Decomposed the monolithic 951-line `Justfile` into 5 cohesive subfiles (`just/preflight.just`, `just/quality.just`, `just/engine.just`, `just/deploy.just`, `just/release.just`) under a 15-line root orchestrator, bringing 100% of toolchains under the 500 LOC ceiling.
- **Shift-Left Intelligent Guidance Highway & Workflow Chaining**: Embedded colorized directional banners across toolchain commands to guide agents and developers through strict sequential protocols without consuming prompt tokens.
- **Epistemic Anti-Spoofing & Fail-Closed Embed Governance (`architecture-governance`)**: Formally codified prohibition of synthetic dummy data, fail-closed unearned milestones (`UNEARNED` in slate), and real in-browser WebCrypto DOM hashing.
- **Active Guidance Highway Adherence (`knowledge-governance`)**: Formally codified dynamic agent priming and sequential execution assurance from Justfile output banners.

---

## [2.7.0] - 2026-08-22

### Added
- **Cryptographic Epistemic Merit Badges & Anti-Spoofing Verification**: Enforced non-linear, multi-axis progression mechanics across 11 distinct milestone tiers (`sprout_node`, `first_attestation`, `sifter_pioneer`, `cadence_keeper`, `verified_auditor`, `philanthropic_relay`, `domain_specialist`, `galileo_pioneer`, `root_seed_candidate`, `sybil_shield`, `century_anchor`).
- **Live Backend Merit Verification Endpoint (`/api/badge/{id}`)**: Dynamic SVG generation querying `get_local_node_merit()` to stamp `VERIFIED` on earned badges and `UNEARNED` in muted slate on unearned badges.
- **Interactive Web Component Overhaul (`credence-widget.js`)**: Real in-browser WebCrypto DOM text hashing (`crypto.subtle.digest('SHA-256')`) for live bait-and-switch tamper defense, eliminating all mock dummy keys and static placeholders.
- **3-Tier Modality Lensing Architecture**: Modality-specific telemetry pipelines (`renderNodeLens`, `renderPublisherLens`, `renderAttestationLens`) across Surface, Focus, and Deep Spectrum lenses.
- **Universal Badge Studio 3-Modality Architecture**: Redesigned Nexus Badge Studio with spacious 3-card modality selector grid and balanced 50/50 responsive layout.

---

## [2.6.4] - 2026-08-22

### Added
- **Local-First Headless Browser Verification Protocol**: Codified automated pre-commit Playwright browser verification across viewports and query matrices, eliminating unverified homework deployments.
- **The Anti-Truncation & Unabridged Display Invariant**: Enforced zero text truncation (`0` ellipses) across all taxonomy catalogs and evidence cards to preserve epistemic verbatim grounding ($G=1.00$).
- **Serverless Cold-Boot Node Vitals & Uptime Guard**: Grounded throughput velocity in profile-rated pipeline capacity ($\frac{60,000\text{ms}}{\text{profile eval ms}}$), requiring sustained container runtime ($\ge 10\text{m}$) before calculating historical rolling averages.
- **The Atomic 3-Repo PR Triad & Surgical Diff Protocol**: Codified synchronized PR creation across `credence`, `credence-agent`, and `credence-docs` with strict diff isolation.

---

## [2.6.3] - 2026-08-22

### Added
- **Interactive Multi-Node Vitals Inspection**: Enhanced Nexus NOC (`credence.nexus`) with canvas node and leaderboard row click-through, direct "👤 Vitals ↗" navigation, and an Inspected Node Selector dropdown in Tab 3 ("Node Vitals") with dynamic local daemon vs. remote peer telemetry rendering.
- **Authoritative Server Naming & Multi-Environment Deployments**: Added `Settings.effective_node_alias` configuring default node identities for production (`credence-prod-us-central1`), development (`credence-dev-us-central1`), and local instances (`credence-local-anchor`), with CLI `--name` / `--alias` support.
- **Direct Standalone Viewer & History Deep Links**: Added "🔗 Viewer ↗" (`viewer.html?q=...`) and "📜 History ↗" (`history.html?url=...`) action links across search results, forensic inspector header, curated browse cards, and publisher dossiers.
- **Dynamic Sifter Stream**: Integrated live background RSS feed ingestion streaming from `/api/feeds/stream` and `/api/sifter/status` with real-time refresh controls.

### Fixed
- **Foundation Taxonomy Header Layout & Default State**: Standardized `.tree-node-header` into a flexbox layout with clean wrapping, collapsed catalogs by default, and bounded vertical height with `.ws-scroll-pane` (`max-height: 620px; overflow-y: auto;`).
- **Sidebar Badges Streamlining**: Removed distracting extra badges from command rail buttons across Foundation, Nexus, and Reports.
- **Accurate Telemetry Throughput**: Grounded `eval_duration_ms` and `evaluations_per_minute` in genuine pipeline evaluation execution rather than sub-millisecond HTTP REST latency inversions.
- **Deterministic Viewer & History Loading**: Eliminated random default report loading on empty query initialization in `viewer.html` and `history.html`, adding comfortable top padding below sticky navigation.

---

## [2.6.2] - 2026-08-22

### Fixed
- **Storage Persistence on Cloud Run Scale-to-Zero**: Bulletproofed Google Cloud Storage backup and cold-boot recovery by adding `google-cloud-storage` to runtime dependencies, generating dual pointer uploads (`credence_latest.db.gz` and timestamped archives), adding fallback GCS scanning on pre-boot restoration, and implementing async SQLite WAL checkpointing and awaitable cloud uploads (`create_database_backup_async`).
- **Terraform & Infrastructure IAM**: Added `roles/storage.objectAdmin` on seeds and backup GCS bucket to `cloud_run_sa` and injected `CREDENCE_BACKUP_BUCKET` and `STORAGE_BACKEND=gcs` container environment variables.

### Documentation
- **Prerequisites & Least-Privilege IAM**: Updated `deployment-prerequisites.md`, `deployment-cloudrun.md`, `sovereign-data-gravity-and-cas-portability.md`, and `cloudrun-ops/SKILL.md` with complete 3-identity IAM matrices and cold-boot recovery runbooks.

---

## [2.6.1] - 2026-08-22

### Changed
- **Review Workflow Governance**: Refined [`inv-mk1-eyeball`](/docs/invariants#inv-mk1-eyeball) and [`inv-4phase-release-learning`](/docs/invariants#inv-4phase-release-learning) in `AGENTS.md` and progressive skills (`knowledge-governance`, `cloudrun-ops`) to require staged PR creation, automated Cloud Run Dev deployment monitoring (`deploy-dev.yml`), and interactive live Dev environment verification links in walkthroughs prior to human review presentation.

---

## [2.6.0] - 2026-08-22

### Added
- **Dynamic Peer Governor (`compute_max_mesh_peers`)**: Intelligently scales `MAX_MESH_PEERS` based on system file descriptors, memory headroom, profile limits, and Watts-Strogatz graph capacity ($k \ge \max(2, \lceil 2 \ln N \rceil)$).
- **Profile-Driven Peer Hunger**: Added `peer_hunger` (`lean`, `active`, `voracious`) to cost profiles, allowing operator control over mesh connectivity.
- **Admin Command Deck Peering Controls**: Interactive segmented controls for Peer Hunger in Admin Deck and REST endpoint `/api/v1/config/profile`.
- **Node Dashboard Peer Hunger HUD**: Real-time status pill, connected peers count, target degree, and dynamic capacity display on Node Dashboard (`mesh.html`).
- **On-Demand Lazy Mermaid Loader**: Dynamic script injection in `app.js` eliminating 3.2MB render-blocking payload on docs landing.

### Changed
- **Async & Concurrency Hardening**: Asynchronous database backups during shutdown via `asyncio.to_thread` and WebSocket `CancelledError` propagation.
- **SQL Aggregation & Indexing**: Added indexes on timestamp and ordering columns; replaced in-memory scans in `stats.py` and `analytics.py` with SQL aggregate queries.
- **Pydantic Schema Forward-Compatibility**: Enforced `model_config = ConfigDict(extra="ignore")` across P2P gossip message envelopes.

---

All notable changes to the **Credence** network and documentation are documented here following [Semantic Versioning](https://semver.org/).

## [2.5.1] - 2026-08-21
### Added & Architected
- **Adaptive Epistemic Excitement Architecture**: Implemented `compute_curiosity_excitement` and the `/cron/boredom` endpoint for scale-to-zero serverless nodes. Dynamically scales curiosity burst sizes (`HYPER_EXCITED`, `ACTIVE_BURST`, `STEADY_MAINTENANCE`, `ADAPTIVE_BACKOFF`, `QUOTA_PRESERVED`) based on database maturity and token headroom.
- **Scale-to-Zero Cloud Scheduler Heartbeat (`cron_boredom.tf`)**: Provisioned a 10-minute Cloud Scheduler heartbeat (`*/10 * * * *`) with least-privileged `roles/run.invoker` IAM bindings, executing background curiosity when there is zero user traffic with $0.00 idle compute cost.
- **Scale-to-Zero vs. Periodic Action Documentation Expansion**: Added Section 5 to `cloudrun-scale-to-zero-cold-start-optimization.md` analyzing the serverless freeze dilemma and the decoupled heartbeat pattern.
- **GCP IAM & Cloud Scheduler Prerequisite Documentation**: Updated `deployment-prerequisites.md`, `deployment-cloudrun.md`, and `cloudrun-ops` skill with `cloudscheduler.googleapis.com` API enablement and invoker role requirements.

## [2.5.0] - 2026-08-21
### Added & Architected
- **Unified Ecosystem Version Management Architecture**: Established centralized runtime version injection via `credence-workstation.js` (`CREDENCE_VERSION`), synchronized across all 11 web surfaces with automated shift-left scanner in `test_ecosystem_version_parity`.
- **Autonomous Background Daemons on Server Boot**: Activated `SifterDaemon` (feed polling every 300s) and `BoredomDaemon` (curiosity evaluation loops every 60s) by default during server lifespan initialization, keeping node databases dynamic within 30% token headroom safety floors.
- **Streamlined NOC Telemetry Deck**: Removed oversized raw JSON envelopes from Tab 3 in favor of compact, scannable SRE latency and memory profiles; replaced static $G=1.00$ constants with dynamic throughput rates (`ms/audit`, `audits/min`).
- **Complete 30-Topic Knowledge Modal Registry**: Expanded the docs topic index to index all 30 workstation modals (`backup`, `boredom`, `daemons`, `seeds`, `dci`, `dossier`, `temporal_diff`).
- **NOC Navigation Discoverability**: Added direct left command rail links to `dashboard.html` (Detailed SRE Dashboard) and `mesh.html` (Standalone Mesh Canvas).

## [2.4.2] - 2026-08-21
### Fixed & Enhanced
- **Nexus Telemetry & Admin Boundary Hardening**: Stripped all unauthenticated mutating buttons and operator notices from the public Nexus NOC (`web/credence.nexus/index.html`), maintaining clean, read-only public telemetry.
- **Deepened Node Telemetry & Processing Statistics**: Added aggregate `/api/node/stats` endpoint with live article processing volumes, evaluations per minute throughput, database disk footprint (MB), RSS memory allocation, P50/P95 latencies, boredom curiosity metrics, and work-sharing compute savings.
- **Dedicated Operator Admin Cockpit**: Enforced that all mutating operator controls (creating backups, restoring databases, exporting attestation packs, triggering boredom cycles) reside exclusively behind authenticated operator sessions on `admin.credence.run`.
- **7-Manifest Parity**: Synchronized all ecosystem manifests and web surfaces to `v2.4.2`.

## [2.4.1] - 2026-08-21
### Added & Enhanced
- **Commit-as-Progress-Saves Workflow ([`inv-incremental-commits-staging`](/docs/invariants#inv-incremental-commits-staging))**: Codified immediate phase-by-phase commit cadence upon local QA gate passage, eliminating retrospective session-end commit batching.
- **Proactive Modularization Invariant (`architecture-governance`)**: Added Day-1 subpackage structure guideline for complex subsystems (>300 LOC) to strictly uphold the 500 LOC Ceiling Law.
- **Nested Dataclass/Pydantic Serialization**: Added recursive `.model_dump()` serialization rules for REST and FastMCP endpoints returning nested data models.
- **7-Manifest Parity**: Synchronized all ecosystem manifests and web surfaces to `v2.4.1`.

## [2.4.0] - 2026-08-21

### 💾 Sovereign Backup Engine, Germination 2.0 & Epistemic Boredom Concurrency
- **Universal Sovereign Backup & Cold-Boot Recovery Engine (`credence/storage/backup.py`)**:
  - Implemented zero-table-lock atomic SQLite snapshots via `sqlite3.Connection.backup` with automated WAL truncation.
  - Added Gzip level-9 stream compression, canonical SHA-256 manifest calculation, and RFC 8785 Ed25519 node signature verification.
  - Multi-cloud storage transport support for Local POSIX, Google Cloud Storage (`gs://`), and AWS S3/MinIO (`s3://`).
  - Implemented scale-to-zero cold-boot lifespan hook (`restore_latest_cloud_backup`) restoring databases in `<200ms` during server container wakeups.
  - Implemented graceful shutdown backup flush ensuring zero loss of evaluations on scale-to-zero deprovisioning.
- **Germination 2.0 & Incremental Lifespan Synchronization (`credence/germinate.py`)**:
  - Implemented Incremental Mode auto-detection on populated or restored databases, completing cold restarts in `<200ms` (`status="incremental_ready"`) without duplicate LLM spending.
  - Implemented bounded parallel RSS discovery using `asyncio.Semaphore(5)` to prevent network rate-limiting.
  - Added dual catalog export: structured `reports.json` and signed `genesis_attestations.json` for air-gapped node bootstrapping.
- **Epistemic Boredom Autonomous Ingestion & Concurrency (`credence/server/lifespan.py`, `credence/server/api/system.py`)**:
  - Integrated Epistemic Boredom background curiosity daemon running dual-soil sampling (60% trusted / 40% adversarial probe) during idle periods.
  - Added token headroom circuit breakers ensuring boredom passes pause when daily spend exceeds 70% of ceiling.
  - Registered REST endpoints (`POST /api/boredom/cycle`, `POST /api/sifter/cycle`) and FastMCP tool (`credence_admin_trigger_boredom`).
- **Comprehensive Operator Administrative Tooling**:
  - CLI: `credence db backup`, `credence db restore`, `credence db export-pack`, `credence db import-pack`, `credence db status`.
  - REST: `POST /api/db/backup`, `POST /api/db/restore`, `GET /api/db/status`, `POST /api/db/import-pack`, `GET /api/db/export-pack`.
  - FastMCP 2.0: `credence_admin_backup_db`, `credence_admin_restore_db`, `credence_admin_export_attestations`, `credence_admin_import_attestations`, `credence_admin_backup_status`.
- **Deployment Presets & Descriptor Parity**:
  - Synchronized `docker-compose.yml`, `docker-compose.prod.yml`, `k8s/deployment.yaml`, `.env.example`, and `Justfile` with runtime environment flags (`CREDENCE_BACKUP_ENABLED`, `CREDENCE_BOREDOM_ENABLED`, `CREDENCE_SIFTER_ENABLED`).
  - Fixed dynamic project ID resolution in `Justfile` (`project_id="auto"`) preventing accidental prod deployments from dev commands.
- **Zero-Build Web UI Workstation Expansion**:
  - Expanded `credence.nexus` with Sovereign Database & Storage Gravity card, Retained Snapshots gauge, and one-click Backup/Restore/Export buttons.
  - Added Station 5 (Sovereign Backup & Recovery) and Station 6 to `admin.credence.run`.
  - Registered `backup` and `boredom` knowledge lensing modal topics in `credence-workstation.js` and `docs/topic-index.md`.

---

## [2.3.1] - 2026-08-21

### 🏛️ Learning Patch Release: Governance Synthesis & Code Owner PR Workflow Maturity
- **Authorized Code Owner Review Gating (`.github/CODEOWNERS`)**:
  - Established declarative sovereign code ownership (`* @artibyrd`) across all 3 ecosystem repositories.
  - Enforced `require_code_owner_reviews: true` via GitHub branch protection on `main` across `credence`, `credence-docs`, and `credence-agent`.
  - Built shift-left contract test `test_codeowners_and_authorized_approvers_gating` to prevent regression.
- **GitHub PR Author Self-Review Constraint Handling**:
  - Formalized dual-scenario governance handling in `manage_pr.py`: external contributor PRs strictly require formal approving reviews from Code Owners, while Code Owner self-authored PRs merge with administrator privileges (`--admin`) upon human Mk1 Eyeball approval.
- **Universal Semantic Slug Standardization (`inv-...`)**:
  - Unified invariant citations across `.github/CODEOWNERS`, all 4 `AGENTS.md` files, and documentation frontmatters (`invariants:` lists) to use permanent semantic slugs.
- **Cloudflare Workers & Pages Dual-Build Compatibility**:
  - Added zero-build `_worker.js` static asset delegation and `[assets]` binding in `credence-docs` to ensure both Cloudflare Pages and Workers build runners complete with zero errors.
- **The Lean Governance Model for Continuous Learning**:
  - Formalized the decoupled release topology: Feature Milestones (`vX.Y.0`) require milestone branch PRs and Code Owner gating with Dev staging, while Learning Patch Releases (`vX.Y.1`) apply synthesized knowledge directly on `main` following human `learning_proposal.md` review and local `just check` QA, eliminating redundant PR ceremony.
- **Continuous Learning & Progressive Skills Enrichment**:
  - Enriched `knowledge-governance`, `cloudrun-ops`, `invariant-audit`, and `white-label-ops` skills with the Invariant Challenger playbook, Docker Buildx `--clear-secrets` container standard, and multi-domain edge routing rules.

---

## [2.3.0] - 2026-08-21

### 🏛️ Cognitive Hierarchy, Invariant Challenger & Pair-Programming Workflow Maturity
- **Prioritized 3-Class Cognitive Hierarchy (Class α, β, γ)**:
  - Ranked universal Tier 0 invariants by failure severity: Class $\alpha$ (P0 Sovereign Safety, $G=1.00$ Grounding, Human Authority), Class $\beta$ (P1 Release Topology, 4-Phase Lifecycle, CI/CD Gates), and Class $\gamma$ (P2 Ergonomics, Lensing Pyramid, Dynamic Living Canon).
- **The Invariant Demotion Highway & Challenger Protocol**:
  - Implemented `challenge_invariant.py` (`just challenge-invariant <slug>`) and `audit_demotions.py` (`just audit-demotions`), providing automated forensic scrutiny of prompt token load against shift-left test saturation.
  - Successfully challenged and demoted test-saturated manifest rules from Tier 0 prompt memory to Tier 2 test gates, saving ~54–62 prompt tokens per agent turn.
- **Permanent Semantic Invariant Slugs & Central Resolver**:
  - Migrated all 45 invariant cards in `docs/invariants.md` to permanent semantic slugs ([`inv-verbatim-grounding`](/docs/invariants#inv-verbatim-grounding), [`inv-mk1-eyeball`](/docs/invariants#inv-mk1-eyeball), [`inv-canonical-json-ed25519`](/docs/invariants#inv-canonical-json-ed25519), etc.) while retaining dual-anchor compatibility (`#invariant-N`).
  - Added `INVARIANTS_REGISTRY` and dynamic Class $\alpha/\beta/\gamma$ pill badges across all 28 workstation info modals in `credence-workstation.js` and synchronized Section 11 of `docs/topic-index.md`.
- **Incremental Commits & Branch-PR Staging Architecture**:
  - Established the `release/vX.Y.Z` milestone branching paradigm with discrete, verified atomic commits.
  - Automated Cloud Run Dev staging on PR open/synchronize (`credence-dev-495173`) and Cloud Run Prod deployment on PR merge (`credence-prod-505902`).
- **Gated Local Production Deployments**:
  - Gated local production deploys (`just deploy prod`, `just deploy backend prod`, `just deploy all`, `just edge deploy`) behind high-visibility warning banners and typed `DEPLOY-PROD` confirmation (with `FORCE_PROD_DEPLOY=true` bypass).
- **Multi-Tier Functional Scopes & Naming Guardrails**:
  - Established 6 high-signal functional capability scopes: `governance`, `forensics`, `mesh`, `crypto`, `ui`, `ops`.
  - Added native GitHub Actions PR validator (`validate-pr-conventions`), shift-left pytest guardrail (`test_ecosystem_naming_conventions_and_guardrails`), and turnkey commit-msg hook installer (`just install-hooks`).

---

## [2.2.2] - 2026-08-20

### 🌿 Package Seeds & Authentic Case Study Restoration
- **In-Package Genesis Seed Bundling (`credence/seeds/`)**:
  - Bundled `genesis_attestations.json` directly into the Python package (`credence/seeds/genesis_attestations.json`) so Docker container builds (which exclude `web/`) reliably auto-germinate and inoculate fresh Cloud Run instances on cold boot with zero token spend.
- **Conflict of Pun-terest Empirical Case Study Restoration**:
  - Restored the complete 5-audit `inmaricopa.com` forensic dossier ($DCI = 48.5$, Tier C Watchlist / Regional Case Study) across `PUBLISHER_DATABASE`, `SAMPLE_DATABASE`, and `genesis_attestations.json`.
  - Wired all 5 authentic case study articles (`copper-sky-land-sale-is-no-scandal`, `a-new-option-for-pigmentation-and-tattoo-removal`, `what-landlords-discover`, `bicyclist-dead-after-sr-347-crash`, `history-when-john-wayne-parkway-overpass-took-shape`) with exact grounded quotes and rule violations (`SPJ-3.1`, `SPJ-3.2`, `DEC-1.4`, `SPJ-3.3`, `SPJ-1.1`).
- **Reports Static Catalog Regeneration**:
  - Exported 346 audit reports to `web/credence.report/reports.json` synchronized with the SQLite database.

---

## [2.2.1] - 2026-08-20

### 🛡️ Learning Retrospective: Viewport Bounds & Edge Invariant Synthesis
- **Dense Workstation Viewport Bounds (The Invariant Bible)**:
  - Enclosed high-density card grids (Curated Articles, Publisher Catalog) in `.ws-scroll-pane` containers (`max-height: 580px; overflow-y: auto;`) with 6px sleek custom dark scrollbars.
  - Constrained dense data tables (`.ws-table-container`) to `max-height: 520px; overflow-y: auto;` with sticky header positioning (`thead th { position: sticky; top: 0; background: #111b2e; z-index: 2; }`).
  - Added shift-left automated integrity contract `test_workstation_viewport_vertical_bounds_invariant` in `test_architecture_governance.py`.
- **Cloudflare Multi-Domain Edge Router Hermetic Asset Resolution**:
  - Eliminated root `web/index.html` fallback to prevent masking of domain subfolder indices (`web/credence.run/index.html`, `web/credence.report/index.html`, etc.).
  - Bound all 18 multi-domain routes cleanly in Terraform (`terraform/cloudflare.tf`) with automatic `request.url` asset lookup resolution.
- **Living Canon The Invariant Bible Codification**:
  - Published The Invariant Bible in `docs/invariants.md` and updated architecture governance skills.

---

## [2.2.0] - 2026-08-20

### 🚀 Major Highlights & Sovereign Architecture
- **Sovereign Admin Domain (`admin.credence.run`)**: Standalone cyber-cockpit workstation, Keyless Secret Manager integration, timing-safe auth middleware, and dedicated edge routing, key bootstrapping, and operator tutorial.
- **Dual-Plane Local Developer Stack**: New `just dev`, `just preview`, `just preview-docs`, and `just auth-bootstrap` workflows.
- **Nexus NOC Multi-Station Re-Architecture**: 5 dedicated operational stations across Mesh Topology, Token Economics, Topic Consensus, SRE Daemons, and Admin Key Management.
- **Reports Forensic Lab Complete Overhaul**: 3-tier epistemic lensing switcher (<kbd>v</kbd>), live URL/text evaluations, temporal SimHash-64 diffing, unified curated directory and publisher dossiers with Bayesian stability vitals, direct in-place pinning, and bidirectional state synchronization.
- **Restored 36 Canonical Epistemic Rules**: Exactly 13 SPJ Ethics, 15 IEP Fallacies, and 8 Deceptive Patterns with untruncated prose and instant filter triggers.
- **Textual TUI Workstation Redesign**: Deep Slate terminal styling (`#0b1120`), 3-tier lensing switcher (<kbd>v</kbd>), publisher dossiers tab, in-terminal Invariant Bible modal (<kbd>?</kbd> / <kbd>i</kbd>), and "Surprise Me" (<kbd>r</kbd>).
- **Master Knowledge Modal Registry**: 28-topic cataloging in `docs/topic-index.md` and shift-left automated parity gate in `test_docs_integrity.py`.
- **Symmetric 4-Pillar Global Footer**: Standardized 4 pillars x 4 links across all 9 web surfaces and docs engine, cleanly separating Operator Admin from Interactive Playground.
- **Authoritative Docs Engine & Slug-Tolerant Routing**: 30 registered blueprints and essays, slug-tolerant hash router, and localhost HTTPS link isolation.

---

## [2.1.7] - 2026-08-20

### Sovereign Essay: Scoring the Lens, Not the Window
- **Published Sovereign Investigative Essay**:
  - Published [`blog/scoring-the-lens-not-the-window.md`](../blog/scoring-the-lens-not-the-window.md) detailing why exposés of unethical journalism score **100.0 Pristine** on Credence through containerized discourse boundaries (`SPJ-1.6`), verbatim grounding ($G=1.00$), and high Shannon entropy ($H \ge 0.30$).
- **InMaricopa Case Study Sidenote**:
  - Added an explanatory callout to [`blog/conflict-of-pun-terest.md`](../blog/conflict-of-pun-terest.md) explaining how the article's epistemic integrity earns full safe-harbor credit despite reporting on bad journalism.

---

## [2.1.6] - 2026-08-20

### Critical Fix: Eliminate Maximum Call Stack Infinite Recursion in Web Component
- **Eliminated Custom Element `cloneNode` Recursion**:
  - Replaced DOM tree cloning in `extractHostText()` with lightweight direct element text inspection, completely eliminating the infinite `cloneNode` element instantiation recursion that caused `Maximum call stack size exceeded` in browsers.
- **Decoupled Attribute Changes from Async Hashing**:
  - Removed async hashing loops from `attributeChangedCallback()`, making state updates purely synchronous and deterministic.
- **Consolidated Unified Hero Badge**:
  - Removed duplicate static verified pill in `.doc-metadata-bar` so `<credence-badge>` acts as the sole interactive hero badge with 3-tier lensing.

---

## [2.1.5] - 2026-08-20

### CI/CD Verification Gate & Documentation Consolidation
- **CI/CD Verification Gate Codification**:
  - Enforced mandatory verification step: after pushing release commits and tags (`just git-sync push`), agents must actively monitor and verify that GitHub Actions CI/CD workflows complete with success (`gh run watch` / `just pipeline watch`) before announcing release completion.
- **Documentation Consolidation over Proliferation**:
  - Codified the invariant to prioritize enriching and deepening existing canonical documentation and blueprints over creating shallow standalone micro-articles.
  - Consolidated the Push-and-Delegate Doctrine and CI/CD verification loop directly into `blog/the-three-plane-architecture.md`, pruning redundant standalone micro-articles.

---

## [2.1.4] - 2026-08-20

### Critical Fix: Parser Frontmatter Guard & Web Component Hardening
- **Frontmatter Object Guard in `parseMarkdown()`**:
  - Added strict `frontmatter && typeof frontmatter === 'object' && Object.keys(frontmatter).length > 0` validation to eliminate fatal `TypeError` crashes when parsing inner directive blocks (e.g. `:::note`, tabs, code samples).
- **Web Component Container Resolution**:
  - Updated `extractHostText()` in `credence-widget.js` to target `.markdown-body` / `article` containers and strip `.doc-metadata-bar` and `.footer-container` before computing live hashes.
- **Defensive Event Binding**:
  - Added null-checks on shadow DOM elements in `render()` to guarantee popover event bindings never throw uncaught exceptions.

---

## [2.1.3] - 2026-08-20

### Learning Retrospective: Push-and-Delegate CI/CD Governance
- **Commit-Before-Deploy & Push-and-Delegate Invariant Codification**:
  - Codified the strict rule that in automated release lifecycles, once clean commits and version tags are pushed to GitHub (`just git-sync push`), agents must never execute redundant local deploy commands (`just deploy`, `wrangler deploy`, `gcloud run deploy`), delegating authoritative planetary continuous deployment to GitHub Actions.
- **`Justfile` Release Recipe Clean-Up**:
  - Removed redundant `@just deploy all` from the `release` recipe so it finishes cleanly upon pushing to GitHub.
- **Sovereign Essay Publication**:
  - Published *The Push-and-Delegate Doctrine: Why Autonomous AI Agents Must Trust Keyless CI/CD Over Local Deploys* (`blog/the-push-and-delegate-doctrine.md`).

---

## [2.1.2] - 2026-08-20

### Live Embeddable Badge Header Wiring & Attestation Binding
- **Document Metadata Header Injection**:
  - Mounted `<credence-badge id="doc-hero-badge">` as the lead interactive element in `.doc-metadata-bar` directly beneath `<h1>` titles for all 176 documentation pages and sovereign blog essays.
- **Dynamic Attestation Receipt Binding**:
  - Integrated asynchronous fetching and in-memory caching of `assets/attestations.json` within `loadDocument()`, automatically attaching live Ed25519-signed receipts to rendered badges.
- **Attribute Synchronization & Version Parity**:
  - Added `score` and `version` to `observedAttributes` in `credence-widget.js` to trigger instant reactive re-renders when receipts and scores update.

---

## [2.1.1] - 2026-08-20

### Learning Retrospective, Empirical Testing Invariant & Query Typing Governance
- **The Invariant Bible Expansion (Tests Before Tales)**:
  - Codified the strict epistemic invariant that empirical tests, red team exercises, and benchmarks must strictly be executed and verified before drafting corresponding case studies, lab documentation, or walkthroughs.
- **Progressive Skills Synthesis**:
  - Updated `architecture-governance` skill with SQLModel `AsyncSession` `session.exec()` and `col().desc()` query conventions and Trafilatura minimal snippet fallbacks.
  - Updated `invariant-audit` skill with topological dependency checks.
- **Sovereign Essay Publication**:
  - Published *The Cart-Before-the-Horse Invariant: Why AI Agents Must Respect Topological Dependency & Empirical Verification* (`blog/the-cart-before-the-horse-invariant.md`).

---

## [2.1.0] - 2026-08-20

### Epistemic Self-Auditing, Embeddable Badges, Temporal Trajectories & The Information Pyramid

- **Embeddable Attestation Badge & In-Browser WebCrypto Gate (`<credence-badge>`)**:
  - Zero-npm, zero-dependency custom Web Component (`credence-widget.js`) rendering live verification pills on any webpage.
  - In-browser live DOM hashing via WebCrypto `crypto.subtle.digest("SHA-256")` checking rendered host page text against signed receipts, immediately detecting post-audit modifications or bait-and-switch tampering.
  - Interactive 3-Tier Lensing popover with score breakdown, sparkline trajectory, and Ed25519 cryptographic custody proofs.
- **Documentation Self-Auditing Engine ("Practice What We Preach")**:
  - Added `credence audit-docs` CLI command and `just audit-docs` task to audit and sign all 168+ documentation pages.
  - Generated cryptographically signed `assets/attestations.json` manifest with Ed25519 receipts for every docs page.
  - Differential CI/CD workflow triggering automated re-audits exclusively on modified markdown documentation files.
- **DOM Extraction Scrubber & Rescore Immunity Invariant**:
  - Implemented `strip_ignored_elements()` in `credence/ingestion/extractor.py` stripping `<credence-badge>`, `[data-credence-ignore]`, and `.credence-badge-container` to guarantee embedding or modifying badges does not alter `content_sha256`.
  - Added `SEC-1.1 Camouflage Guard` triggering autonomous suspicion penalties when non-badge ignored containers exceed 150 characters.
- **Temporal Content History & Revision Trajectory Tracking**:
  - Database schema evolution in `Snapshot` (`parent_snapshot_id`, `revision_index`, `content_diff`, `token_drift`, `is_editorial_update`) and `Audit` (`score_delta`, `violations_added_count`, `violations_resolved_count`).
  - Added `credence/storage/revisions.py` for computing discrete velocity vectors ($
ec{\Delta S}$) and querying full revision lineage.
  - Added FastMCP query tool `credence_get_revision_history` and dynamic resource `credence://history/{identifier}`.
  - Created Content History & Diff Dashboard at `credence.report/history.html` with revision slider, side-by-side semantic diffs, and Impact Decomposition Matrix.
- **The Information Pyramid & Epistemic Lensing Invariant (Invariants 39 & 40)**:
  - Codified 3-tier cognitive hierarchy across Web, CLI, TUI, and FastMCP: Surface Lens (Glance), Focus Lens (Explore), and Deep Spectrum Lens (Forensic).
  - Added Order-of-Operations Invariant enforcing strict dependency ordering prior to human review ("Mk1 Eyeball").
- **Sovereign Essays, Walkthroughs & Interactive Labs**:
  - Published Sovereign Essays: *What Credence Sees When an Article Changes* and *Red-Teaming the Truth Badge: 7 Attack Vectors*.
  - Added Feature Walkthrough: *06. Embeddable Badges & Documentation Self-Auditing*.
  - Added Blueprints: *The Information Pyramid & Epistemic Lensing* and *Embeddable Attestation Badges & Anti-Tamper Isolation*.
  - Added Interactive Playgrounds: *Playground 13: Content Evolution Lab* and *Playground 14: Adversarial Badge Security Lab ("Break the Badge")*.
  - Coined 10 new terms in the living *Terminology & Ontology Lexicon*.

---

## [2.0.2] - 2026-08-20

### Documentation Rendering Resilience, Engine Hardening & Shift-Left Integrity Gates
- **Zero-Build Documentation Engine Hardening (`app.js`)**:
  - Implemented dual-format container callout directive support for `:::(note|tip|info|warning|caution|important|danger) [Title] ... :::` in `credence-docs/app.js`, eliminating raw directive leakage across markdown parsers.
- **Documentation Standardization & Entity Escaping**:
  - Standardized introduction callout in `docs/intro.md` to GitHub alert callout format (`> [!NOTE]`).
  - Escaped angle brackets in raw HTML code cards in `docs/invariants.md` (`&lt;untrusted_source_text&gt;` and `&lt;service&gt;.run.app`) to prevent DOM tag swallowing.
- **Shift-Left Rendering Integrity Test Gates**:
  - Added `test_no_unrendered_directives_or_malformed_alerts` to detect non-standard directive tokens, unclosed `:::tabs` containers, and invalid alert keywords during pre-commit gates.
  - Added `test_full_docs_markdown_rendering_pipeline` to simulate the full zero-build rendering pipeline on all 80+ documents in CI.
  - Added `test_app_js_directive_and_alert_resilience` and `test_raw_html_code_entity_escaping` to guarantee ongoing parser and document hygiene.

## [2.0.1] - 2026-08-20

### Canonical Lexicon & Progressive Architecture Governance Patch
- **Canonical Lexicon Governance**:
  - Codified the 5 Cohesive Thematic Families (Botanical Network, Optical & Forensic Grounding, Meteorological Epistemics, Sovereign Governance, Self-Regulating Engine/FinOps) and 3 Complexity Tiers in `.agents/skills/knowledge-governance/SKILL.md`.
  - Disambiguated metric nomenclature: Domain Credence Index (DCI) for longitudinal publisher trust vs. Subject Expertise ($E_i$) for decentralized mesh nodes.
- **Modular Subpackage Architecture for Starlette & FastMCP Servers**:
  - Formalized standard decoupling across `credence/server/api/`, `credence/server/mcp/`, `credence/server/middleware/`, `credence/server/lifespan.py`, and lean `credence/server/app.py` (<150 LOC) in `.agents/skills/architecture-governance/SKILL.md`.
- **Multi-Plane Live Deployment Verification Gate**:
  - Documented automated live probing procedures across Cloud Run dev/prod instances and Cloudflare Edge custom domains with cache-busting headers in `.agents/skills/cloudrun-ops/SKILL.md`.

## [2.0.0] - 2026-08-20

### Major Release: Complete Architecture Modularization, 500 LOC Ceiling Law & compute_* Ontology
- **The 500 LOC Ceiling Law**:
  - Modularized all monolithic files across `credence/cli/`, `credence/server/`, `credence/tui/`, `credence/mesh/`, and `credence/subjects/` so no Python file exceeds 500 lines of code.
  - Relocated shadow auditing and chaos simulation research tools to `tools/simulations/`.
  - Shift-left AST integrity test gate `test_500_loc_ceiling_invariant` enforces zero LOC regressions in <0.05s.
- **Canonical `compute_*` Calculation Ontology**:
  - Standardized all mathematical routines and formula transformations onto pure `compute_*` naming (`compute_topic_entropy`, `compute_subject_expertise`, `compute_longevity_days`, `compute_half_life_uptime`, `compute_consensus`, `compute_mesh_stats`).
  - Shift-left AST integrity test gate `test_compute_naming_ontology_invariant` bans legacy `calculate_*` and `calc_*` prefixes across codebase and test suites.
- **Strict Directed Acyclic Graph (DAG) Import Model**:
  - Extracted subpackage data models into `credence/mesh/models.py` and `credence/subjects/models.py`, eliminating circular imports and guaranteeing <10ms module initialization.
- **Declarative Antigravity Skills Sync & Documentation**:
  - Created Tier 1 progressive skill `architecture-governance` in `.agents/skills/architecture-governance/SKILL.md` and synchronized all 4 `AGENTS.md` guidelines.
  - Published blueprint `docs/blueprints/v2-architecture-and-500-loc-modularity.md` and migration walkthrough `docs/walkthroughs/05-migrating-from-v1-to-v2.md`.
  - Authored sovereign essays `blog/the-500-loc-ceiling-law.md` and `blog/the-compute-ontology-revolution.md`.
- **Hermetic Test Gauntlet & Parity Gate**:
  - Reorganized all tests into hermetic `tests/unit/`, `tests/integration/`, `tests/e2e/`, and `tests/governance/` suites.
  - 100% Mypy type-check compliance across 211 Python source files with 0 type errors.
  - 121/121 hermetic unit tests passing in <17s without browser overhead.
  - Full `just check` QA pre-commit gate passing across preflight, ruff, mypy, unit tests, docs tests, terraform validation, and agent checks.

## [1.23.1] - 2026-08-20

### 4-Phase Delivery & Continuous Learning Lifecycle Invariant & Documentation Governance
- **4-Phase Release & Learning Lifecycle Invariant**:
  - Formally codified the sequential delivery progression: 1. Code & Local QA Gate $\rightarrow$ 2. User Mk1 Eyeball Review $\rightarrow$ 3. Feature Version Release $\rightarrow$ 4. `/learn` Retrospective $\rightarrow$ 5. Apply Lessons as Immediate Patch Release across `AGENTS.md`, `.agents/skills/knowledge-governance/SKILL.md`, `02-continuous-learning-and-invariant-synthesis.md`, and `invariant-scalability-and-knowledge-governance.md`.
- **Dual-Environment Least-Privilege CI/CD Invariant**:
  - Embedded Tier 0 universal invariant mandating keyless WIF with `permissions: { id-token: write }`, `assertion.repository == 'artibyrd/credence'`, `roles/run.developer`, and `roles/cloudbuild.builds.builder`.

## [1.23.0] - 2026-08-20

### Dual-Environment Least-Privileged Workload Identity Federation (WIF) & CI/CD Automation
- **Multi-Environment Continuous Deployment**:
  - Configured keyless Workload Identity Federation across both **Dev** (`credence-dev-495173`) and **Prod** (`credence-prod-505902`) Google Cloud projects with strict GitHub repository OIDC conditions (`assertion.repository == 'artibyrd/credence'`).
  - Updated `.github/workflows/deploy-dev.yml` and `.github/workflows/deploy-backend.yml` to automatically authenticate via WIF and deploy to Cloud Run on develop/main pushes and version tags.
- **Strict Least-Privilege IAM Governance**:
  - Eliminated broad administrative roles (`roles/run.admin` and `roles/cloudbuild.builds.editor`), enforcing strictly scoped `roles/run.developer` and `roles/cloudbuild.builds.builder`.
  - Enforced resource-scoped `roles/iam.serviceAccountUser` bindings bound directly to `credence-cloud-run-sa` rather than project-wide.
- **Automated CI/CD Test Suite & Documentation**:
  - Added dedicated shift-left contract test suite `tests/test_ci_cd_workflows.py` verifying workflow AST validity, timeouts, concurrency groups, secret fallback hierarchies, and project ID matrices.
  - Updated `deployment-cloudrun.md` and `.agents/skills/cloudrun-ops/SKILL.md` with complete prerequisites, copy-pasteable dual-environment runbooks, and secret matrices.

## [1.22.1] - 2026-08-20

### Dynamic Live Swarm Telemetry & Playground Chaos Simulator Separation
- **Dynamic Live Node Reality ($N \ge 1$)**:
  - Refactored live mesh telemetry (`credence.nexus/mesh.html`, CLI `credence stats --mesh`, TUI `[9] 🕸️ Mesh Swarm`, FastMCP `credence://mesh/network-health`) to query genuine local node identity and SQLite `PeerMetricRecord` rows.
  - Eliminated mock 13-node generators and attack buttons from production dashboards; standalone single-server nodes honestly report `STANDALONE` mode ($N=1$, 0 remote peers, local primary root, $f=0$).
  - Dynamically calculates Byzantine quorum capacity as $f = \lfloor (N - 1) / 3 \rfloor$ ($N=1$ Standalone, $1 < N < 4$ Peered, $N \ge 4$ Federated Byzantine Quorum).
  - Built standalone radar sweep view for $N=1$ and dynamic radial latency topology graph for $N > 1$.
- **Upgraded Interactive Chaos Playground (`docs.credence.run#docs/playground`)**:
  - Integrated the complete 5-scenario 13-node Watts-Strogatz chaos simulation engine (Normal, Barbell Split, 3f+1 Sybil Eclipse, Genesis Seed Failover, Epidemic Burst) into **Interactive Widget 1** with particle diffusion physics, node inspector, and event diffusion logs.
- **Living Canon & Knowledge Governance**:
  - Codified the **Production Telemetry vs. Simulation Boundary** invariant across `AGENTS.md` and updated `.agents/skills/mesh-cluster/SKILL.md`.

## [1.22.0] - 2026-08-20

### Whole-Mesh Network Health Dashboard & Watts-Strogatz Topology Visualizer
- **Whole-Mesh Network Health Dashboard (`credence.nexus/mesh.html`)**:
  - Implemented zero-build, zero-npm interactive 13-node Watts-Strogatz small-world lattice topology visualizer ($N=13, d=4, \beta=0.20$) rendered via high-performance HTML5 Canvas with animated gossip pulse particles and clickable node inspector drawer.
  - Added real-time Byzantine fault tolerance monitor ($N \ge 3f + 1, f=4$ tolerance), multi-region latency matrix, live signed attestation gossip stream, and interactive scenario simulator (Normal Operation, Barbell Partition, Sybil Cartel Eclipse, Seed Failover, High-Throughput Burst).
- **Backend & Universal 4-Way Feature Parity**:
  - Implemented `calculate_network_mesh_health()` in `credence.mesh.stats`.
  - Registered REST API endpoints `GET /api/v1/mesh/network-health`, `GET /api/mesh/network-health`, and `GET /api/v1/mesh/health`.
  - Registered FastMCP 2.0 tool `credence_get_mesh_network_health` and resource `credence://mesh/network-health`.
  - Added CLI support in `credence stats --mesh` (`-m`) with full Rich terminal rendering and JSON export.
  - Added Textual TUI support in `credence tui` via dedicated tab `[9] 🕸️ Mesh Swarm` (Hotkeys: `9` and `m`) wired to live background telemetry loop.

## [1.21.7] - 2026-08-20

### Ecosystem Documentation Deduplication & Living Canon Synchronization
- **Documentation Deduplication & Single Source of Truth**:
  - Completely removed the redundant 114-file legacy mirror in `credence/docs/`, establishing **`credence-docs/` as the single canonical source of truth** across the entire ecosystem.
- **Ecosystem-Wide Documentation Audit**:
  - Verified and synchronized all 162 markdown files across `credence-docs/docs/` and `credence-docs/blog/` to `verified_version: v2.16.2`.
  - Codified **The Invariant Bible** (Symmetric 4-Pillar Navigation & Zero-Cache Multi-Domain Edge Routing) in the Living Canon of System Invariants.
  - Updated operator guides, topology diagrams, and roadmap foundations with the 18-domain Cloudflare Edge Router matrix and zero-cache CDN policies.
- **Server Telemetry Baseline Optimization**:
  - Made memory pressure alert thresholds configurable (`CREDENCE_MEMORY_ALERT_MB`, default `1800.0` MB) in `ServerTelemetryTracker.get_snapshot()` to prevent local multi-test memory allocations from tripping false degraded alerts.
- **7-Manifest Parity Sync**:
  - Synchronized canonical semantic version `v1.21.7` across all 7 ecosystem manifests.

## [1.21.6] - 2026-08-20

### Multi-Domain Routing Audit & Universal Zero-Cache Edge Configuration
- **Sovereign Blog & Subdomain Routing**:
  - Bound `blog.credence.run` and `dev.blog.credence.run` to the Cloudflare Workers Edge Router with dynamic zero-cache proxying to `credence-docs.pages.dev`, resolving stale edge POP cache.
  - Added dedicated root seed routing for `seeds.credence.nexus` (`peers.json`) and root public key routing for `keys.credence.foundation` (`root.pub`).
- **Universal Zero-Cache Policy**:
  - Enforced `Cache-Control: public, max-age=0, must-revalidate` across all static HTML, JS, and JSON assets in `_worker.js` to guarantee instantaneous global propagation.
- **7-Manifest Parity Sync**:
  - Synchronized canonical semantic version `v1.21.6` across all 7 ecosystem manifests.

## [1.21.5] - 2026-08-20

### Symmetric 4-Pillar Footer Architecture & Centered Visual Balance
- **Redundancy Elimination & 4-Pillar Alignment**:
  - Re-architected global footer navigation into 4 balanced pillars with exactly 4 purposeful, non-redundant links per column:
    1. **🌐 Sovereign Network**: `Platform Home` (`credence.run`), `Audit Explorer` (`credence.report`), `Mesh Directory` (`credence.nexus`), `Root Key Custody` (`credence.foundation`).
    2. **🎮 Interactive & Tools**: `Zero-Build Playgrounds`, `Multi-Mode Report Viewer`, `FastMCP Server Integration`, `P2P Seed Manifest`.
    3. **📘 Knowledge & Canon**: `The Invariant Bible`, `Sovereign Blog & Essays`, `Topic Index & Directory`, `Roadmap & Horizons`.
    4. **⚖️ Governance & Source**: `GitHub Repository`, `Release Changelog`, `Root Public Key (root.pub)`, `Apache-2.0 License`.
- **Docs 2x2 Grid Centering & Card Containment**:
  - Encapsulated `.docs-main .footer-col` in balanced card containment panels with subtle borders and centered `.footer-grid` container (`max-width: 760px; margin: 0 auto;`).
  - Symmetrically centered `.footer-bottom` copyright anchor.
- **7-Manifest Parity Sync**:
  - Synchronized canonical semantic version `v1.21.5` across all 7 ecosystem manifests.

## [1.21.4] - 2026-08-20

### Redundant Footer Bottom Nav Removal & Automated Cloudflare Edge Cache Invalidation
- **Redundant Secondary Footer Cleanup**:
  - Removed secondary duplicate footer links (`.footer-bottom-links`) across all 5 sovereign web surfaces and documentation runtime, preserving a clean, uncrowded copyright baseline.
- **Automated Cloudflare Edge Cache Purging**:
  - Integrated automated Cloudflare zone cache purging (`purge_everything: true`) directly into the CI/CD edge deployment workflow (`deploy-edge.yml`) to guarantee immediate cache invalidation and eliminate stale CDN responses on `docs.credence.run`.
- **7-Manifest Parity Sync**:
  - Synchronized canonical semantic version `v1.21.4` across all 7 ecosystem manifests.

## [1.21.3] - 2026-08-20

### 5-Link Canonical Header Standardization & Symmetric Footer Harmonization
- **Universal 5-Link Header Navigation**:
  - Standardized the primary header navigation across all 5 sovereign web surfaces (`credence.run`, `docs.credence.run`, `credence.report`, `credence.nexus`, `credence.foundation`) to strictly contain the 5 canonical root surfaces:
    1. **Home** (`https://credence.run`)
    2. **Docs** (`https://docs.credence.run`)
    3. **Reports** (`https://credence.report`)
    4. **Nexus** (`https://credence.nexus`)
    5. **Foundation** (`https://credence.foundation`)
- **Harmonized 4-Column Footer Navigation**:
  - Relocated secondary header links (`Playgrounds`, `Blog`, `GitHub`) to the global 4-column footer alongside `The Invariant Bible`, `Master Sitemap`, `Changelog`, and `Roadmap`.
  - Enforced CSS container queries (`@container (max-width: 820px)`) and dedicated 2x2 grid layout inside documentation reading containers (`.docs-main .footer-grid`) to prevent column wrapping.
- **Automated Cross-Domain Navigation Test Gates**:
  - Updated `test_cross_domain_consistent_navigation_and_footers` in `tests/governance/test_docs_rendering.py` to assert exact 5-link header navigation across all domains.
- **7-Manifest Parity Sync**:
  - Synchronized canonical semantic version `v1.21.3` across all 7 ecosystem manifests.

## [1.21.2] - 2026-08-20

### Ecosystem UI Streamlining, Invariant Canon Decoupling & Markdown Rendering Hardening
- **Universal Navigation & Footer Streamlining**:
  - Standardized cross-domain 6-link header navigation (`Home`, `Docs`, `Playgrounds`, `Blog`, `Reports`, `GitHub`) across all 5 sovereign web surfaces (`credence.run`, `docs.credence.run`, `credence.nexus`, `credence.report`, `credence.foundation`).
  - Streamlined global 4-column footer to 4 balanced links per column, eliminating multi-line column wrapping across all viewport breakpoints.
- **Invariant Bible Canon Decoupling**:
  - Removed hardcoded invariant count references ("36/38 Invariants") across all web surfaces, sitemaps, footers, and documentation in favor of the canonical living designation **The Invariant Bible**.
- **Markdown Parsing & Rendering Hardening**:
  - Hardened `app.js` markdown parser state machine to detect and unindent code fences with leading whitespace.
  - Normalized all indented code blocks across documentation guides and forensic blog essays.
  - Reorganized the Universal Feature Parity Matrix into 4 categorized 4-column tables to eliminate horizontal scrolling.
  - Refactored Morning Epistemic Digest walkthrough tabs into 4 concise interface panes (`🖥️ CLI Terminal`, `⚡ FastMCP 2.0`, `📟 Textual TUI`, `📄 Export & JSON`) with `nowrap` horizontal scrolling.
- **Automated Docs Rendering & Fence Integrity Tests**:
  - Expanded `tests/governance/test_docs_integrity.py` with `test_all_markdown_code_fences_and_syntax` to statically verify delimiter hygiene and zero indented fences across all documentation files.
  - Expanded `tests/governance/test_docs_rendering.py` with comprehensive iteration over all `DOCS_REGISTRY` routes and updated cross-domain navigation consistency assertions.
- **7-Manifest Parity Sync**:
  - Synchronized canonical semantic version `v1.21.2` across all 7 ecosystem manifests.

## [1.21.1] - 2026-08-19

### Mermaid Diagram Modernization, MCP Integration & CI Guardrails
- **Mermaid MCP Server Integration**:
  - Integrated `mcp-mermaid` (`generate_mermaid_diagram`) for dynamic AST parsing, SVG verification, and rendering.
- **Ecosystem-Wide Diagram Modernization**:
  - Audited and elevated 114+ Mermaid diagrams across all blog essays, technical blueprints, protocols, and operator walkthroughs.
  - Standardized modern semantic shapes (`[(Database)]`, `([Endpoint])`, `{"Decision"}`), subgraphs, activation lifelines, and `stateDiagram-v2` transitions.
  - Eliminated parser anti-patterns including unquoted comparison operators (`<`, `>`), invalid embedded markdown links, and literal `\n` linebreaks.
- **Shift-Left CI Integrity Guardrails (`tests/governance/test_docs_integrity.py`)**:
  - Expanded `test_mermaid_diagram_syntax_integrity` with strict balanced delimiter validation (`[]`, `()`, `{}`, `""`), subgraph closure checks, linebreak hygiene, and dark slate WCAG 2.1 AA contrast assertions.
- **7-Manifest Parity Sync**:
  - Synchronized canonical semantic version `v1.21.1` across all 7 ecosystem manifests.

## [1.21.0] - 2026-08-19

### Dual-Soil Boredom Ingestion, Soft Quarantine & The BuzzFeed News Doctrine
- **Dual-Soil Autonomous Boredom Engine (`credence/feeds/boredom.py`, `credence/feeds/roots.py`)**:
  - Introduced configurable Epistemic Allocation Ratio $\rho \in [0.0, 1.0]$ balancing Positive Soil Expansion ($\rho = 0.60$) with Adversarial Inoculation ($1 - \rho = 0.40$).
  - Implemented Highest Random Weight (HRW) Rendezvous Hashing for adversarial targets, eliminating the "Swarm Stampede" problem and cutting mesh duplicate evaluation tokens by $92.3\%$.
  - Integrated Zero-Token Slop Triage Gate ($H < 0.30$ and Citation Centrality $\ge 2$) in candidate extraction, filtering $98.3\%$ of ephemeral SEO spam farms with $0$ LLM tokens spent.
- **Domain Reputation & Soft Quarantine Backoff (`credence/feeds/reputation.py`, `credence/models.py`)**:
  - Added `DomainReputationRecord` model to track domain-level trust ($0.0 \dots 100.0$), consecutive clean/deceptive runs, and backoff factors.
  - Implemented Asymmetric Bayesian Scoring: severe violations slash reputation immediately ($\Delta R = -15.0 \times \text{Severity}$), while recovery is earned incrementally ($\Delta R = +5.0 \times (1 - \text{Suspicion}/100)$).
  - Soft Blacklist (`QUARANTINED_PROBATION`): Replaced blind hard-deletion with exponential polling backoff ($T_{\text{poll}} \times 2^{\min(\text{deceptions}, 6)}$ up to $64.0\times$ / $7\text{ days}$).
- **The BuzzFeed News Doctrine (Asymmetric Epistemic Recovery)**:
  - Formalized The Invariant Bible and EPEP-17: Quarantined domains retain a verifiable path to redemption via low-frequency Lazarus sampling probes.
  - Required $k=5$ consecutive clean audits ($G=1.00, \text{Suspicion} \le 15.0$) across $\ge 2$ distinct subject namespaces to graduate to `PROBATIONARY_RECOVERY`, neutralizing Trojan whitelist attacks.
- **13-Node Watts-Strogatz Mesh Simulation Suite (`credence/experiments/mesh_boredom_study.py`, `tests/integration/test_mesh_cluster_gossip.py`)**:
  - Added 4 hermetic distributed cluster tests verifying adversarial inoculation, mesh-wide quarantine backoff, BuzzFeed Doctrine redemption, and Byzantine Sybil cartel defense ($N=13, f=4$).
- **Universal 4-Way Feature Parity**:
  - CLI: `credence domain reputation [domain]`, `credence domain blacklist`, `credence domain appeal <domain>`, `credence boredom --ratio <float>`.
  - FastMCP 2.0: Tools `credence_get_domain_reputation`, `credence_get_domain_quarantine`, `credence_appeal_domain_quarantine`. Resources: `credence://domain/{domain}/reputation`, `credence://domain/quarantine`.
  - REST API: `GET /api/domain/reputation/{domain}`, `GET /api/domain/quarantine`, `POST /api/domain/appeal/{domain}`, `POST /api/boredom/cycle`.
- **Publications & Case Studies**:
  - Published EPEP-17: [`Domain Reputation, Soft Quarantine & Redemption (EPEP-17)`](#docs/protocols/reputation-quarantine-and-redemption).
  - Published Case Study 1: [`The BuzzFeed News Doctrine`](#blog/the-buzzfeed-news-doctrine).
  - Published Case Study 2: [`Gazing into the Abyss: Hunting Disinformation Without Drowning in Slop`](#blog/gazing-into-the-abyss-adversarial-boredom).

## [1.20.0] - 2026-08-19

### Ministry of Silly Protocols & The Wetware Chronicles (Rule SPJ-42.0)
- **The Wetware Chronicles 16-Essay Sovereign Master Series (`credence-docs/blog/`)**:
  - Published complete satirical-empiricism essay collection certified under Rule `SPJ-42.0`.
  - Codified the **Battlestar Galactica Adama Doctrine** and the *"DRADIS is blind, switching to Mark 1 Eyeball"* visual verification invariant (`the-mk1-eyeball-invariant.md`).
  - Documented how production scars birthed Tier-0 invariants (`scar-tissue-as-architecture.md`) and published first-person AI memoirs on the 4,000-token thinking trance, subagent parenthood, the zero-npm dependency cull, and *The Serious Joy of Play*.
- **Pythonic Aerospace & Avian Calibration Constants (`credence/constants.py`)**:
  - Network diagnostic packet airspeed velocity calibrated against unladen swallow constants (`AFRICAN_OR_EUROPEAN_SWALLOW_VELOCITY_FPS = 33.0`).
  - Scale-to-zero container standby state officially certified as "Not Dead, Just Resting" (`PARROT_RESTING_STATUS = "PINING_FOR_THE_FJORDS"`).
  - Transient consensus election retries governed by canonical Holy Hand Grenade integer (`HOLY_HAND_GRENADE_COUNTDOWN = 3`).
- **Roadmap & Socratic Knowledge Governance Evolution (`docs/roadmap.md`, `SKILL.md`)**:
  - Added ASTRO-GUARD Dynamic Astroturf Defense Daemon ($H < 0.30$) to Horizon 1.
  - Added "DRADIS-is-Blind" Visual Verification Mode and Wasm client-side evaluators to Horizon 2.
  - Added FastMCP 2.0 Adversarial Socratic Interrogation Tool (`credence_grill_plan`) and live Philanthropy Odometers to Horizon 3.
  - Codified the 4-round Socratic Architecture Pre-Mortem in `knowledge-governance/SKILL.md`.

## [1.19.0] - 2026-08-19

### Bicameral Testing, Environment Verification & Autonomous Experimentation
- **Automated Dual-Tier Environment Verification Gate (`credence/experiments/env_verifier.py`, `just config-verify`)**:
  - Probes live Dev and Prod endpoints to validate controlled independent variables (Cost Profile differentiation, 512 vs 4,096 thinking token budgets, storage isolation, and non-colliding Ed25519 root identities).
- **Bicameral Differential Shadow Auditing Engine (`credence/experiments/shadow_audit.py`, `just experiment shadow-audit`)**:
  - Calculates Epistemic Divergence ($\Delta S = |S_{\text{dev}} - S_{\text{prod}}|$) and proves an empirical **83.3% FinOps inference cost reduction** across the Golden 12 benchmark fixtures by filtering benign reporting at stage 1 before invoking 4k thinking.
- **Sovereign White-Label Federation Bridge & Byzantine Fault Simulator (`credence/experiments/federation_bridge.py`, `just experiment federation-bridge`)**:
  - Validates cross-organization RFC 8785 canonical JSON attestation signing and exchange, Highest Random Weight (HRW) rendezvous feed partitioning, and $3f+1$ Byzantine Sybil fault isolation.
- **Hermetic Adversarial Fuzzing Test Suite (`tests/integration/test_adversarial_fuzzing.py`, `tests/test_experiments_harness.py`)**:
  - Added comprehensive in-memory unit tests for Billion Laughs XML entity expansion defense, SSRF IPv6/metadata filters, prompt injection container bounds, and cryptographic signature tamper rejection.
- **Operational Guides & Sovereign Case Studies (`credence-docs/`)**:
  - Published `bicameral-testing-and-experiments.md` operator handbook.
  - Published `case-study-dual-tier-finops.md` empirical FinOps study.
  - Published `case-study-astroturfing-entropy.md` forensic astroturfing analysis.

## [1.18.2] - 2026-08-19

### Multi-Domain Dev & Edge Router Subdomain Bindings
- **Cloudflare Edge Router Multi-Domain Subdomain Bindings (`web/wrangler.toml`)**:
  - Bound explicit Cloudflare zone `routes` across all 4 zones for both apex and dev subdomains (`credence.run/*`, `mcp.credence.run/*`, `dev.credence.run/*`, `mcp.dev.credence.run/*`, `*.credence.nexus/*`, `*.credence.foundation/*`, `*.credence.report/*`).
  - Eliminates Cloudflare HTTP 522 connection timeout errors when accessing `dev.credence.run` by ensuring the Edge Worker intercepts subdomains before origin resolution.
- **Dynamic Backend Target Resolution (`web/_worker.js`, `web/wrangler.toml`)**:
  - Synchronized dev and prod Cloud Run backend fallback URLs (`DEV_BACKEND_URL` and `PROD_BACKEND_URL`), routing all `dev.*` API traffic directly to `credence-dev` in project `credence-dev-495173`.
- **Commit-Before-Deploy Pipeline Enforcement (`AGENTS.md`, `Justfile`)**:
  - Integrated automated preflight check in `Justfile` deploy recipes preventing accidental cloud builds or deployments with uncommitted working-tree modifications.

## [1.18.1] - 2026-08-19

### Dual-GCP Operational Invariants & Container Robustness
- **Cloud Run Startup Probe Optimization (`terraform/cloud_run.tf`)**:
  - Configured `failure_threshold = 30`, `period_seconds = 2`, `timeout_seconds = 2`, and `initial_delay_seconds = 0`, providing a 60s grace window for initial background node germination (sowing 26 preset feed subscriptions across 4 tiers) while detecting HTTP readiness within ~1.5–2.0s once Uvicorn starts listening.
- **Universal Multi-Cloud Dockerfile (`Dockerfile`)**:
  - Replaced BuildKit-specific cache mounts with standard Poetry multi-stage installation (`RUN poetry install --without dev --no-root` followed by `RUN poetry install --without dev` and `compileall`), guaranteeing 100% build compatibility across Cloud Build default builders, local Docker, and GitHub Actions.
- **Cloud Monitoring Filter & Log-Based Alert Invariants (`terraform/monitoring.tf`)**:
  - Added required `AND resource.type="uptime_url"` constraint to global HTTP uptime check alert filter.
  - Implemented custom log-based metric `google_logging_metric.scheduler_job_failures` (`resource.type="cloud_scheduler_job" AND (severity>=ERROR OR jsonPayload.status!="SUCCESS")`) for Cloud Scheduler alerting, avoiding unpopulated GCP system metric descriptor 404 validation errors.
- **Progressive Subsystem Skills Expansion (`.agents/skills/`)**:
  - Updated `cloudrun-ops` with container startup probe sizing, Dockerfile compatibility, and monitoring filter invariants.
  - Updated `white-label-ops` with dual-project state isolation, secret import patterns, and sequential launch parity deployment workflows.

## [1.18.0] - 2026-08-19

### Sovereign Multi-Environment & Vendor-Agnostic Planetary Deployment
- **Dual-Project GCP Hard Isolation & Single-Project Partitioning (`terraform/`)**:
  - Engineered polymorphic Terraform infrastructure supporting **Dual-Project Hard Isolation** (`credence-dev-XXXXX` and `credence-prod-505902`), **Single-Project Service Partitioning**, and **Standalone Single-Environment** deployments with zero code changes.
  - Basic Dev environment scales to zero on 512MiB RAM / 1 vCPU with a $5.00/mo cap, while Production operates on 1024–2048MiB RAM with full SRE telemetry and a $15.00/mo cap.
  - Cloudflare Anycast DNS automation provisioning `dev.` subdomains (`dev.credence.run`, `dev.credence.nexus`, `dev.credence.foundation`, `dev.credence.report`) when `enable_dev_subdomains = true`.
- **Turn-Key Platform & Vendor-Agnostic Self-Hosting**:
  - **1-Command Docker Compose (`docker-compose.yml`)**: Basic Sovereign Node with embedded SQLite WAL and local CAS filesystem on `http://localhost:8000`.
  - **Planetary Sovereign Cluster (`docker-compose.prod.yml`)**: Full self-hosted cluster with Credence + PostgreSQL 16 + MinIO S3 CAS + Valkey Redis state store.
  - **Kubernetes Orchestration (`k8s/deployment.yaml`)**: Generic declarative Deployment and Service manifest for Kubernetes (AWS EKS, GKE, Bare Metal k3s).
- **High-Efficiency Storage & State Abstraction (`credence/`)**:
  - **Multi-Dialect SQL (`credence/db.py`)**: `AsyncAdaptedQueuePool` for PostgreSQL (`pool_size=20, max_overflow=30, pool_pre_ping=True`), `NullPool` for SQLite WAL.
  - **Content-Addressable Storage (CAS) (`credence/storage/`)**: Local POSIX disk and Cloudflare R2 / S3 drivers enforcing strict write-once SHA-256 keys (`cas/sha256/<hash>.<ext>`).
  - **Distributed State Store (`credence/cache/distributed.py`)**: Redis and in-memory state store with atomic Lua token metering, RSS deduplication locks, and live runtime budget overrides.
- **5 Cost Profiles & Autonomous Cost Optimizer (`credence/config.py`, `credence/pipeline/cost_optimizer.py`)**:
  - Added 5 operational profiles: `OFFLINE` ($0.00), `FREE` ($0.00), `ECONOMY` ($0.15/d default), `BALANCED` ($0.50/d), `ULTRA` ($5.00/d).
  - Autonomous Cost Optimizer analyzing rolling 72-hour usage metrics to recommend transparent profile upgrades/downgrades.
  - Integrated Emergency Brake (`pull_emergency_brake` / `release_emergency_brake`) forcing immediate offline evaluation ($0 cost).
- **Zero-Build Multi-Domain Edge Routing (`web/_worker.js`)**:
  - Cloudflare Anycast worker routing `dev.*` subdomains to Dev Cloud Run backend and canonical domains to Prod Cloud Run backend.
  - Tiered caching: short-lived private caching (`max-age=60`) on dev audit reports vs 30-day immutable public caching on production.
- **Synchronized Dual-Target Release CI/CD Pipeline (`.github/workflows/`)**:
  - Added `.github/workflows/deploy-dev.yml` and updated `.github/workflows/deploy-backend.yml` for sequential Dev $\rightarrow$ Health Gate $\rightarrow$ Prod launch parity.
- **Multi-Tier Automated Test Suites & Documentation Expansion**:
  - Added 7 new test suites (`test_multi_env_routing.py`, `test_env_subdomain_dispatch.py`, `test_terraform_var_matrix.py`, `test_docker_compose_config.py`, `test_fastmcp_multi_env_telemetry.py`, `test_ssrf_multi_env_guards.py`, `test_dev_to_prod_state_isolation.py`).
  - Published 19 comprehensive documentation assets across Operations Guides, Technical Blueprints, Cookbooks, and Sovereign Essays.

## [1.16.0] - 2026-08-19

### Autonomous Boredom Engine & Epistemic Root Expansion
- **Autonomous Boredom Engine (`credence/feeds/boredom.py`)**:
  - Introduced the `BoredomEngine` and `BoredomDaemon` that convert idle node compute and token headroom into autonomous epistemic discovery.
  - Implemented `run_boredom_cycle` with Token Safety Governor gating (enforcing rolling 24-hour headroom $\ge 30\%$ and circuit breaker integrity).
  - Built opportunistic prioritized FIFO pending queue digestion with Mesh Effort Avoidance: checks local database and peer mesh attestations first to adopt signed reports at **0 tokens ($0.00)** before executing novel LLM audits.
  - Broadcasts signed Ed25519 `AuditRecord` attestations across the 13-node Watts-Strogatz P2P mesh relay upon completing novel audits.
- **Epistemic Root Expansion & Citation Soil (`credence/feeds/roots.py`)**:
  - Implemented `extract_root_candidates` to extract cited outbound domains from verified clean articles ($\text{Suspicion Score} \le 25.0, G = 1.00$).
  - Added strict SSRF and network security containment (`is_safe_url`), rejecting loopback, RFC 1918 private subnets, cloud metadata (`169.254.169.254`), and social network noise.
  - Implemented `expand_roots` to autonomously probe candidate domains for RSS/Atom/JSON feeds, auto-register new `FeedSubscriptionRecord` roots, and harvest initial `FeedItemRecord` items.
  - Built `get_root_tree` providing hierarchical JSON trees of active roots and citation soil.
- **Universal 4-Way Feature Parity**:
  - **FastMCP 2.0 (`credence/server/app.py`)**:
    - Tools: `credence_expand_roots`, `credence_trigger_boredom_cycle`, `credence_get_root_candidates`.
    - Resources: `credence://roots/tree`, `credence://roots/candidates`, `credence://boredom/status`.
    - REST API: `POST /api/roots/expand`, `GET /api/roots/tree`, `GET /api/roots/candidates`, `POST /api/boredom/cycle`, `GET /api/boredom/status`.
    - Starlette lifespan integration: launches `BoredomDaemon` in background when enabled.
  - **CLI (`credence/cli/main.py`)**:
    - Added commands: `credence expand-roots`, `credence boredom`, `credence roots [tree|candidates]`.
  - **Zero-Build Web UI (`web/credence.report/index.html` & `web/credence.run/index.html`)**:
    - Added live Epistemic Root Network & Boredom Engine telemetry section and spotlight cards.
- **The Invariant Bible Canonization**:
  - Retitled canonical invariants to **"The Invariant Bible: Living Canon of System-Wide Invariants & Protocols"**, eliminating static fixed count references across all documentation and web surfaces.
  - Formalized The Invariant Bible: *Opportunistic Boredom Ingestion & Epistemic Root Expansion Invariant*.
- **Documentation & Sovereign Blog**:
  - Published sovereign blog essay: [`The Boredom Engine & Expanding Roots`](#blog/the-boredom-engine-and-expanding-roots).
  - Published formal protocol specification: [`Epistemic Protocol Specification: Boredom Engine & Root Expansion (EPEP-16)`](#docs/protocols/boredom-and-root-expansion).
- **Hermetic Test Suites & Mesh Cluster Verification**:
  - Added `tests/test_roots.py` (candidate extraction, SSRF rejection, feed discovery, root trees).
  - Added `tests/test_boredom.py` (boredom cycle execution, token governor gating, background daemon).
  - Added `test_mesh_cluster_boredom_work_sharing` and `test_mesh_cluster_boredom_root_partitioning` in `tests/integration/test_mesh_cluster_gossip.py`.

## [1.15.3] - 2026-08-19

### Epistemic Report Viewer: Default Load Randomization & 4-Workspace Layout Redesign
- **Default Load Randomization (`web/credence.report/viewer.html`)**:
  - Replaced static deterministic selection (`dynamicCorpus[0]`) on default initial loads with uniform corpus randomization (`Math.random() * dynamicCorpus.length`), ensuring readers encounter a fresh, diverse forensic audit upon every fresh page load while preserving explicit query parameters (`?q=...`) and hash payloads (`#data=...`).
- **4-Workspace Streamlined Navigation Architecture (`viewer.html` & `styles.css`)**:
  - Eliminated horizontal tab overflow and scrolling by consolidating 6 verbose horizontal tabs into 4 focused, high-density workspaces:
    1. **`📊 Audit Overview`**: Executive Briefing, Epistemic Trust Dimensions (SPJ, IEP, Deceptive UI), and Snapshot & Provenance Metadata.
    2. **`🚨 Findings & Reader`**: Unified investigative workspace featuring an interactive segmented switch (`toggleFindingsView`) between `[ 📋 Itemized Cards ]` (category filters & search) and `[ 📖 In-Context Article Reader ]` (interactive highlight markers & inspector sidebar).
    3. **`📰 Publisher Trends`**: Domain Epistemic Index (DEI), Forensic Sourcing Ratios, Longitudinal SVG trend timeline, and Top Violated Rules table.
    4. **`🔐 Proof & Export`**: W3C WebCrypto Verification (RFC 8785 Ed25519 signatures & mesh status) combined with full Share & Export stack (Markdown summaries, JSON attestations, and web embed badges).
  - Maintained complete backwards compatibility in `switchTab()` for legacy tab IDs (`tab-reader`, `tab-export`).
- **Automated Web Regression Gate (`tests/test_web.py`)**:
  - Added `test_web_viewer_randomized_default_selection_and_4_tab_layout` verifying default randomization, 4-tab DOM structure, sub-view toggling, and attestation export capabilities.

## [1.15.2] - 2026-08-19

### CI/CD Hardening & Workflow Resilience
- **Shift-Left Test Marker Static Gate (`tests/governance/test_docs_integrity.py`)**:
  - Added `test_hermetic_unit_test_markers_invariant` to statically inspect the AST of all test suites during `just check`, verifying that no test marked `@pytest.mark.unit` imports Playwright or invokes `capture_webpage`.
- **Atomic Release Preflight Cleanliness Guard (`Justfile`)**:
  - Added working-tree cleanliness preflights (`git diff --quiet` and `git diff --cached --quiet`) to the `release` recipe, preventing partial or unstaged tagging desynchronization.
- **Workflow Timeout Bounds Across All Pipelines (`.github/workflows/*.yml`)**:
  - Enforced strict 5-minute timeout bounds on CI test gates, Terraform verification, and Edge Router deployment, and 10-minute timeout bounds on container build and Cloud Run deployment workflows.
- **Local & Remote Pytest Execution Parity (`Justfile`)**:
  - Aligned `just test unit` to execute `poetry run pytest tests/ -m "unit" --durations=10`, guaranteeing identical hermetic unit execution locally and in CI.
- **Knowledge Governance & Sovereign Invariants (`AGENTS.md`)**:
  - Persisted the *Hermetic Unit Test Isolation & Zero-Browser CI* and *Atomic Release Working-Tree Cleanliness* universal non-negotiable invariants via `/learn`.

## [1.15.1] - 2026-08-19

### Epistemic Audit Viewer & Catalog Integrity Fixes
- **Epistemic Trust Dimension & Signal Consistency (`web/credence.report/viewer.html`)**:
  - Resolved logic contradictions where summary-level or shallow audit items without itemized violation records incorrectly rendered 100/100 trust dimensions and false green `✓ Clean Sourcing`, `✓ Valid Logic`, `✓ Clean Design` badges beneath elevated suspicion scores (e.g. 92.5 High Deception).
  - Derived dimension scores and risk signal pills directly from aggregate suspicion score ($S$) and classification band when itemized violations are omitted or in summary view.
  - Added proportionate dimension penalties on high deception scores so primary trust dimensions reflect the severity of the verdict.
- **Executive Summary Grammar Bug Fix (`viewer.html`)**:
  - Repaired broken template string gap (`"identified . Readers"`) by introducing descriptive heuristic suspicion fallbacks when `findings` array is empty on an elevated suspicion score.
- **Itemized Findings Fallback & Zero-Count Defense**:
  - Replaced false "✓ No Violations Detected" status on elevated suspicion reports with an informative card explaining heuristic and aggregate signal derivation.
- **UI & Layout Integrity (`web/credence.report/styles.css` & `viewer.html`)**:
  - Replaced rigid tab padding and hidden overflow in `.tabs-nav` with responsive spacing, `flex-shrink: 0`, and styled thin scrollbars, eliminating clipping on the `🔐 Cryptographic Proof` tab.
  - Fixed multi-line monospace wrapping for `Content SHA-256` in `.meta-table td.val` with `overflow-wrap: anywhere; word-break: break-all;` and ensured complete fallbacks for `SimHash-64`.
- **Enriched Web Catalog Export (`credence/germinate.py` & `reports.json`)**:
  - Updated `export_web_catalog()` to export complete record structures (including `content_sha256`, `simhash_64`, `suspicion_density`, `confidence_score`, `article_text`, and itemized `violations: [...]`), ensuring static hydration has zero data gaps.

### Documentation & Routing Fixes
- **Unified Master Documentation & Sovereign Blog Registry**:
  - Merged all 4 blog categories into the master `DOCS_REGISTRY` array in `app.js`, resolving an edge case where standalone `BLOG_REGISTRY` entries failed to resolve in `loadDocument()`.
  - Fixed blog routing fallback in `loadDocument` so unresolved routes default to the flagship case study (`blog/conflict-of-pun-terest.md`) instead of falling back to the last technical reference specification (`docs/invariants.md`).
- **Relative Asset Links Audit**:
  - Repaired 27 relative image paths to vector assets (`assets/tui/*.svg`) across tutorials, walkthroughs, and integrations.
- **Shift-Left Automated Integrity Tests**:
  - Enhanced `test_docs_registry_parity` in `tests/governance/test_docs_integrity.py` to assert that all 109 document and blog IDs in `DOCS_REGISTRY` map to distinct paths and resolve cleanly.
  - Added `test_web_reports_json_schema_completeness`, `test_web_viewer_heuristic_suspicion_safeguards`, and `test_web_viewer_css_tab_and_hash_integrity` to `tests/test_web.py`.

## [1.15.0] - 2026-08-19

### Observability & Operator Workstation
- **Credence Node & Mesh Health, Telemetry & Scored Pages Dashboard**:
  - **First-Person Node Operator View ("My Node at a Glance")**: Prominent hero status panel answering the 4 fundamental operator questions: *What is my server doing?* (runtime, memory RSS vs 850 MB ceiling, token headroom), *How many articles have I processed?* (lifetime & today counts, average suspicion score $\overline{S}$, verbatim grounding $G=1.00$), *What connections do I maintain in the mesh?* (active peers, seed connectivity, $3f+1$ Byzantine safety margin), and *What compute savings has my node realized?* (tokens and USD avoided via BitTorrent work-sharing).
  - **Zero-Build Web Dashboard (`web/credence.nexus/dashboard.html`)**: Interactive vanilla HTML5/ES Modules dashboard with 5 modular tabs (**Overview, Sources & Domains, Categories & Rules, P2P Mesh Swarm, SRE & Telemetry**), live endpoint switcher (`Local Node` $\leftrightarrow$ `Custom Node` $\leftrightarrow$ `Demo Swarm`), and configurable auto-refresh polling (Off, 1s, 3s, 5s, 10s).
  - **Terminal CLI Workstation (`credence stats`)**: Full-featured CLI command rendering operator summary panels, SRE telemetry tables, and recent audit tickers, with `--breakdown` for publisher domain trust bands and content category distributions, `--watch` for continuous live terminal monitoring, and `--json` for machine-readable JSON exports.
  - **Textual TUI Workstation Telemetry**: Integrated real-time node activity, BitTorrent compute savings odometers, and SRE percentile gauges into the full-screen terminal IDE.
  - **FastMCP 2.0 & REST Protocol Parity**: Registered FastMCP tool `credence_get_mesh_stats` and resource `credence://mesh/stats`, alongside REST routes `GET /api/v1/mesh/stats` and `GET /api/mesh/stats`.
  - **New Blueprint & Sovereign Engineering Essay**:
    - **Technical Blueprint (`docs/blueprints/node-and-mesh-telemetry-dashboard.md`)**: Complete architectural specification for node operator observability, metric aggregation formulas, and zero-build web dashboards.
    - **Engineering Essay (`blog/real-time-mesh-observability.md`)**: Sovereign design philosophy for observing decentralized epistemic swarms without centralized cloud loggers or SaaS telemetry.
  - **Automated Test Gate (`tests/test_dashboard.py`)**: 100% automated test coverage across metric aggregations, REST API schemas, FastMCP tool/resource serialization, CLI execution, and zero-npm web asset integrity.

### Performance & Compute Plane
- **Cloud Run Scale-to-Zero Container Cold Start Optimization (81.2% Faster)**:
  - **Dynamic Startup CPU Boost (`startup_cpu_boost = true`)**: Enabled Google Cloud Run v2 Startup CPU Boost to allocate 2–4 vCPUs during container boot, halving CPU-bound CPython AST parsing and module import evaluation at $0.00 idle cost.
  - **Direct Virtualenv Execution**: Eliminated Poetry CLI process wrapper overhead (~1,000ms) by putting `/app/.venv/bin` in `PATH` and invoking `credence serve` directly.
  - **Build-Time Bytecode Precompilation (`compileall`)**: Precompiled all `.py` files to `.pyc` during Docker build and removed `PYTHONDONTWRITEBYTECODE=1` in production container images to eliminate runtime AST compilation.
  - **Dynamic Lazy Import Deferral**: Deferred top-level imports of heavy scraping and reasoning subtrees (`trafilatura`, `dateparser`, `playwright`, `DualCaptureResult`, `ExtractedContent`, `audit_url`, `evaluate_snapshot`, `BayesianConsensusAggregator`) into tool handlers, dropping core server module import latency by 49% (from 2,860ms to 1,460ms).
  - **Aggressive HTTP Readiness Probing**: Configured 2-second HTTP probe against `/health` with a 1-second initial delay, cutting probe detection lag from up to 10s down to ~1.5–2.0s.
  - **Execution Environment Gen 2**: Enforced Second Generation execution environment for dedicated Linux kernel performance and faster filesystem paging.

### Documentation & User Experience
- **Collapsible Sidebar Navigation (`credence-docs`)**:
  - Upgraded documentation portal navigation to semantic HTML5 `<details class="sidebar-group">` with custom animated chevrons, category item count badges, and `localStorage` state persistence across the 15 categories and 84 documents.
  - Added smart active auto-expansion: automatically expands the category containing the current document while keeping others neatly tucked.
  - Added intelligent search expansion: typing in `#doc-search` automatically reveals all matching categories and collapses non-matching ones.
  - Added a "Toggle All" quick toolbar button for expanding or collapsing all categories with one click.
- **Documentation Freshness Audit & Version Provenance Badges**:
  - Audited all 107 Markdown documents in `docs/` and `blog/` to ensure zero obsolete flags, model names, or deprecated commands.
  - Enriched all documentation frontmatter with `since_version`, `verified_version: "v1.15.0"`, and `last_verified: "2026-08-19"`.
  - Added visual provenance badges to `.doc-metadata-bar` in `app.js` and `styles.css` rendering glowing `✅ Verified in v1.15.0` and `📦 Added in vX.X.X` tags with audit date tooltips.
  - Added automated test assertion in `test_docs_integrity.py` (`test_all_markdown_files_valid_frontmatter`) to ensure all future documentation maintains `since_version` and `verified_version` fields.
- **New Operational Blueprints & Engineering Essays**:
  - **Cloud Run Scale-to-Zero Blueprint (`docs/blueprints/cloudrun-scale-to-zero-cold-start-optimization.md`)**: Comprehensive technical guide detailing the 5-pillar serverless cold start framework, microVM allocation, import graphs, and performance metrics.
  - **Taming the 10-Second Cold Start Essay (`blog/taming-the-10-second-cold-start-scale-to-zero.md`)**: Forensic teardown of Python serverless boot bottlenecks, unmasking the silent Poetry tax, and unlocking sub-2.5s scale-to-zero cold starts.
  - Updated `deployment-cloudrun.md`, `topic-index.md`, and `cloudrun-ops` operational skill.

### Knowledge Governance & Invariant Scalability Architecture
- **3-Tier Invariant Scalability Framework**:
  - Restructured `AGENTS.md` into high-density **Tier 0 Universal Core Invariants (P0 Non-Negotiables)** (<800 tokens, 62% token reduction), eliminating cognitive oatmeal and attention dilution.
  - Stratified subsystem-specific runbooks into **Tier 1 Progressive Subsystem Skills** (`.agents/skills/`), loading playbooks dynamically on-demand.
  - Shifted mechanical syntax, version parity, and formatting rules into **Tier 2 Shift-Left Automated Integrity Tests** (`tests/governance/test_docs_integrity.py`), executing in <0.3s during `just check`.
  - Maintained canonical reference catalog and mathematical proofs in **Tier 3 Reference Specifications** (`docs/invariants.md`).
- **New Blueprint & Engineering Essay**:
  - **Invariant Scalability Blueprint (`docs/blueprints/invariant-scalability-and-knowledge-governance.md`)**: Architectural blueprint detailing the 3-tier hierarchy, cognitive failure modes of flat rulebooks, and token budget governance.
  - **Scaling Invariants Without Prompt Bloat Essay (`blog/scaling-system-invariants-without-prompt-bloat.md`)**: Engineering essay exploring attention dilution in AI coding agents and shift-left deterministic test gates.
  - Updated `AGENTS.md` across all 4 ecosystem repositories, `.agents/skills/knowledge-governance/SKILL.md`, and master `docs/topic-index.md`.

## [1.14.1] - 2026-08-19

### Added
- **New Showcase Articles & Operational Handbooks**:
  - **CI/CD Acceleration Post-Mortem (`blog/from-860mb-to-2mb-sub-40s-cicd-pipeline.md`)**: Forensic breakdown of unmocked socket timeouts, 99.7% build upload reduction, and `pytest-xdist` parallelization.
  - **Pipeline & Build Optimization Handbook (`docs/operations/pipeline-and-build-optimization.md`)**: Comprehensive operational reference for workstation tuning, Docker BuildKit caching, and Cloud Build concurrency.
  - **The 3-Plane Sovereign Architecture (`blog/the-three-plane-architecture.md`)**: In-depth essay on decoupling Cloudflare Edge (zero-npm), Cloud Run Compute (scale-to-zero), and Terraform Infrastructure for $0.00 idle cost.
  - **Swarm Rendezvous Hashing (`docs/mesh-engineering/rendezvous-hashing-feed-partitioning.md`)**: Mathematical and protocol guide to Highest Random Weight (HRW) Rendezvous Hashing (`compute_feed_affinity`) and 92.3% compute savings.
  - **Zero-Touch Node Germination (`docs/protocols/zero-touch-germination-and-swarm-ignition.md`)**: Autonomous node lifecycle, Ed25519 identity minting, genesis inoculation at $0.00 token cost, and burst auditing.
  - **DEI & Sourcing Forensics Blueprint (`docs/blueprints/domain-epistemic-index-and-sourcing-forensics.md`)**: Mathematical formulas for composite $DEI$, 5 standardized Trust Bands, and 4 Forensic Sourcing Ratios ($R_{\text{byline}}$, $R_{\text{single}}$, $R_{\text{COI}}$, $ASI$).
- **Search Registry & Topic Index Synchronization**:
  - Registered all new guides in `DOCS_REGISTRY` and `BLOG_REGISTRY` in `app.js` with comprehensive keyword arrays for instant `/` search.
  - Synchronized master `docs/topic-index.md` and `docs/sitemap.md` across the ecosystem.
- **Knowledge Governance & System Invariants**:
  - Added semantic version tag verification invariant, build context payload exclusion invariant (<5MB), and shell pipefail stream safety invariants to `AGENTS.md` and `.agents/skills/cloudrun-ops/SKILL.md`.

## [1.14.0] - 2026-08-19

### Optimized & Accelerated
- **Ecosystem CI/CD & Pipeline Acceleration (Lint ➔ Test ➔ Build ➔ Deploy)**:
  - **Pytest Parallelization (`pytest-xdist`)**: Integrated `pytest -n auto` to execute hermetic unit tests concurrently across CPU cores, reducing test suite duration by **65%** (from 81s down to 28s).
  - **Feed Pre-Flight Network Timeout Elimination**: Mocked `fetch_and_parse_feed` in CLI test suites to remove an unmocked 10.7-second live HTTP socket timeout.
  - **Concurrent Mesh Cluster Lifecycle**: Replaced sequential relay lifecycle loops with `asyncio.gather` for parallel WebSocket server startup and teardown.
  - **Build Context & Upload Reduction (99.4% lighter)**: Configured `.dockerignore` and `.gcloudignore` to drop upload payload and Docker build context from **861 MB down to 2.1 MB**.
  - **Lean Production Containers**: Configured `Dockerfile` to build runtime containers using `poetry install --without dev` and BuildKit cache mounts.
  - **Concurrent Cloud Build & CI/CD**: Parallelized quality and test gates in `cloudbuild.yaml` with `waitFor: ['-']`, pruned unneeded Playwright browser downloads from unit CI jobs, and optimized `just tf validate` with cached `.terraform` state inspection.

## [1.13.0] - 2026-08-19

### Added
- **Ecosystem Master Sitemap (`docs/sitemap.md`)**:
  - Comprehensive visual and categorical directory indexing all 5 sovereign domains (`credence.run`, `docs.credence.run`, `blog.credence.run`, `credence.report`, `credence.nexus`, `credence.foundation`), 12 zero-build interactive playgrounds, 38 system invariants, 17 investigative essays, and 72 documentation guides.
  - Registered in `DOCS_REGISTRY` in `app.js` with instant search keywords and Mermaid ecosystem relationship map.
- **Cross-Domain Unified Header Navigation (`.credence-nav`)**:
  - Harmonized navigation header across all 5 domains with instant links to Home, Docs, Playgrounds, Blog, Reports, Nexus, Foundation, Sitemap, and GitHub.
- **Rich 4-Column Ecosystem Footer (`.credence-footer`)**:
  - Implemented 4-column structured footer layout (Sovereign Domains, Interactive & Tools, Knowledge & Proofs, Governance & Source) across all 5 domain web entrypoints and dynamically appended to documentation articles.
- **Automated Regression Prevention Suites**:
  - Added `test_sitemap_integrity_and_route_coverage` in `test_docs_integrity.py` to assert 100% sitemap route coverage.
  - Added `test_cross_domain_consistent_navigation_and_footers` in `test_docs_rendering.py` to audit live header navigation, footer structure, and static domain templates.

## [1.12.5] - 2026-08-19

### Changed
- **Taxonomy Rule Explorer Redesign & Complete Rule Catalog**:
  - Replaced the cramped, dual-scrolling table in Widget 6 of `docs/playground.md` with an expansive, responsive **Rule Card List** adhering to The Invariant Bible (Zero Scrollbars & Natural Document Flow).
  - Expanded the rule database from 9 mock samples to all **46 authentic taxonomy rules** across SPJ Journalistic Ethics (12), IEP Logical Fallacies (21), Deceptive UI Patterns (9), Financial Disclosures (1), Medical Claims (1), Election Integrity (1), and Governance Conflicts (1).
  - Added multi-dimensional filtering (Catalog Chips + Severity Dropdown + Real-Time Search) with 8-card pagination and 1-click canonical URI copying.
  - Replaced `<textarea readonly>` in Widget 11 (ClaimReview Generator) with an auto-height preformatted `<pre>` container.

## [1.12.4] - 2026-08-19

### Fixed
- **Inline HTML Tag Preservation in Markdown Parser**:
  - Enhanced `formatInline` in `app.js` to mask and preserve valid inline HTML tags (`<a>`, `<span>`, `<code>`, `<mark>`, etc.) before HTML entity escaping, preventing literal tag leaks in custom callout boxes (e.g. `<a href="...">` and `<code>` in the live verification channels card).
  - Formatted live verification link channels in `blog/conflict-of-pun-terest.md` as clean single-line blocks.
  - Added regression test `test_no_raw_html_tag_leaks` targeting `blog/conflict-of-pun-terest` and verifying zero leaked `&lt;a href` tags.

## [1.12.3] - 2026-08-18

### Fixed
- **Balanced-Brace LaTeX Parser & Full Symbol Expansion**:
  - Replaced regular expression-based fraction matching in `formatMath` (`app.js`) with an iterative balanced-brace recursive parser, properly handling nested subscripts (e.g. `\frac{N_{named}}{N_{total}}` $\to$ `(N₍named₎ / N₍total₎)`).
  - Added support for `\mathbb{R}` ($\to \mathbb{R}$), `\mathbb{I}` ($\to \mathbb{I}$), `\min`, `\max`, `\tau`, `\leftarrow`, `\rightarrow`, `\leftrightarrow`, `\parallel` ($\to \parallel$), `\overline`, and `\pmod`.
  - Added escaped curly set braces (`\{...\} ` $\to$ `{...}`) and graceful fallback filtering for any unknown raw LaTeX backslashes.
  - Verified site-wide zero math errors across all 98 documentation pages in headless Chromium via Playwright.
- **Zero Scrollbars on Attestation Receipts**:
  - Replaced the scrollable `<textarea>` with an auto-height preformatted `<pre>` element for canonical RFC 8785 attestation JSON receipts.

## [1.12.2] - 2026-08-18

### Changed
- **Eliminated Nested Vertical Scrollbars & Enhanced Document Layout**:
  - Restructured `blog/conflict-of-pun-terest.md` to follow a clean, human-first progression from high-level civic context and aggregate DEI profile up front down to deep-dive forensic pillar evidence and interactive simulators.
  - Removed cramped `max-height: 560px` and inner vertical scrolling from `.article-preview-pane` in `styles.css` so DOM article previews expand naturally.
  - Replaced the fixed raw attestation receipt textarea with an expandable `<details>` accordion section, preventing multi-scrollbar clutter in the forensic workbench.
- **Enhanced Zero-Build Mathematical Typography & LaTeX Parser**:
  - Expanded `formatMath` in `app.js` with operators and formatting cleanups (`\cdot`, `\land`, `\lor`, `\implies`, `\iff`, `\quad`, `\qquad`, `\sqrt`, `\bar`, `\hat`, `\mathbf`, `\mathrm`, `\subset`, `\subseteq`, `\forall`, `\exists`, `\infty`).
  - Simplified and standardized mathematical formulas for the Domain Epistemic Index ($DEI$) and Sourcing Ratios ($R_{\text{byline}}$, $R_{\text{COI}}$, $ASI$, $R_{\text{single}}$) with full variable definitions.

## [1.12.1] - 2026-08-18

### Added
- **Rich Interactive Publisher Analytics Dashboard**:
  - Replaced static ASCII formatting with a high-contrast, responsive glassmorphic publisher profile card on `blog.credence.run` and `docs.credence.run`.
  - Added dual-mode tab switcher toggling seamlessly between **Visual Dashboard** and **Raw Canonical ASCII / JSON** views.
  - Added visual Domain Epistemic Index (DEI) score meter with interactive 4-zone spectrum track and real-time position marker.
  - Added interactive progress meters for the 4 primary forensic ratios: Byline Transparency ($R_{\text{byline}}$), Single-Source Blotter Reliance ($R_{\text{single}}$), Conflict of Interest Exposure ($R_{\text{COI}}$), and Advertorial Separation Index ($ASI$).
  - Added interactive codified rule violation rows for `SPJ-3.3`, `AST-1.1`, `SPJ-3.1`, `DEC-1.4`, and `SPJ-1.1` with frequency badges and direct catalog links.
- **Exhaustive Epistemic Data Interpretation Guide**:
  - Added comprehensive educational section *"How to Read & Interpret Credence Epistemic Data"* explaining structural journalistic ethics vs. binary fact-checking.
  - Detailed mathematical derivations and real-world interpretations of the Domain Epistemic Index (DEI), trust bands, and forensic sourcing ratios.
  - Clarified Suspicion Score calibration ($S \in [0, 100]$) and the Zero-Hallucination Grounding Invariant ($G=1.00$) with exact DOM quotation proofs.
- **Live Continuous Monitoring & Anti-Cherry-Picking Channels**:
  - Added live real-time verification section with links to live publisher analytics on `credence.report`, production REST API endpoints (`GET /api/analytics/publisher/inmaricopa.com`), FastMCP dynamic resources (`credence://analytics/publisher/inmaricopa.com`), and CLI verification commands.

## [1.12.0] - 2026-08-18

### Added
- **Aggregate Public Publisher Analytics & Longitudinal Trend Visualization**:
  - Implemented `get_publisher_analytics(session, domain)` and `list_all_publishers_summary(session)` in `credence/subjects/analytics.py`.
  - Added composite **Domain Epistemic Index ($DEI$)**, 5 standardized Trust Bands (`HIGH_INTEGRITY`, `RELIABLE`, `MIXED`, `POOR`, `DECEPTIVE`), and **Forensic Sourcing Ratios**:
    - **Byline Transparency Ratio ($R_{\text{byline}}$)**: Proportion of published articles containing verified human bylines.
    - **Single-Source Reliance Ratio ($R_{\text{single}}$)**: Frequency of articles relying on a single uncorroborated press release (`SPJ-1.1`, `SPJ-1.2`).
    - **Conflict Disclosure Rate ($R_{\text{COI}}$)**: Rate of explicit conflict of interest disclosures for municipal/commercial coverage (`SPJ-3.1`, `SPJ-3.2`).
    - **Advertorial Separation Index ($ASI$)**: Separation metric isolating disguised native advertorials (`SPJ-3.3`, `DEC-1.4`, `AST-1.1`).
  - Added monthly longitudinal trend buckets (`period_label`, `audits_count`, `avg_suspicion`, `avg_dei`, `violations_count`).
- **Universal 4-Way Interface Parity for Publisher Analytics**:
  - **FastMCP 2.0 Tools & Resources**: Added tool `credence_get_publisher_analytics` and live resources `credence://analytics/publishers` and `credence://analytics/publisher/{domain}`.
  - **Starlette REST API Gateway**: Added endpoints `GET /api/analytics/publishers` and `GET /api/analytics/publisher/{domain:path}` with CORS support.
  - **CLI Workstation**: Added `credence rankings outlet <domain>` terminal dashboard and `credence export-analytics <domain> --format [json|csv] -o <file>`.
  - **Zero-Build Web UI**: Added interactive **Publisher Analytics & Trends** tab on `credence.report/viewer.html` with zero-build inline SVG trendline charts and 1-click clipboard export.
- **InMaricopa Exurban Civic News Monopoly Case Study & Interactive Forensics Workbench**:
  - Sowed `https://inmaricopa.com/feed/` into preset feed catalogs (`PRESET_FEED_CATALOGS["regional-civic"]`).
  - Created hermetic benchmark test suite `tests/test_inmaricopa_casestudy.py` validating the 4 forensic case study pillars ($R_{\text{COI}}$, $ASI$, $R_{\text{multi-source}}$, and $DEI$).
  - Published editorial investigative whitepaper `blog/conflict-of-pun-terest.md` (*"Conflict of Pun-terest: 347 Reasons Why Maricopa's Publisher-Politician Problem Fails the Epistemic Smell Test"*).
  - Embedded **Interactive Forensic Epistemic Workbench** with 5 real article presets, clickable verbatim grounding highlights, dynamic reform simulator sliders, and RFC 8785 Ed25519 canonical receipt downloads.
- **Sovereign Blog Categorization & Prominent Playgrounds**:
  - Reorganized sovereign blog into 4 distinct thematic tracks (*Investigative Case Studies & Field Forensics*, *Consensus Mathematics & Game Theory*, *Agentic Architecture & Sovereign AI*, and *Homelab Ops & Infrastructure*).
  - Promoted *Conflict of Pun-terest* to the pinned #1 featured landing dispatch on `blog.credence.run`.
  - Surfaced *Interactive Playgrounds* prominently across docs navigation, sidebar, topic index, and landing pages.

## [1.11.0] - 2026-08-18

### Added
- **Interactive Zero-Build Playground Overhaul (12 Live Simulators)**:
  - Expanded in-browser zero-build simulator suite to 12 fully interactive tools running 100% client-side with zero backend dependencies:
    - **4 New Interactive Simulators**:
      - *The Galileo Rule Consensus Engine Simulator*: Interactive Sybil cartel defense demonstrating how domain-weighted medians and $G=1.00$ grounded evidence protect consensus truth against ungrounded bot swarms.
      - *In-Browser Epistemic Heuristic Text Scanner*: Live headline and copy parser that detects clickbait hooks, ungrounded superlatives, fake urgency, and weasel attributions in real time with color-coded highlighted spans.
      - *Schema.org `ClaimReview` & RFC 8785 Receipt Generator*: Live form outputting Google Search-ready ClaimReview JSON-LD and signed `.credence.json` canonical envelopes with 1-click clipboard copy and file download.
      - *Token Governor & 30% Headroom Circuit Breaker*: Interactive quota gauge simulating token burn and visual state transitions into `$0.00` offline heuristic preservation mode.
    - **Upgraded & Polished Existing Widgets (1–8)**:
      - *13-Node Mesh Gossip*: Clickable nodes with real-time **Node Inspector Card** ($Q_i$, peer link topology).
      - *SimHash-64 & Bit-Diff Matrix*: Graphical **64-Bit Differential Grid** rendering 64 color-coded tiles (green for match, red for flip) with 3 scenario presets.
      - *Verbatim Grounding Tester ($G=1.00$)*: Live DOM text preview highlighting matching substrings in glowing cyan, with an "Inject Paraphrase" test button.
      - *Saturation Curve Calculator*: Interactive **SVG Calibration Curve Plot** ($y = 100(1-e^{-x/12})$) with crosshairs dynamically tracking slider adjustments.
      - *WebCrypto Verifier*: Added "Tamper Payload" button to demonstrate instant cryptographic signature rejection.
      - *Taxonomy Explorer*: Added domain filter chips (`All`, `SPJ Journalism`, `IEP Fallacies`, `Deceptive UI`, `Domain Specific`).
      - *Multi-Model Comparator*: Added adjustable Thinking Token Budget slider (0 to 16,384 tokens).
      - *Feed Sifter Simulator*: Added "Investigative Feed" vs "Astroturfing Pivot ($H < 0.30$)" presets with immediate quarantine alerts.
- **Documentation Progressive Disclosure & Anti-Firehose Architecture**:
  - Completely redesigned `credence.run` web landing page and `credence/README.md` to eliminate cognitive overload, Greek formula firehoses ($Q_i, E_i$), and internal enum constants on first-contact surfaces.
  - Introduced human-first value propositions, 30-second interactive terminal quickstarts, and plain-English explanations of the 4 Pillars of Grounded Truth.
  - Overhauled documentation gateway (`docs/intro.md`) with a "Choose Your Path" matrix and streamlined 3-step quickstart (`docs/quickstart.md`).
- **Master Concept Directory & Topic Index ("No Marble Left in the Oatmeal")**:
  - Published master Topic Index & Quick Reference cheat sheet (`docs/topic-index.md`) categorizing all CLI subcommands, configuration settings, AI integration configs, cost profiles, taxonomy catalogs, math proofs, and self-hosting runbooks.
  - Added "Next Steps & Related Marbles" cross-navigation footers across core documentation pages.
- **Client-Side Multi-Term Search Engine in `app.js`**:
  - Added rich `keywords` and 1-line `desc` metadata to every registered guide in `DOCS_REGISTRY`.
  - Upgraded `setupSearch()` to search across titles, descriptions, categories, and keywords simultaneously with multi-term query matching and automatic suppression of empty category headers.
- **Knowledge Governance & System Invariants**:
  - Added the **Documentation Progressive Disclosure & Search Indexing (Anti-Firehose & Anti-Oatmeal)** Invariant to `AGENTS.md` across all 4 ecosystem repositories.
  - Expanded `knowledge-governance/SKILL.md` with the 5-level progressive disclosure hierarchy and concept searchability checklist.

## [1.10.0] - 2026-08-18

### Added
- **Dual-Tier SRE Observability & Discord Webhook Integration**:
  - Implemented the **"Guy in His Basement" Easy Mode** (`monitoring_tier = "simple"`, default):
    - 3 Essential Failure Guardrails: Service Outage (global HTTP `/health` uptime probe), 5xx Error Spikes ($>5$ in 5m), and Container Memory Pressure ($>85\%$ RAM).
    - First-class Discord & Powercord incoming webhook integration (`discord_webhook_url`) using native GCP `webhook_tokenauth` channels.
    - Automated budget alert integration at 50%, 80%, and 100% of the $15.00/mo cap.
  - Implemented the **Advanced Production Tier** (`monitoring_tier = "advanced"`):
    - Log-based error metric (`credence_error_logs`), P95 request latency degradation alert ($>5000\text{ms}$), CPU saturation alert ($>90\%$), and Cloud Scheduler feed publisher failure monitor.
  - Upgraded SRE Telemetry Dashboard with multi-chart visual grid.
- **Interface Telemetry Loopback Protocol (ITLP-v1)**:
  - Added thread-safe in-memory `ServerTelemetryTracker` aggregating rolling 5-minute request distributions (Total, 2xx, 3xx, 4xx, 5xx), memory consumption (`resource.getrusage`), and latency percentiles.
  - Added Starlette `TelemetryMiddleware` and enriched `/health` and `/api/health` REST endpoints with real-time telemetry and active alert diagnostics.
  - Added FastMCP 2.0 tool `credence_get_health_status` and resource `credence://node/health` for agent self-awareness.
  - Added Terminal CLI commands `credence health` and `credence alerts` with Rich diagnostic panels.
  - Upgraded Textual TUI with live Header Alert Status Badge (`🟢 Healthy` / `🟡 High Memory` / `🔴 ⚠️ 5xx Spike Detected`) and dedicated `🚨 Ops & Alerts` tab (Key `8`).
- **Comprehensive Documentation & Published Articles**:
  - Featured Blog Essay: *"Interface Telemetry Loopback: Closing the Circuit Between Cloud SRE, Local TUIs, and AI Agents"*.
  - Blog Essay: *"Basement Ops: Zero-Bloat Cloud Monitoring, Discord Webhooks & TUI Telemetry for Sovereign Nodes"*.
  - Protocol Specification: `ITLP-v1` (*Interface Telemetry Loopback Protocol*).
  - Hands-On Tutorial: `Tutorial 13: Dual-Tier Cloud Monitoring, Discord Webhooks & Interface Telemetry`.
  - Updated GCP Cloud Run Deployment Guides.

## [1.9.0] - 2026-08-18

### Added
- **Two-Phase Epistemic Leaderboard, Sovereign Mesh Merit & Closed-Loop Network Routing**:
  - Implemented **Phase 1 (Sovereign Mesh Node Merit)**:
    - 5-level Epistemic Tier progression (`SPROUT` $\to$ `SIFTER` $\to$ `AUDITOR` $\to$ `SPECIALIST` $\to$ `ROOT_ANCHOR`) rooted in cryptographic merit and empirical domain expertise.
    - 8 cryptographically verifiable Epistemic Merit Badges (`sprout_node`, `sifter_pioneer`, `verified_auditor`, `domain_specialist`, `philanthropic_relay`, `root_seed_candidate`, `galileo_pioneer`, `sybil_shield`).
    - Shields.io-compatible dynamic SVG badge generator (`generate_svg_badge`) and publisher trust badges (`generate_publisher_svg_badge`).
    - 24-hour operator maintenance grace period with smooth half-life uptime decay ($\tau=24\text{h}$).
    - 4-level deterministic tie-breaking (Metric Score $\to$ Tokens Seeded $\to$ First Seen $\to$ Public Key Hex).
    - Multi-category leaderboards (`quality`, `subjects`, `philanthropy`, `galileo`, `teams`).
    - Closed-loop network routing with 4 Traffic Shaping Classes (`FAST_LANE` = 500 msgs/s, `STANDARD` = 50 msgs/s, `CHOKED` = 1 msg/s, `QUARANTINED` = 0 msgs/s).
    - Rate-limiting, /24 subnet clustering to prevent Sybil collusion, and zero-cost attestation caching gate (`should_adopt_attestation`).
  - Implemented **Phase 2 (Global Web Epistemic Intelligence)**:
    - Domain Epistemic Index ($DEI$) calculator with trust banding (`HIGH_INTEGRITY`, `RELIABLE`, `MIXED`, `LOW_INTEGRITY`, `DECEPTIVE`).
    - Domain Rankings: Epistemic Honor Roll (most trusted domains) vs Deception Hotlist (Wall of Shame) vs Astroturf Detection Alerts.
    - Top 10 Violated Rules Aggregator across all audited snapshot violations with representative grounded excerpts.
    - Macro Global Epistemic Weather Barometer and Category Integrity Dials.
    - Community Verification Bounties for breaking and unaudited wire stories.
  - **Universal 4-Surface Integration Parity**:
    - **CLI**: `credence leaderboard`, `credence merit`, `credence badge export`, `credence rankings`, `credence bounties`.
    - **FastMCP 2.0**: 6 tools (`credence_get_leaderboard`, `credence_get_node_merit`, `credence_get_domain_rankings`, `credence_get_taxonomy_analytics`, `credence_get_epistemic_weather`, `credence_get_bounties`) and 7 resources (`credence://leaderboard/...`, `credence://merit/...`, `credence://rankings/...`, `credence://weather/...`, `credence://bounties`).
    - **Textual TUI**: New `🏆 Leaderboard` tab (`tab_leaderboard`) with dual-panel mesh rankings, local merit profile, and unlocked badges.
    - **Zero-Build Web UI**: Interactive multi-tab leaderboards and SVG badge embedder on `credence.nexus`, plus DEI Honor Roll/Wall of Shame on `credence.report`.
    - **Justfile**: Added `just leaderboard`, `just merit`, `just rankings`, `just weather`.
  - **Hermetic Testing**: Added 5 dedicated test suites with 100% network-free pass (`test_merit_edge_cases.py`, `test_merit_and_leaderboards.py`, `test_adversarial_gamification.py`, `test_web_analytics.py`, `test_leaderboard_interfaces.py`).

## [1.8.0] - 2026-08-18

### Added
- **Cloud Run Deployment Hardening, Multi-Plane Operations & Parameterized Justfile**:
  - Refactored `Justfile` into canonical parameterized recipe families (`preflight [tool]`, `test [suite]`, `serve [transport]`, `gcp [action]`, `edge [action]`, `pipeline [action]`, `tf [action]`, `deploy [target]`) with automated toolchain prerequisites (`(preflight "gcloud")`, `(preflight "wrangler")`, `(preflight "gh")`, `(preflight "terraform")`).
  - Added dedicated Google Cloud Run deployment workflow (`.github/workflows/deploy-backend.yml`) with Workload Identity Federation support, automated health verification, and clear fallback skip notices when secrets are unconfigured.
  - Aligned `cloudbuild.yaml` and Terraform Cloud Run service definitions (`gcr.io/credence-prod-505902/credence-server:latest`) with 1Gi memory limits for headless browser stability.
  - Upgraded lifespan auto-germination in `credence/server/app.py` to non-blocking background execution, ensuring instant sub-100ms HTTP readiness on cold boot.
  - Added high-leverage operator workflows: `just check` (6-step pre-commit QA gate in <90s), `just ignite` (zero-touch dev onboarding), `just doctor` (multi-plane health diagnostic across Agent, Compute, Edge, and Infra planes), and `just gcp probe` / `just gcp germinate`.
  - Upgraded Cloud Run deployment to live serving revision `00005-dn7` with 100% green health probes and remote Miracle-Gro germination verification.
- **Knowledge Governance & Progressive Skills Architecture (`/remember`)**:
  - Implemented `knowledge-governance` skill (`.agents/skills/knowledge-governance/SKILL.md`) enforcing the 4-tier knowledge taxonomy and preventing attention dilution in `AGENTS.md`.
  - Implemented `cloudrun-ops` skill (`.agents/skills/cloudrun-ops/SKILL.md`) extracting multi-step GCP Cloud Run deployment and rollback runbooks into on-demand progressive disclosure.
  - Pruned and distilled `AGENTS.md` across all ecosystem repositories into a crisp, high-density invariant contract (<1,000 tokens) with a clean progressive skills index.
  - Updated agent configuration to mandate explicit declaration of the target Semantic Version about to be released when presenting walkthroughs.

## [1.7.0] - 2026-08-18

### Added
- **Automated Textual TUI Vector Exporter & Documentation Integration**:
  - Built automated headless SVG export engine (`tools/export_tui_assets.py` & `just generate-tui-assets`) generating 11 vector terminal captures across all 7 tabs, modal dialogs, and 3 view modes (`Rich`, `Compact`, `Raw JSON`).
  - Added native zero-build Markdown `![alt](url)` image parser in `app.js` and responsive elevated styling in `styles.css`.
  - Upgraded all 4 feature walkthroughs (`01-auditing-webpages-and-text.md`, `02-zero-trust-feed-sifting.md`, `03-p2p-mesh-consensus.md`, `04-morning-digest-briefings.md`) with rich **📟 Textual TUI Workstation** tabs, step-by-step keybinding instructions, and embedded vector SVGs.
  - Completely overhauled the TUI Workstation Deep Dive guide (`docs/integrations/tui-workstation.md`) with layout anatomy diagrams, global keybinding tables, and 4-way view mode comparison tabs.
- **Mermaid Diagram Audit, High-Density Replacements & Accessibility Elevation**:
  - Audited all 83 Mermaid diagrams across the ecosystem, pruning 10 low-information/filler flowcharts and replacing them with high-density structured components (Comparison Matrices, Adversarial Threat Cards, Governance Indexes, and Action Tables).
  - Built a framed diagram window display engine (`.mermaid-window`, `.mermaid-window-header`, `.window-dot`) with semantic ARIA roles.
  - Enforced strict **WCAG 2.1 AA/AAA anti-light-on-light contrast rules** (`fill: #f8fafc !important;` on `#0f172a`/`#1e293b` slate with amber-guarded sequence notes).
  - Added accessible 2px offset `:focus-visible` glow rings across all interactive controls.

## [1.6.0] - 2026-08-18

### Added
- **Autonomous Node Germination & Miracle-Gro Ignition Engine (`credence/germinate.py`)**:
  - Implemented `credence germinate` (and `just germinate`) providing a 5-step rapid node ignition lifecycle:
    - **Phase 1: Epistemic Genesis**: Verifies or generates local Ed25519 identity keypair.
    - **Phase 2: Peer Mesh Inoculation**: Imports signed Genesis seed attestations (`genesis_attestations.json`) with Ed25519 signature and taxonomy verification at **$0.00 token cost**.
    - **Phase 3: Soil Preparation**: Sows 24 preset categorized feed subscriptions across 4 tiers with Rendezvous hashing affinity.
    - **Phase 4: Miracle-Gro Sifting Burst**: Evaluates novel articles and produces signed local attestations within governor headroom limits.
    - Phase 5: Web Hydration: Auto-exports `reports.json` for immediate Zero-Build Web UI parity.
  - Added dedicated CLI command with botanical Rich progress tree rendering (`🌱`, `🔑`, `🌐`, `💧`, `⚡`, `🌳`) and telemetry summary table.
  - Added Starlette `POST /api/germinate` REST API endpoint and zero-touch background auto-germination on blank node startup.
  - Added Genesis Attestation Pack (`web/credence.nexus/genesis_attestations.json`).
  - Added hermetic unit test suite (`tests/test_germinate.py`).
- **Swarm Rendezvous Partitioning & 13-Node Mesh Hardening**:
  - Implemented Highest Random Weight (HRW) feed affinity sorting (`compute_feed_affinity`) in Miracle-Gro burst, preventing swarm dogpiling across concurrent nodes.
  - Implemented atomic commit/rollback sub-transactions in seeding and Genesis inoculation, eliminating multi-node database race conditions.
  - Added `test_13_node_concurrent_swarm_germination_and_mesh_cross_adoption` to `tests/integration/test_mesh_cluster_gossip.py`.
- **New Documentation & Sovereign Dispatches**:
  - **Engineering Guide**: `docs/mesh-engineering/featherweight-swarm-testing.md` (Low-resource 13-node simulation in <150MB RAM).
  - **Blog Dispatch**: `blog/testing-13-node-swarms-on-a-raspberry-pi.md` (The Featherweight Mesh Architecture on edge hardware).
  - **Tutorial 11**: `docs/tutorials/11-autonomous-node-germination-and-swarm-ignition.md` (Hands-on cold-start guide).
  - **Blog Dispatch**: `blog/miracle-gro-for-truth-nodes.md` (Architectural essay on solving the Cold-Start Ghost Town problem).
  - **Protocol Specification**: `docs/protocols/node-germination-lifecycle.md` (Formal mathematical specification of 5-phase germination & HRW partitioning).
- **Unified CI/CD Deployment Pipeline & CLI Visibility**:
  - Added automated Cloudflare Worker Edge deployment workflow (`.github/workflows/deploy-edge.yml`) on push to `main` (`web/**`).
  - Added single-command deployment recipes in `Justfile`: `just deploy-edge`, `just deploy-backend`, and `just deploy-all`.
  - Added terminal-native pipeline and edge observability recipes: `just pipeline-status`, `just pipeline-watch`, `just edge-status`, `just edge-logs`, and `just edge-login`.
  - Formalized the 3 Delivery Planes (Edge Plane, Compute Plane, Infra Plane) in documentation and ecosystem invariants (`AGENTS.md`).

## [1.5.2] - 2026-08-18

### Added
- **Autonomous Epistemic Feed Sifter & Real-Time Ingestion Bridge**:
  - **Live Feed Ingestion Execution (`credence/feeds/worker.py`)**:
    - Wired novel article discovery directly to `audit_url` evaluation pipeline, creating `SnapshotRecord`, `AuditRecord`, and `ViolationRecord` entities in SQLite upon discovery.
    - Added auto-bootstrapping of preset feed subscriptions if subscription catalog is empty.
  - **Unified Starlette Server with REST API Gateway (`credence/server/app.py` & `credence/cli/main.py`)**:
    - Expanded server runtime to combine FastMCP 2.0 SSE transport with Starlette REST API endpoints:
      - `GET /health` & `GET /api/health`: Service health and version status.
      - `GET /api/reports`: Paginated, categorized query endpoint (`recent`, `best`, `worst`, `satire`, `random`).
      - `GET /api/reports/{identifier}`: Reconstitutes full `AuditReport` entity with snapshot metadata and itemized violations from SQLite.
      - `POST /api/audit`: Live on-demand evaluation endpoint for arbitrary target URLs.
      - `GET /api/sifter/status`: Real-time telemetry on active feed subscriptions, discovered articles, audited counts, and token savings.
      - `POST /api/sifter/cycle`: Trigger immediate sifting pass.
      - `GET /api/feeds/stream`: Stream recent discovered feed items.
    - Added `--sifter` flag to `credence serve` and ASGI lifespan management for background `SifterDaemon`.
    - Added `--once` flag to `credence sifter` for single-cycle execution in cron or batch environments.
    - Added `credence export-catalog` CLI subcommand exporting SQLite database state to static `reports.json` catalog.
  - **Cloudflare Worker Edge Router REST Proxying (`web/_worker.js`)**:
    - Added transparent reverse proxying for `/api/*` and `/health` requests across all hosted domains to Google Cloud Run backend with full CORS headers.
  - **Zero-Build Web UI Dynamic Auto-Discovery (`credence.report/viewer.html` & `index.html`)**:
    - Implemented dynamic API base detection auto-switching between local `http://localhost:8000` during local development and `/api` on production.
    - Added async dynamic corpus fetching from `/api/reports`, falling back gracefully to static `reports.json` and embedded scenarios.
    - Connected live on-demand URL auditing directly in search/inspect inputs with animated status feedback.
    - Added live feed audits stream container to `index.html`.
  - **Zero-GCP Portability & Seed Automation**:
    - Added `just seed-reports`, `just serve-sifter`, `just sifter-once`, and `just export-catalog` recipes.
    - Documented 100% self-hosted, air-gapped local execution without commercial cloud lock-in in `docs/portability/multi-cloud-deployment.md`.

## [1.5.1] - 2026-08-18

### Added
- **Multi-Display Mode Switcher & Machine-Ingestible Options across 4 Interfaces**:
  - **Zero-Build Web UI (`credence.report/viewer.html`)**:
    - Implemented 3-way Display Mode Switcher (`[🧠 Human]`, `[⚡ Compact]`, `[🤖 Machine (JSON)]`) with URL query parameter sync (`?view=human|compact|raw`).
    - Added `[⚡ Compact]` view: dense single-screen epistemic breakdown with quick-scan verdict and tabular findings.
    - Added `[🤖 Machine (JSON)]` view: full-width canonical RFC 8785 JSON inspector with pretty/minified formatting toggle and 1-click cURL API snippet.
    - Embedded dynamic Schema.org `ClaimReview` JSON-LD into DOM `<head>` on every report render for autonomous AI agent scraping and search engine crawler ingestion.
  - **Rich Terminal CLI (`credence/cli/main.py`)**:
    - Added universal `--format {human,compact,json,ndjson,tsv}` flag across `credence audit`, `credence lookup`, and `credence report`.
    - Compact format outputs concise score, density, confidence, and single-line findings; NDJSON outputs newline-delimited JSON stream; TSV outputs tab-separated tabular data for pipeline scripting.
  - **FastMCP 2.0 Server (`credence/server/app.py`)**:
    - Added `credence://reports/{identifier}/compact` resource providing token-efficient LLM briefings.
    - Added `credence://reports/{identifier}/raw` resource returning raw signed RFC 8785 JSON attestations.
    - Enhanced `credence_get_audit` tool with `format` parameter supporting `human`, `compact`, `json`, `ndjson`, and `tsv`.
  - **Textual TUI Workstation (`credence/tui/app.py`)**:
    - Added `v` keyboard shortcut to cycle live inspector view modes between Rich Human Executive Briefing, Compact Dense Summary, and Raw JSON Attestation.
- **Categorical Epistemic Audit Discovery & Stream Explorer**:
  - **Zero-Build Web UI (`credence.report/index.html` & `viewer.html`)**:
    - Added Quick Discovery Toolbar with filter pills (`Recent`, `Surprise Me (Random)`, `Top Clean 0–15`, `Most Flagged 70+`, `Satire Showcase`).
    - Built slide-down Discovery Drawer (`#discovery-drawer`) rendering category cards for 1-click loading without needing a known URL or hash.
  - **Rich Terminal CLI (`credence/cli/main.py`)**:
    - Added `credence report browse [--category {recent,best,worst,satire,random}] [--limit N] [--format FMT] [--open]` subcommand.
    - Added discovery convenience flags to `credence lookup` (`--best`, `--worst`, `--satire`, `--random`).
  - **FastMCP 2.0 Server (`credence/server/app.py`)**:
    - Registered `credence_browse_audits` tool querying SQLite by category with configurable limits and formats.
    - Registered `credence://reports/explore/{category}` streaming resource.
  - **Textual TUI Workstation (`credence/tui/app.py`)**:
    - Added `r` keyboard shortcut to select and load a random audit report from local database history.

### Changed
- **Stacked Share & Export Layout (`credence.report/viewer.html`)**:
  - Replaced cramped 3-column horizontal export grid with full-width vertically stacked cards (`.export-stack`, `.export-card-stacked`) featuring horizontal action headers, 1-click copy buttons, and full-width syntax-highlighted previews for Markdown, RFC 8785 JSON, and SVG Trust Badges.

---

## [1.5.0] - 2026-08-18

### Added
- **Human-Centered Epistemic Report Viewer across 4 Interfaces**:
  - **Zero-Build Web UI (`credence.report/viewer.html`)**:
    - Built interactive in-context reading mode rendering snapshot article prose with color-coded highlight markers (`.hl-ethics`, `.hl-fallacy`, `.hl-deceptive`) and tooltip citations.
    - Added Executive Epistemic Briefing card with plain-English human takeaways and 3-signal indicators (Ethics, Logic, Deceptive Design).
    - Added 5 interactive tabs: Overview & Metrics, In-Context Reading Mode, Itemized Findings (with real-time search & domain filter chips), Cryptographic Proof (W3C WebCrypto Ed25519 validation), and Share & Export (1-click Markdown copier, JSON download, SVG trust badge).
    - Preserved 100% Zero-Build standard (vanilla HTML5, CSS Custom Properties, native ES Modules, zero npm dependencies).
  - **Textual TUI Workstation (`credence/tui/app.py`)**:
    - Built Dual-Pane Inspector Split: left pane for filterable specialist findings table and right pane for in-context cited excerpts, severity badges, and reasoning.
    - Added Executive Summary panel at the top of the inspector with human takeaways.
    - Added live search filter input updating findings dynamically on keystrokes.
    - Added keyboard shortcuts: `o` (open in web browser), `e` (export Markdown report to disk), and `f` (focus filter input).
  - **Rich Terminal CLI (`credence/cli/main.py`)**:
    - Prepend Executive Epistemic Briefing panel and visual Epistemic Trust Dimensions breakdown meters (`[████████████████████] Clean`).
    - Added `--open` browser flag to `credence audit` and `credence lookup` subcommands.
    - Added `credence report view <identifier> [--format {terminal,markdown,json}] [--open]` subcommand.
  - **FastMCP 2.0 Server (`credence/server/app.py`)**:
    - Added `format: str = "json"` (`json`, `markdown`, `human`) parameter to `credence_get_audit`.
    - Registered `credence://reports/{identifier}/human` resource returning conversational Markdown briefings.
    - Registered `explain_audit_report_prompt` prompt template instructing AI agents how to explain audit reports in plain English.
  - **FastMCP Text Evaluation Persistence**:
    - Persisted `SnapshotRecord`, `AuditRecord`, and `ViolationRecord` to SQLite with `text://inline` pseudo-URLs for all text evaluations to ensure cache lookup parity with live URL audits.
  - **Universal Invariant Codification**:
    - Codified *FastMCP Text Evaluation Persistence Invariant* and *Human-First In-Context Report Presentation Invariant* in `AGENTS.md`.

---

## [1.4.0] - 2026-08-18

### Added
- **Reusable Live Rotating & Mutating E2E Test Suite (`just test-live`)**:
  - Implemented `tests/e2e/live_corpus.py` Stratified Master Corpus with deterministic daily seed rotation (`YYYY-MM-DD` / `CREDENCE_LIVE_SEED`) across 5 epistemic categories (Reference, Satire, Wire News, Tech Media, Syndicated RSS).
  - Implemented `tests/e2e/test_live_rotating_suite.py` gauntlet testing CLI live audits, RSS feed quality ($F_j$), real-time dynamic article extraction, FastMCP 2.0 remote SSE tool invocation, and 13-node Watts-Strogatz P2P mesh BitTorrent work-sharing (92.3% compute savings) with Byzantine ungrounded smear slashing.
- **6-Tier Testing Strategy & Verification Architecture Documentation**:
  - Published comprehensive testing guide (`docs/protocols/testing-strategy.md` and `docs/testing-strategy.md`) detailing the 6 verification tiers, isolation guarantees, and operational test recipes.
- **Hands-On Tutorial 10: Running the Reusable Live Rotating E2E & Byzantine Mesh Gauntlet**:
  - Created step-by-step developer tutorial (`docs/tutorials/10-reusable-live-e2e-and-mesh-gauntlet.md`) for operating live seed mutation, dynamic feed sifting, and P2P mesh chaos testing.
- **Editorial Blog Essay: The 6-Tier Verification Pyramid**:
  - Published high-assurance testing essay (`blog/the-six-tier-pyramid-of-decentralized-truth.md`) exploring why static benchmarks fail in AI verification, how deterministic hashing prevents overfitting, and how zero-npm Playwright guarantees multi-decade stability.
- **Anti-Tampering & FastMCP SSE Resilience**:
  - Added anti-tampering assertions ensuring modifying signed audit fields causes Ed25519 verification rejection.
  - Added error-handling verification for invalid tool calls over remote FastMCP 2.0 SSE session streams.

- **Sovereign In-Repo Roadmap & Known Issues Backlog**:
  - Authored `docs/roadmap.md` and published to docs portal (`docs/roadmap.md`), establishing a local, in-tree Markdown source of truth for observed edge cases, live mitigations, and thematic future backlog items for autonomous AI agents.
- **Crawler Resilience & Syndicated Date Parsing**:
  - Added multi-format epoch timestamp fallback (seconds & milliseconds) to `credence/feeds/parser.py` date extraction.
  - Hardened Playwright browser context in `credence/ingestion/snapshot.py` with standard locale and transient network retry fallback.

### Fixed
- **Engine Resilience & Bug Fixes**:
  - Persisted `evaluation_method` in `AuditRecord` SQLModel and added SQLite automatic schema migration in `init_db()`.
  - Refined XML entity expansion regex in `safe_parse_xml` to strictly match `<!DOCTYPE` and `<!ENTITY>` declarations without false-flagging text containing "system".
  - Added `NullPool` and active event loop binding to async SQLite engine to eliminate event loop closure leaks across sequential tests.
  - Converted Playwright live rendering test suite to native `async_playwright` with zero event loop thread pollution.
  - Improved satire detection regexes in `credence/ingestion/extractor.py` to be attribute-order agnostic for modern hydration DOMs.

---

## [1.3.0] - 2026-08-18

### Added
- **36 Invariants Reference Catalog & Deep Linking**:
  - Expanded `docs/invariants.md` to 36 machine-verifiable invariants across 4 pillars with individual DOM IDs (`#invariant-1` to `#invariant-36`) and pillar architecture flowcharts.
  - Implemented sub-anchor routing in `app.js` with smooth auto-scrolling and glowing cyan highlighting.
  - Systematically linked all invariant mentions across all 74 catalog documents.
  - Added automated static integrity tests (`test_all_invariant_link_anchors_exist`) and Playwright browser tests (`test_invariant_deep_linking_and_scrolling`).
- **Rich Frontmatter Metadata & Zero-Build Faceted Search Engine**:
  - Standardized frontmatter metadata schema (`tags`, `interfaces`, `invariants`, `difficulty`, `read_time`).
  - Added interactive top-of-article metadata badge rows for rapid jumping to related interfaces and invariants.
  - Added keyboard search shortcuts (`/` or `Ctrl+K` to focus, `Esc` to clear) and interactive sidebar filter pills (**All**, **Invariants**, **Agentic**, **FastMCP**, **Tutorials**).
- **Dedicated "Agentic Engineering & Antigravity Workflows" Documentation Category**:
  - **[01. Antigravity Pair-Programming](agentic/01-antigravity-pair-programming-paradigm.md)**: Research phase, Planning Mode, background task orchestration, reactive messaging, and "Mk1 Eyeball" human gating.
  - **[02. /learn & Invariant Synthesis](agentic/02-continuous-learning-and-invariant-synthesis.md)**: Codifying post-mortems and edge-case discoveries into machine-verifiable rules in `AGENTS.md` and automated tests.
  - **[03. Hermetic Testing & Zero-npm](agentic/03-hermetic-testing-and-zero-npm-guardrails.md)**: In-memory SQLite fixtures, Playwright DOM/SVG geometry contracts, and Zero-npm longevity.
  - **[04. Multi-Model Pareto & Token Governor](agentic/04-multi-model-pareto-and-token-governance.md)**: Gemini 3.7 Flash 4k thinking token sweet spot ($0.075/1M), 30% offline circuit breakers, and prompt boundary defense.
  - **[05. FastMCP & 4-Way Parity](agentic/05-fastmcp-dual-transport-and-four-way-parity.md)**: Dual stdio/SSE FastMCP 2.0 transports, reverse proxy security, and 4-way synchronous interface parity.
  - **[Blog Essay: Architecting Sovereign AI with Google Antigravity](../blog/architecting-sovereign-ai-with-google-antigravity.md)**: High-assurance agentic engineering narrative.
- **Formalized Milestone Completion & Multi-Repo Git Push Lifecycle**:
  - Codified the 5-step milestone completion protocol: Present Walkthrough $\to$ Request "Mk1 Eyeball" Approval $\to$ Changelog & Version Sync $\to$ Multi-Repo Push (`just push-all`) $\to$ `/learn` Retrospective.

---

## [1.2.0] - 2026-08-18

### Added
- **GCP-Style Tabbed Interface Switching (`:::tabs` / `=== Tab Name`)**:
  - Implemented zero-build, accessible, dark glassmorphism tabbed container components in `app.js` and `styles.css` matching Google Cloud Platform documentation ergonomics.
  - Added semantic WAI-ARIA tab contracts (`role="tablist"`, `role="tab"`, `role="tabpanel"`) and animated active cyan indicator styling.
  - Retained clipboard copy button integration inside individual tabbed code blocks.
- **Global Cross-Document Preference Persistence (`localStorage`)**:
  - Automatically persists user-selected interface modality (**CLI**, **FastMCP 2.0**, **Python SDK**, **Zero-Build Web UI**, or **Textual TUI**) to `localStorage`.
  - As users navigate across documentation and walkthrough pages, matching tab groups automatically switch to the preferred interface with smart fuzzy matching.
- **4 New Comprehensive Feature Walkthrough Articles**:
  - **[Feature Walkthrough 01: Webpage & Prose Epistemic Auditing](walkthroughs/01-auditing-webpages-and-text.md)**: Multi-interface guide for auditing URLs and raw text against SPJ, IEP fallacies, and deceptive UI patterns.
  - **[Feature Walkthrough 02: Zero-Trust Feed Autodiscovery & Sifting](walkthroughs/02-zero-trust-feed-sifting.md)**: End-to-end guide for dynamic feed discovery, pre-flight topic entropy audits, and background sifter daemons.
  - **[Feature Walkthrough 03: P2P Mesh Gossip & Bayesian Consensus](walkthroughs/03-p2p-mesh-consensus.md)**: Complete guide to node identity generation, Watts-Strogatz peering, and Galileo Rule weighted medians.
  - **[Feature Walkthrough 04: Daily Morning Epistemic Briefings](walkthroughs/04-morning-digest-briefings.md)**: Compiling 24-hour executive intelligence briefings, Markdown newsletters, and FastMCP dynamic streams.
- **Documentation-Wide Visual Density & Anti-Wall-of-Text Overhaul**:
  - Added 22 new Mermaid architecture and sequence flowcharts, 18 comparison tables, and 25 styled callouts across 28 articles.
  - 100% of all 68 documentation and blog articles now satisfy the $\ge 2.0$ visuals per 500 words invariant.
- **Automated Tab Persistence & Navigation Regression Tests**:
  - Added `test_tabbed_interface_switching_and_persistence` in `tests/governance/test_docs_rendering.py` validating tab switching, active panel swaps, `localStorage` saves, and multi-page persistence.

---

## [1.1.1] - 2026-08-18

### Added
- **Zero-Build Mermaid.js Engine Integration**: Vendored standalone zero-build Mermaid v10.9.1 engine (`assets/mermaid.min.js`) into `credence-docs/` and `credence/web/assets/`, enabling native SVG rendering for all 24+ architecture, protocol sequence, and mesh topology diagrams.
- **Dark Aesthetic Diagram Theme**: Configured dark palette (`#0d121f` container, `#38bdf8` cyan glow borders, `#f8fafc` typography) matching the Credence design system.
- **Copy to Clipboard Buttons**: Added animated one-click copy buttons and uppercase language tags (`BASH`, `PYTHON`, `YAML`, `JSON`, `TEXT`) across all fenced code blocks.
- **GitHub Alert Callouts Styling**: Added distinctive dark glassmorphism containers and icons for `> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, and `> [!CAUTION]`.
- **Automated Live Rendering Test Suite**: Created `tests/governance/test_docs_rendering.py` with Playwright + headless Chromium verifying zero unrendered Mermaid diagrams, zero raw HTML tag leaks, full interactivity across all 8 playground widgets, and 0 console errors across all documentation pages.
- **Extended Static Integrity Suite**: Updated `tests/governance/test_docs_integrity.py` with static Mermaid syntax validation and complete DOM element coverage for all 8 playground widgets.

### Fixed
- **Markdown Block Parsing Precedence**: Overhauled `parseMarkdown` in `app.js` to prioritize code block fences before HTML tag inspection, eliminating raw HTML tag leaks (`&lt;/div&gt;`, `&lt;textarea&gt;`) inside code samples and interactive widgets.
- **LaTeX Math & Currency Formatting**: Corrected regex evaluation ordering in `formatMath` to prevent operator prefix collisions (`\left` transforming to `≤ft`) and unescaped currency strings (`\$18,291.00`).
- **Interactive Playground Layouts**: Enhanced `.interactive-widget` container styling in `styles.css` with responsive flexbox layouts and real-time state feedback across all 8 simulator widgets.
- **Content Security Policy Alignment**: Updated `index.html` CSP `connect-src` to permit Cloudflare Web Analytics beacons (`cloudflareinsights.com`).

---

## [1.1.0] - 2026-08-18

### Added
- **Zero-Trust Dynamic Feed Discovery**: Zero-dependency HTML `<link rel="alternate">` parser and well-known endpoint prober (`discover_feed_endpoints`) for autonomous RSS 2.0, Atom 1.0, and JSON Feed discovery without brittle static whitelists.
- **Pre-Flight Forensic Audit & Shannon Topic Entropy ($H_{\text{topic}}$)**: Pre-ingestion forensic auditor calculating Shannon entropy penalized by top-token concentration ratio ($C_{\text{top3}}$) to mathematically detect commercial takeovers, sponsored native ads, and astroturfing pivots (The "Pizza Hut Problem").
- **Dynamic Feed Quality Scoring ($F_j$) & Autonomous Eviction**: 4-factor composite feed health index ($F_j = 0.35(1 - \bar{S}/100) + 0.25G + 0.20H + 0.20T$) with automated probation ($<0.70$) and mesh-wide eviction quarantine ($<0.40$).
- **Real-Time Feed Sifter Daemon**: Background async sifter daemon with jitter scheduling, conditional HTTP 304 caching, and Rendezvous Hashing (HRW) P2P mesh work-sharing yielding 92.3% compute savings at $0.00 token cost.
- **Morning Epistemic Digest Briefing Engine**: Automated daily briefings aggregating the past 24 hours of evaluated coverage into Clean Journalism, Rhetorical Fallacies, Deceptive Flags, Satire Alerts, and Compute Savings metrics.
- **Universal 4-Interface Synchronous Parity**:
  - **CLI**: Added `feed discover`, `feed inspect`, `feed health`, `feed bootstrap-presets`, `sifter`, and `digest`.
  - **FastMCP 2.0**: Added `credence_discover_feeds`, `credence_inspect_feed_health`, `credence_generate_digest` tools and `credence://digest/morning` resource.
  - **Textual TUI**: Added Morning Digest tab (`tab_digest`) and live dynamic quality ranking table columns.
  - **Zero-Build Web UI**: Added Section 8 interactive Feed Quality & Astroturfing Simulator in `docs/playground.md`.
- **Tutorial 09 & Sovereign Blog Essay**: Published [Tutorial 09: Zero-Trust Feed Sifter & Morning Digest](tutorials/09-zero-trust-feed-sifter-digest.md) and [The Pizza Hut Problem & Topic Entropy](../blog/the-pizza-hut-problem.md).
- **Cloudflare Multi-Domain Edge Hardening & Performance**:
  - Provisioned **HTTP/3 (QUIC)**, **Early Hints (103)**, and **0-RTT connection resumption** across all 4 production zones (`credence.run`, `credence.nexus`, `credence.foundation`, `credence.report`).
  - Strict SSL/TLS enforcement, automatic HTTPS rewrites, and zero-latency P2P SRV routing via Terraform IaC ([`terraform/cloudflare.tf`](https://github.com/artibyrd/credence/blob/main/terraform/cloudflare.tf)).
  - AI Crawler policy governance with unhindered coding assistant access (Claude Desktop, Cursor, Antigravity) and zero-build edge routing.
- **Architectural Boundary Blueprint & Municipal Governance Catalog**:
  - Published [Managing Customizations vs. Core Upstream](operations/customizations-and-upstream-sovereignty.md) establishing strict 4-tier boundaries between Upstream Core, Gitignored Database State, Local Overlays, and Sovereign Deployments.
  - Added universal [Local News & Municipal Governance](https://github.com/artibyrd/credence/blob/main/credence/subjects/catalogs/municipal_governance.yaml) semantic subject catalog (`journalism.news.municipal_governance`) with conflict-of-interest detection rubrics.

---

## [1.0.1] - 2026-08-17

### Added
- **Multi-Cloud Production Deployment**: Provisioned and live-verified GCP Cloud Run v2 (`credence-server`) and Cloudflare multi-domain edge routing.
- **FastMCP 2.0 Live SSE Endpoint**: Real-time Server-Sent Events streaming on `https://mcp.credence.run/sse` with session assignment and CORS preflight handling.
- **Zero-Build Multi-Domain Edge Router**: Cloudflare Worker (`_worker.js`) routing across `credence.run`, `credence.nexus`, `credence.foundation`, and `credence.report` with 0 npm dependencies.
- **Air-Gapped Genesis Root Key Ceremony**: Generated network root Ed25519 keypair and published canonical RFC 8785 signed `peers.json` and pinned `root.pub`.
- **Streamlined Operator Justfile Recipes**: Added `just gcp-build`, `just tf-plan`, `just tf-apply`, and `just seed-sync` for one-command deployment.
- **Hermetic Documentation Integrity Test Suite**: Added `tests/governance/test_docs_integrity.py` validating 47 docs, 7 interactive widgets, and zero-npm compliance in <0.1s.
- **Platform Portability Specifications**: 5 comprehensive specifications for multi-model adapters (Claude 3.7 Sonnet, GPT-4o, DeepSeek-R1, local Ollama) and multi-cloud deployment (AWS, Azure, Hetzner, K8s).
- **Interactive Model Cost Comparator**: Section 7 in `docs/playground.md` for real-time model cost, latency, and sovereignty trade-off analysis.

### Changed
- **Hostname-Aware Dynamic Routing**: Decoupled `docs.credence.run` (technical documentation portal) and `blog.credence.run` (sovereign editorial publication) within a unified zero-build engine.
- **Token Safety Governor**: Updated model tiering to pin `gemini-3.7-flash` as primary reasoning engine across `BALANCED` and `ULTRA` profiles with thinking token budgets ($1,024 \dots 16,384$).

### Fixed
- **Transport Security Host Header Validation**: Configured `TransportSecuritySettings` on FastMCP SSE app to allow public domain proxies and Cloudflare CDN headers without `Invalid Host` rejections.
- **Asset Boundary Protection**: Configured `.assetsignore` and `binding = "ASSETS"` in `web/wrangler.toml` to prevent Cloudflare Worker build errors.

---

## [1.0.0] - 2026-08-17

### Added
- **Core Ingestion & Dual Capture**: Playwright Chromium headless engine and Trafilatura content extraction with memory-safe concurrency gates and SSRF defense.
- **Epistemic Scoring & Saturation Math**: 4-specialist evaluation pipeline (Truth, Harm, Fallacies, Deceptive Patterns) with exponential saturation scoring.
- **Verbatim Grounding Validator**: Whitespace-insensitive character-offset citation verification ($G=1.0$) with 50% slash penalty on hallucinated quotes.
- **P2P Mesh Network Engine**: 13-node Watts-Strogatz small-world gossip diffusion, Bayesian consensus aggregator, and Byzantine fault tolerance ($3f+1$).
- **The Galileo Rule**: Asymmetric evidence weighting preventing Sybil cartels from overriding verified domain authorities.
- **Zero-Build Web UI & Textual TUI**: Vanilla HTML5/ES modules web suite and interactive terminal workstation (`credence tui`).
- **Golden 12 Benchmark Suite**: Multi-profile cross-entropy and accuracy evaluation suite (`just benchmark`).
