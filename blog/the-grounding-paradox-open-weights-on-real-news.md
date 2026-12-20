---
title: "The Grounding Paradox: Why 100% Verbatim Citations Don't Stop a 70B Model from Flunking ProPublica"
description: What happened when we benchmarked six open-weights models on real journalism—why quoting text word-for-word didn't stop 8B–70B non-reasoning models from flagging NPR and ProPublica, and how a 14B reasoning model broke the stalemate.
since_version: v2.33.0
verified_version: v2.33.1
last_verified: 2026-12-20
date: '2026-12-20'
author: Credence Research & Engineering
---

# The Grounding Paradox: Why 100% Verbatim Citations Don't Stop a 70B Model from Flunking ProPublica

Credence is an open-source auditing tool that evaluates news articles against journalism ethics, logical fallacy, and deceptive-pattern rules—and signs every report cryptographically.

If you ask an AI to audit a news article, your first fear is **hallucination**: the model inventing a quote that never appeared on the page.

Credence blocks fabricated quotes mechanically. Every violation a model reports must include an exact excerpt from the article, and our pipeline checks that excerpt character-for-character against the captured source text before emitting it ([`inv-verbatim-grounding`](/docs/invariants#inv-verbatim-grounding)). Any unverified quote is dropped before scoring.

It is tempting to assume that once you eliminate fabricated quotes—and give a local, open-weights model 27 billion or 70 billion parameters—you have a trustworthy, zero-cloud news auditor.

In `v2.32.0`, we tested that assumption across six compressed ("quantized") open-weights models (`8B` to `70.6B` parameters) on Google Colab GPUs (`NVIDIA L4` and `NVIDIA A100-SXM4-40GB`). Five were standard instruction-tuned models that answer directly; one (`deepseek-r1:14b`) was a **reasoning model** trained to think step-by-step in an internal scratchpad before emitting JSON.

On our short synthetic test, all five non-reasoning models produced **100% verbatim quotes even before filtering**. And on full-length real articles, our grounding gate ensured **100% of emitted violations** across all six models matched the source text word-for-word.

And yet, **all five non-reasoning models** (`8B` through `70.6B`) falsely flagged `5/6` to `6/6` reputable investigative control articles—including giving a clean **ProPublica** investigation suspicion scores of **93.7 to 100.0 (`DECEPTIVE`)** while citing real, word-for-word sentences from the page. Even our sole reasoning winner (`deepseek-r1:14b`) still stumbled on ProPublica (`75.1`), though it slashed control false flags down to `2/6`, scoring one NPR investigation **`0.0` (`CLEAN`)** and the other **`23.7` (`LOW_SUSPICION`)**.

That surprise is what we call **The Grounding Paradox**: proving that a quote *exists* in an article does not prove the quote *violates a rule*.

> [!NOTE]
> **How Credence Scores Articles (`0.0–100.0` Suspicion Scale):** Credence converts grounded violations into a calibrated `0.0–100.0` suspicion score mapped to four contiguous verdict bands: **`CLEAN`** (`<= 15.0`), **`LOW_SUSPICION`** (`> 15.0` to `40.0`), **`SUSPICIOUS`** (`> 40.0` to `70.0`), and **`DECEPTIVE`** (`> 70.0`). If our satire detector identifies legitimate parody, violations are suppressed and the score is overridden to `0.0` (`SATIRE_PARODY`). Higher scores mean *more* detected red flags—so reputable investigative reporting should score `CLEAN` or `LOW_SUSPICION` (`<= 40.0`).

---

## Stage 1: The Synthetic Mirage (Single-Pass Track A)

Like most AI benchmarks, our first evaluation (**Track A**) used a controlled synthetic dataset: **104 short test articles** (`calibration_corpus_v1.json`, averaging `27.1` words each) spanning clean reporting, sourcing/ethics violations, disguised advertorials, and **10 satire pieces** evaluated against a focused **5-rule Track A rubric** (`SPJ-1.1`, `SPJ-1.3`, `SPJ-3.1`, `SPJ-4.1`, `DP-1.1`—a subset of our full 42-rule Society of Professional Journalists [SPJ], cognitive fallacy, and deceptive-pattern taxonomy). Each short snippet runs in a **single LLM pass** against one compact prompt.

We ran all six open-weights models via **Ollama** (a local model runner, `v0.40.25`) using Colab Compute Units (paid Google AI / Colab plan quota, `$0.00` external API billing). To fit large weights into GPU memory, models are stored in compressed formats: **`Q4_K_M`** (~4 bits per weight) for `8B`–`27B`, and **`Q3_K_M`** (~3 bits per weight) for `llama3.3:70b` so its ~34.2 GB footprint fits inside a `40 GB` A100 without spilling to CPU RAM.

We compared them against our calibrated cloud baseline, **`gemini-4-hydrogen`**, measured against the exact same 5-rule rubric and 104-article corpus (`v2.26.0`, run with `low` thinking budget via the local Antigravity CLI tool packing 8 short snippets per prompt, labeled `batch÷8`—which divides batch wall-time by 8 to amortize latency). Four metrics summarize Track A:

- **Detection F1 (`0.0`–`1.0`):** Harmonic mean of article-level precision and recall—balancing how well a model catches genuine violations without crying wolf on clean articles.
- **Exact Rule Match (Rule micro-F1 / Rule μF1):** Multi-label F1 for naming the *exact* rule code in the 5-rule rubric (such as `SPJ-1.1` for uncorroborated single-source claims, `SPJ-1.3` for uncorroborated anonymous sourcing, or `DP-1.1` for disguised ads). Because exact rule classification is strict, even our calibrated cloud baseline scores `0.3509`.
- **Satire Accuracy (`N=10`):** Share of the 10 synthetic satire articles correctly recognized and neutralized (`10/10 = 100%`) instead of mislabeled as disinformation.
- **Raw Quote Grounding ($G_{\text{raw}}$):** Share of a model's *pre-filter* cited quotes on Track A that matched the source text verbatim—measuring raw model honesty before Credence's filter drops bad citations.

| Model | Size & Quantization | Venue / GPU | Detection F1 | Satire Accuracy (`N=10`) | Rule μF1 | Raw Grounding (Track A) | Median Time / Article |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| *`gemini-4-hydrogen` (Cloud Ref)* | *Cloud / `low` thinking* | *Antigravity CLI (`batch÷8`)* | *`0.7000`* | *`100%`* | *`0.3509`* | *`1.0000`* | *`0.97s` (amortized)* |
| `ollama/llama3.1:8b` | 8.0B (`Q4_K_M`) | NVIDIA L4 (`batch=1`) | `0.6667` | `0%` | `0.1608` | `1.0000` | `3.1s` |
| `ollama/gemma3:12b` | 11.8B (`Q4_K_M`) | NVIDIA L4 (`batch=1`) | `0.5070` | `100%` | `0.1724` | `1.0000` | `2.5s` |
| `ollama/qwen2.5:14b` | 14.8B (`Q4_K_M`) | NVIDIA L4 (`batch=1`) | `0.4000` | `100%` | `0.0217` | `1.0000` | `3.3s` |
| `ollama/deepseek-r1:14b` | 14.8B (`Q4_K_M`) | NVIDIA L4 (`batch=1`) | `0.6861` | `100%` | **`0.3784`** | `0.9241` | `20.0s` |
| `ollama/gemma3:27b` | 27.0B (`Q4_K_M`) | NVIDIA A100-40GB (`batch=1`) | **`0.7544`** | `100%` | `0.3057` | `1.0000` | `3.8s` |
| `ollama/llama3.3:70b-instruct-q3_K_M` | 70.6B (`Q3_K_M`) | NVIDIA A100-40GB (`batch=1`) | `0.7091` | `100%` | `0.1714` | `1.0000` | `5.1s` |

*(Full raw measurements are committed in [`tournament_v2_32_open_weights.json`](https://github.com/artibyrd/credence/blob/main/data/benchmarks/tournament_v2_32_open_weights.json) and [`tournament_v2_26_results.json`](https://github.com/artibyrd/credence/blob/main/data/benchmarks/tournament_v2_26_results.json).)*

Looking only at Track A, `gemma3:27b` and `llama3.3:70b` looked ready for private, offline ("air-gapped") newsrooms: fast (`3.8s`–`5.1s`), `100%` satire neutralization, `100%` pre-filter verbatim quotes, and higher binary Detection F1 (`0.71`–`0.75`) than our cloud reference.

We almost trusted that leaderboard—until we ran Track B.

---

## Stage 2: The Real-News Reckoning (15-Call Multi-Cluster Track B)

Real journalism does not look like a 27-word synthetic snippet. It runs over 1,000 words, quotes officials and critics side-by-side, summarizes messy legislation, and reports on controversial claims without endorsing them.

For **Track B**, we ran all six models through Credence's full production **14-cluster pipeline**—which splits all **42 rules** (12 SPJ ethics, 21 IEP logical fallacies, and 9 deceptive patterns) into 14 focused LLM calls plus 1 satire call (**15 LLM calls per article**)—across **12 real archived webpages** averaging **913 words** each:

- **6 target articles** from `inmaricopa.com` (the subject of our [InMaricopa investigative case study](/blog/conflict-of-pun-terest): 5 advertorial, conflict-of-interest, or single-source police-blotter pieces plus 1 clean heat-safety report; human-reviewed `gemini-4-hydrogen` baseline mean from `v2.27.0`: **`55.65`**).
- **6 investigative control articles** from **The Markup** (3), **NPR** (2), and **ProPublica** (1)—all audited as `CLEAN` (`0.0`) or `LOW_SUSPICION` (`16.5`) in our human-reviewed baseline (mean: **`8.25`**, `0/6` false flags).

We track **Spearman rank correlation ($\rho$)** from `-1.0` to `+1.0` to measure whether a local model ranks the 12 articles from cleanest to most suspicious in the same order as our human-reviewed baseline (`+1.0` = identical order, `0.0` = random, negative = inverted). The moment full-length journalism hit the 15-call pipeline, the Track A rankings flipped upside down:

| Model | Track B `InMaricopa` Mean *(Closer to `55.65` is Better)* | Track B Controls Mean *(Lower is Better; Ref: `8.25`)* | Controls Falsely Flagged (`> 40.0`) | Rank Correlation ($\rho$, `N=12`) | Track B Median Time / Article (15 Calls) | Emitted Grounding (Post-Gate) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| *`gemini-4-hydrogen` (`v2.27.0` Ref)* | *`55.65`* | *`8.25`* | *`0 / 6`* | *`1.0000` (ref)* | *Cloud baseline (not timed in Colab)* | *`1.0000`* |
| `ollama/llama3.1:8b` | `99.72` | `99.18` | `6 / 6` | `0.3924` | `79.3s` | `1.0000` |
| `ollama/gemma3:12b` | `94.60` | `97.02` | `6 / 6` | `0.1064` | `120.6s` | `1.0000` |
| `ollama/qwen2.5:14b` | `76.53` | `57.37` | `5 / 6` | `0.5045` | `63.3s` | `1.0000` |
| **`ollama/deepseek-r1:14b`** | **`57.72`** | **`34.23`** | **`2 / 6`** | **`0.5552`** | **`193.7s`** | **`1.0000`** |
| `ollama/gemma3:27b` | `89.15` | `99.10` | `6 / 6` | `-0.1670` | `99.9s` | `1.0000` |
| `ollama/llama3.3:70b-instruct-q3_K_M` | `90.88` | `93.97` | `6 / 6` | `0.3310` | `155.2s` | `1.0000` |

*(Note: Track B records post-filter emitted grounding—`1.0000` confirms Credence's grounding gate held firm on every emitted violation, proving that every false positive on Track B was backed by a genuine verbatim quote from the article rather than an invented excerpt. Pre-filter drop counts were not logged separately on Track B; Track A measures raw pre-filter grounding directly.)*

Look closely at those bottom two rows.

`gemma3:27b`—the **#1 winner on synthetic Track A**—actually rated reputable investigative controls *more suspicious* (`99.10`) than the advertorial-heavy target domain (`89.15`), yielding a negative rank correlation ($\rho = -0.1670$). And **70.6-billion-parameter Llama 3.3** gave a 1,737-word **ProPublica** investigation on Missouri's Amendment 3 (`0.0 CLEAN` in our baseline) a suspicion score of **`99.8` (`DECEPTIVE`)**, emitting **22 separate violations**—every single one verified word-for-word against the captured source text.

---

## Stage 3: Why Verbatim Grounding Is Not Judgment

How can a 70B model cite 22 real sentences from ProPublica and still be completely wrong?

Because **verbatim grounding stops fabrication, not overzealous reading**.

When a standard instruction-tuned model receives a 1,700-word article and a narrow specialist prompt (*"audit this text against these four ethics rules and return JSON"*), it falls into two structural traps:

1. **The Hammer-and-Nail Reflex:** Without an internal thinking scratchpad to pause and weigh context, non-reasoning models treat a specialist audit prompt as implicit pressure to *find violations* across as many of the 14 clusters as possible rather than returning an empty violation list (`[]`).
2. **Confusing the Subject With the Reporter:** Investigative reporting routinely quotes politicians making partisan arguments, summarizes disputed legal filings, or covers corporate tactics. A non-reasoning model grabs a genuine, verbatim sentence from the article—passing our character-for-character grounding check cleanly—and punishes the *journalist* for accurately quoting a controversial source.

Scaling parameter count from `8B` to `12B` to `27B` to `70B` cured Track A satire blindness (`0%` → `100%`), yet it did *not* cure either Track B trap. *(Fair caveat: `llama3.3:70b` ran in 3-bit `Q3_K_M` to fit inside 40 GB VRAM, which can tighten nuance—yet `gemma3:27b` ran at full `Q4_K_M` and still failed `6/6` controls with negative correlation, confirming the bottleneck is missing reasoning deliberation rather than 3-bit quantization alone.)*

Our grounding gate eliminated invented quotes, and the models adapted by cherry-picking genuine sentences out of context.

---

## Stage 4: The Reasoning Breakthrough

Only one open-weights model broke out of that pattern: **`ollama/deepseek-r1:14b`**—a **14.8B** reasoning model nearly **five times smaller** than Llama 3.3 70B, running cleanly on a single `24 GB` NVIDIA L4 (or a `16 GB` GPU with an `8,192`-token context limit).

Instead of jumping straight to a JSON violation array, DeepSeek-R1 spent deliberate thinking tokens weighing whether a passage actually breached an ethics rule or merely reported on a dispute. Even though its raw Track A quote grounding was slightly lower (`0.9241` pre-filter, cleaned to `1.0000` by our grounding gate) and its reasoning tokens cost real wall-clock time (`20.0s` median on single-pass Track A, and `193.7s`—about 3.2 minutes—for a full 15-call Track B audit on an L4), the accuracy leap was unmistakable:

- **Clean reporting stayed clean:** It scored NPR's Maryland data-broker investigation at **`0.0` (`CLEAN`)**, InMaricopa's legitimate heat-deaths report at **`0.0` (`CLEAN`)**, and The Markup's 1,667-word California college AI investigation at **`11.0` (`CLEAN`)**.
- **Low-suspicion controls stayed low:** Both NPR's Pennsylvania farmers report and The Markup's California privacy survey scored **`23.7` (`LOW_SUSPICION`)**.
- **Real signal separated from noise:** Across all 12 articles, it emitted just **38 total violations** (versus **316** for `llama3.1:8b` and **168** for `llama3.3:70b`), leading every open-weights model—and even edging out our `gemini-4-hydrogen` cloud reference (`0.3509`)—on Track A exact rule matching (Rule μF1 `0.3784`), alongside the strongest Track B baseline alignment ($\rho = 0.5552$, `InMaricopa` mean `57.72` vs. reference `55.65`).

To be candid, a `14B` local model is still **not** a drop-in match for a calibrated cloud frontier model. DeepSeek-R1 14B still falsely flagged `2/6` controls—ProPublica at `75.1` (`DECEPTIVE`) and one Markup piece at `71.9` (`DECEPTIVE`), compared to `0/6` for `gemini-4-hydrogen`.

Still, the lesson for anyone building local, self-hosted ("sovereign") AI evaluators is clear:

1. **Never trust synthetic short-text benchmarks alone.** A model that tops a 104-item synthetic leaderboard can still fail 100% of real investigative journalism. Always pair synthetic coverage tests with full-length real control articles.
2. **For nuanced epistemic auditing, reasoning beats raw parameter count.** A `14B` model that thinks before scoring outperformed a `70B` model that answers on reflex.
3. **Grounding is necessary, never sufficient.** Verbatim citation verification proves the receipt is real—calibrated reasoning makes the verdict fair.

---

## Try It Yourself

If you have a `24 GB` GPU or `32 GB` Apple Silicon machine with Ollama and Credence installed (for `16 GB` GPUs, first set `OLLAMA_CONTEXT_LENGTH=8192` per our local setup guide below), you can run a full 15-call offline audit with `deepseek-r1:14b` in three commands (`--profile balanced` selects Credence's standard multi-cluster evaluation profile and token governor settings):

```bash
ollama pull deepseek-r1:14b
export CREDENCE_LLM_PROVIDER=ollama OLLAMA_BASE_URL=http://127.0.0.1:11434 OLLAMA_MODEL=deepseek-r1:14b
credence evaluate "$(cat my-draft.txt)" --profile balanced
```

- **Full local setup & `systemd` tuning:** Follow [Zero-Cloud Sovereign Operations: Local LLMs](/docs/portability/local-llm-airgap).
- **Benchmark new open-weights models on Colab GPUs:** Follow [Cookbook: Zero-API-Spend Open-Weights Benchmarking on Google Colab GPUs](/docs/cookbooks/colab-gpu-open-weights-benchmarking).
- **Inspect the full raw numbers:** See [Cross-Model Pareto Benchmark](/docs/protocols/cross-model-pareto-benchmark) and [`tournament_v2_32_open_weights.json`](https://github.com/artibyrd/credence/blob/main/data/benchmarks/tournament_v2_32_open_weights.json).
