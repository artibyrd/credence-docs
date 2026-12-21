---
title: "Auditing Our Own Receipts: How Cold-Start Adversarial Verification Caught What 560 Unit Tests Missed"
description: How turning Credence's own skepticism inward—through a baseline reality check and a cold-start adversarial review—exposed overwritten benchmarks, a cross-vendor routing bug, and a test that couldn't fail.
since_version: v2.33.0
verified_version: v2.34.3
last_verified: 2026-12-21
date: '2026-12-20'
author: Credence Research & Engineering
last_edited: 2026-12-21
---

# Auditing Our Own Receipts: How Cold-Start Adversarial Verification Caught What 560 Unit Tests Missed

Credence exists to inspect published claims and ask one unforgiving question: *do the receipts actually match the story?*

During our `v2.32.0` release cycle—which spans three sibling Git repositories (`credence` for the Python engine and tests, `credence-docs` for documentation and blog posts, and `credence-agent` for AI skills)—we aimed that same question at ourselves. We already had **560 passing unit tests** (fast in-memory tests of isolated functions), strict linting, type checking, and automated documentation gates. On paper, everything was green.

Yet a two-stage verification pass—first an external **pre-release reality check** that uncovered **three baseline evidence defects**, followed by a **cold-start adversarial verifier** (a fresh, read-only AI reviewer on a different model family with zero memory of how our code or docs were written) that surfaced **three more subtle blockers** before we opened our release Pull Requests—caught issues our own authors and existing tests had sailed right past.

Here is what broke, why our test suite missed it, and the mechanical locks we added so none of those bugs can come back.

---

## Stage 1: The Retraction That Started It All

Before touching a line of code for `v2.32.0`, our pre-release reality check turned up three uncomfortable truths hiding in plain sight:

1. **An integration test was silently overwriting a committed benchmark file.** Our earliest model comparison file (`credence/data/benchmarks/model_garden_tournament_results.json`) was an analytical cost projection—not a live LLM benchmark—and an integration test (`tests/integration/test_cross_model_benchmark.py`, which touches real files on disk) regenerated and overwrote that JSON file every time it ran. Because its synthetic math was deterministic, it wrote identical bytes on every run—so `git status` stayed clean and CI never noticed! Over later releases, those illustrative numbers got cited across blog posts as if they were live API runs.
2. **Placeholder hashes had crept into a flagship case study.** Our Maricopa investigative case study ([Featured Case Study: InMaricopa.com](/blog/conflict-of-pun-terest)) and its interactive card widget listed synthetic sequential hex identifiers (think `9580dc91...0001`, `...0002` instead of genuine SHA-256 hashes) rather than real hashes from `reports.json` (Credence's signed public audit catalog), alongside truncated quotes that violated our own verbatim anti-truncation rule ([`inv-verbatim-anti-truncation`](/docs/invariants#inv-verbatim-anti-truncation)).
3. **Documentation constants had drifted from live code.** Our documentation of the lexical-entropy astroturfing formula in `credence-docs/docs/invariants.md` had drifted slightly out of sync with the live constants inside `credence/pipeline/entropy.py`.

We took the only honest path: we **retracted and relabeled** the projection file explicitly as `"illustrative_projection"`, redirected the integration test to write only into `pytest`'s disposable temporary directory (`tmp_path`), ran brand-new live Colab GPU benchmarks (`tournament_v2_32_open_weights.json`) to pair with our live cloud frontier tournament, reconciled every hash and quote in the case study programmatically against `reports.json`, and aligned the entropy docs to the exact code.

---

## Stage 2: Turning Postmortem Lessons Into Automated CI Gates

Apologies do not prevent regressions; automated tests do. Alongside existing gates that verify verbatim quotes and working links, we added two new **Shift-Left** checks (automated checks that fail early in local QA and CI before code ever merges) to `credence/tests/governance/test_docs_integrity.py`:

- **Benchmark Write-Sink Guard (`test_zero_test_files_write_into_data_benchmarks`):** Parses every test file's Python Abstract Syntax Tree (AST—Python's parsed code structure) and fails CI if it detects direct file-write, copy, or move calls targeting `data/benchmarks/` inside `tests/`. Committed benchmark artifacts stay read-only.
- **Entropy Formula Parity Check (`test_entropy_formula_constants_parity_with_invariants_doc`):** Credence's feed sifter tracks [Penalized Topic Entropy](/docs/mathematics/formula-reference#formula-penalized-entropy) to catch coordinated promotional "astroturfing" floods where an outlet repeats the same pitch across articles.
  - Imports **7 live constants and parameter defaults** directly from `credence/pipeline/entropy.py`, including the 0.30 topic-collapse threshold (`ASTROTURF_ENTROPY_THRESHOLD`) and 1.1 [Scaled MATTR](/docs/mathematics/formula-reference#formula-mattr) scale (`_MATTR_SCALE_FACTOR`).
  - Also locks the 20-content-token minimum article guard (`_MATTR_MIN_TOKENS` / `min_tokens`) across **10 anchored assertions** in [`docs/invariants.md`](/docs/invariants).

With **560 unit tests** and **62 documentation integrity checks** all green, we thought we were ready to open our release Pull Requests across the three repositories.

Instead, we launched a **cold-start adversarial verifier**.

---

## Stage 3: What Fresh Eyes Caught That the Authors Missed

Why does a cold-start reviewer catch bugs that the author misses? Because the author remembers what they *meant* to build. A fresh, read-only reviewer with zero conversation history can only inspect what is *actually in the diff*.

Within minutes, that cold-start pass surfaced three subtle blind spots:

### 1. The Cross-Vendor Model ID Leak
Credence defines five built-in `COST_PROFILES` (OFFLINE, FREE, ECONOMY, BALANCED, and ULTRA) that configure token budgets, thinking depth, and default models. We had just wired those profiles directly into `evaluate_snapshot` (our core article-auditing function) so running `credence audit <url> --profile balanced` actively selected `gemini-4-hydrogen` instead of a static fallback.

All 560 unit tests passed—because they tested Gemini configs and offline configs. The cold-start reviewer asked one devastating question: *what happens if a user configures only a single non-Gemini provider—such as `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, or local `OLLAMA_BASE_URL` (auto-selected when no Gemini key is set)—and runs `--profile balanced`?*

Sure enough, `evaluate_snapshot` forwarded "gemini-4-hydrogen" straight into ClaudeProvider, OpenAIProvider, and OllamaProvider—breaking single-key non-Gemini users! We fixed it with a `resolve_compatible_model_id` guard that keeps a profile's model ID only when it matches the active vendor and otherwise falls back to that provider's own configured model (such as `OLLAMA_MODEL`, while still honoring the profile's token-governor ceilings and escalation rules), backed by new regression tests (tests written specifically to lock a fixed bug) for every non-Gemini provider.

### 2. Echoes of Retracted Numbers in Five Secondary Docs
We had rewritten our flagship benchmark essay and protocol spec to lead with live cloud and open-weights measurements. Yet five secondary essays and architecture notes still echoed retracted projection figures and a rounded `~22-word` average for `calibration_corpus_v1.json` (our 104-article synthetic benchmark dataset, whose actual mean is `27.1` words). Because the authors focused on headline files, secondary echoes survived until an outsider swept the full docs tree.

### 3. The Test That Couldn't Fail (Vacuous Substring Matching)
This was the sneakiest catch of all. Look at how the entropy parity gate originally checked whether `docs/invariants.md` documented the `0.30` threshold and `20`-word minimum:

```python
# Before — scans the whole file with bare substrings; passes accidentally via dates or unrelated text!
assert "0.30" in invariants_text
assert "20" in invariants_text
```

The cold-start reviewer pointed out that bare substring checks are **vacuous** (they pass even when the requirement is broken): even if someone corrupted the entropy formula in `docs/invariants.md`, `"0.30"`, `"1.1"`, or `"20"` could still match inside a date (`2026-12-20`), a version tag, or an unrelated table row!

We made two concrete fixes: first, we sliced `invariants_text` down to just the `inv-topic-entropy-defense` HTML card block (`card_text`), and second, we replaced every bare check with **section-scoped, boundary-anchored regular expressions**:

```python
# After — scoped to the entropy card; (?!\d) ensures "0.30" never matches "0.305"
assert re.search(rf"ASTROTURF_ENTROPY_THRESHOLD\s*=\s*{threshold_str}(?!\d)", card_text)
assert re.search(rf"N\s*&lt;\s*{min_tokens}(?!\d)", card_text)
```

Then we **mutation-tested** the gate—temporarily breaking each of the 7 live entropy constants/defaults one by one on purpose to prove every mutation actually turned CI red across our 10 anchored assertions. We ran the same mutation check on the AST write-sink guard across 7 Python file-write patterns (including writing through `Path.joinpath(...).write_text(...)` and `shutil.copy`).

---

## Stage 4: How to Run This Pattern Yourself

We open-sourced our standalone review and Test-Driven Development (`tdd`) workflows (`code-review`, `reality-check-audit`, and `tdd`) in [`artibyrd/antigravity-customizations`](https://github.com/artibyrd/antigravity-customizations) so you can adopt them in any project:

1. **Separate authoring from verification:** Before opening a release PR, open a **brand-new, read-only** AI chat or subagent (ideally on a different model family) with zero prior conversation history. Feed it `git diff origin/main...HEAD` *(three dots show only changes introduced on your branch since it diverged from `main`)*, your changed docs, and the raw JSON/code sources, with a prompt like:
   > *"You are a read-only adversarial reviewer. Compare this diff and every number, hash, and formula in these docs directly against the raw source files. Report every discrepancy without editing files."*
   *(If you use Google Antigravity, follow the install guide in `artibyrd/antigravity-customizations` to enable the `code-review` or `reality-check-audit` plugin.)*
2. **Prove your governance tests can fail:** Run a 30-second manual mutation check whenever you add a regex or AST CI gate. Flip one constant or inject one disallowed write path and confirm the alarm actually rings.
3. **Test the unchosen vendor:** Whenever a factory function picks between multiple API providers (Gemini, Claude, OpenAI, Ollama) and accepts a default model parameter, add at least one test where only an alternative provider's env var is set so Vendor A's default never leaks into Vendor B.

To run Credence's full documentation and architecture governance suite locally—**100% offline with zero API keys required** (requires **Python 3.12** and [Poetry](https://python-poetry.org/docs/#installation), with all three sibling repos cloned side-by-side so `test_docs_integrity.py` can validate `credence-docs/` and `credence-agent/` alongside `credence/`):

```bash
git clone https://github.com/artibyrd/credence.git
git clone https://github.com/artibyrd/credence-docs.git
git clone https://github.com/artibyrd/credence-agent.git
cd credence && poetry install
poetry run pytest tests/governance/ -v
```

In AI-assisted engineering, shipping fast is easy. Checking your own receipts with the same skepticism you demand from everyone else is what keeps speed from turning into quiet drift.

---

## Related Reading

- **See the live empirical data that replaced the projection:** [The Grounding Paradox](/blog/the-grounding-paradox-open-weights-on-real-news)
- **Explore our automated testing boundaries:** [The Zero-Mock Production Boundary](/blog/the-zero-mock-production-boundary) and [The Demotion Highway](/blog/the-demotion-highway)
- **Read every active contract:** [The Invariant Bible](/docs/invariants)
