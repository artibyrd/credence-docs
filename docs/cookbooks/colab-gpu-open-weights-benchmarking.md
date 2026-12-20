---
title: "Cookbook: Zero-API-Spend Open-Weights Benchmarking on Google Colab GPUs"
description: Step-by-step guide to running Credence's dual-track open-weights benchmark (synthetic Track A + real-news Track B) on Google Colab GPUs with Ollama and colab-mcp at $0.00 external API spend.
since_version: v2.33.0
verified_version: v2.33.1
last_verified: 2026-12-20
---

# Cookbook: Zero-API-Spend Open-Weights Benchmarking on Google Colab GPUs

Credence is an open-source epistemic auditing engine that evaluates news articles against a 42-rule journalism ethics, logical fallacy, and deceptive-pattern taxonomy, scoring each article on a `0.0–100.0` suspicion scale (`<= 15.0` `CLEAN`, `<= 40.0` `LOW_SUSPICION`, `<= 70.0` `SUSPICIOUS`, `> 70.0` `DECEPTIVE`).

New open-weights models drop every few weeks—`deepseek-r1`, `gemma3`, `qwen`, `llama`—and before trusting a new model to power a private newsroom node or a [volunteer worker](/docs/quickstart-worker) claiming audit jobs from Credence's decentralized job queue (P2P mempool), evaluate it across Credence's **two-track benchmark**:

- **Track A (Single-Pass Synthetic Coverage):** 104 short ground-truth test articles (`calibration_corpus_v1.json`) evaluated in 1 LLM call per article—measuring binary Detection F1, exact multi-label rule match (`Rule μF1`), satire neutralization (`Satire`, `N=10`), pre-filter verbatim quote rate (`RawG`), and latency.
- **Track B (15-Call Real-News Sanity Check):** Full-length real articles—combining a high-red-flag target domain (`inmaricopa.com`, from our [InMaricopa case study](/blog/conflict-of-pun-terest)) with reputable investigative controls (`npr.org`, `propublica.org`, `themarkup.org`)—run through Credence's full production pipeline (**14 thematic rule clusters + 1 satire pass = 15 calls per article**) to catch models that ace short synthetic snippets but falsely flag real journalism (`score > 40.0`, counted as `FP>40`).

**Prerequisites:** A Google Colab **Pro / Pay-As-You-Go** or **Google AI Pro/Ultra** plan with **Colab Compute Units (CCUs)** for L4 and A100 GPUs *(Colab's free T4 tier is enough for the 5-article smoke test only)*. You can execute this cookbook manually in a Colab notebook or drive it from an AI coding agent via [`colab-mcp`](https://github.com/googlecolab/colab-mcp) (see our [`colab-gpu` plugin setup guide](https://github.com/artibyrd/antigravity-customizations/tree/main/plugins/colab-gpu) for the 60-second browser pairing flow)—at **`$0.00` external API spend** *(expect ~15–45 minutes of Colab GPU time per model depending on reasoning token volume)*.

---

## 1. Choose the Right GPU Tier (Prototype Small → Burst Big)

Always validate imports, taxonomies, and a 5-article smoke test on a low-burn **T4** runtime before switching to L4 or A100—remembering that switching runtime types wipes `/content`. After switching to L4 or A100, update `OLLAMA_CONTEXT_LENGTH` (Cell 4) and `MODEL_TAG` (Cell 5), and re-run **Cells 1–7** cleanly:

| Model Size & Quantization | Approximate VRAM | Recommended Colab Tier | Recommended `OLLAMA_CONTEXT_LENGTH` |
| :--- | :--- | :--- | :--- |
| Smoke test (5 articles, `llama3.1:8b`) | ~5.5 GB | **T4 (16 GB)** | `8192` |
| `8B`–`14B` (`Q4_K_M`, e.g., `deepseek-r1:14b`) | ~5.5–10 GB | **NVIDIA L4 (24 GB)** | `12288` (`100% GPU` resident) |
| `27B` (`Q4_K_M`, e.g., `gemma3:27b`) | ~17.4 GB | **NVIDIA A100-40GB** | `8192` *(spills to CPU on 24 GB L4 — 4–5× slower)* |
| `70B` (`Q3_K_M`, e.g., `llama3.3:70b-instruct-q3_K_M`) | ~34.2 GB | **NVIDIA A100-40GB** | `8192` *(`Q4_K_M` at ~42.5 GB requires 80 GB VRAM)* |

---

## 2. Bootstrap the Colab VM & Start Tuned Ollama

Run each numbered cell below in its own Colab notebook cell (`%%bash` must always sit on line 1 of its cell).

### Cell 1: Probe Hardware
Confirm CUDA attached cleanly before installing anything:

```python
import subprocess, sys
print("Python:", sys.version)
subprocess.run(["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv"], check=True)
```

### Cell 2: Clone Credence & Install Runtime Dependencies
*(Colab often ships a newer Python minor version than `pyproject.toml`'s upper bound, so installing the core runtime packages directly and adding `/content/credence` to `sys.path` avoids editable-install version conflicts; check `credence/pyproject.toml` if a future release adds a new dependency.)*

```bash
%%bash
[ -d /content/credence ] || git clone --depth 1 https://github.com/artibyrd/credence.git /content/credence
pip install -q httpx pydantic pydantic-settings pyyaml sqlmodel aiosqlite trafilatura beautifulsoup4 lxml playwright simhash rich cryptography
```

### Cell 3: Install Ollama
Default Colab Ubuntu images omit `zstd` and `pciutils`, which Ollama's installer requires for decompression and GPU detection:

```bash
%%bash
apt-get update -qq && apt-get install -y -qq zstd pciutils
curl -fsSL https://ollama.com/install.sh | sh
```

### Cell 4: Launch (or Restart) Tuned `ollama serve`
Stops any previously running `ollama serve` process (so editing `OLLAMA_CONTEXT_LENGTH` and re-running Cell 4 actually restarts the daemon), launches Ollama with Flash Attention, `q8_0` KV cache, and 2 parallel slots, and fails loudly if startup stalls:

```python
import os, subprocess, time, httpx
from pathlib import Path

subprocess.run(["pkill", "-f", "ollama serve"], check=False)
time.sleep(1)

env = os.environ.copy()
env.update({
    "OLLAMA_HOST": "127.0.0.1:11434",  # Ollama server expects host:port
    "OLLAMA_NUM_PARALLEL": "2",
    "OLLAMA_FLASH_ATTENTION": "1",
    "OLLAMA_KV_CACHE_TYPE": "q8_0",
    "OLLAMA_CONTEXT_LENGTH": "12288",  # Use 8192 on T4 (16 GB) or for 27B–70B on A100-40GB
})
with Path("/tmp/ollama.log").open("w") as log_file:
    subprocess.Popen(["ollama", "serve"], env=env, stdout=log_file, stderr=subprocess.STDOUT)

ready = False
for _ in range(30):
    try:
        if httpx.get("http://127.0.0.1:11434/api/tags", timeout=2.0).status_code == 200:
            ready = True
            print("Ollama ready.", flush=True)
            break
    except Exception:
        pass
    time.sleep(1)

if not ready:
    raise RuntimeError("Ollama failed to start: " + Path("/tmp/ollama.log").read_text())
```

### Cell 5: Pin `MODEL_TAG` & Pull Weights
Defining `MODEL_TAG` once here drives Cells 5–10 seamlessly *(set `"llama3.1:8b"` for a quick T4 smoke check, or `"deepseek-r1:14b"` on L4)*:

```python
import subprocess

MODEL_TAG = "deepseek-r1:14b"  # Use "llama3.1:8b" for a fast T4 smoke check
SAFE_TAG = MODEL_TAG.replace(":", "_").replace("/", "_")
subprocess.run(["ollama", "pull", MODEL_TAG], check=True)
```

> [!TIP]
> **Why `OLLAMA_NUM_PARALLEL=2` matters:** Credence fans out 14 thematic clusters plus 1 satire check (15 calls per article) on Track B. Leaving `OLLAMA_NUM_PARALLEL=1` queues calls behind one slot and triggers 60-second HTTP read timeouts. In Cell 9 below, we pair `OLLAMA_NUM_PARALLEL=2` with Credence's concurrency-bounded `_MeteredReplayProvider(..., concurrency=2)` wrapper to eliminate queued timeouts cleanly.

---

## 3. Run Track A (Synthetic Corpus) Using Credence's Harness

Never hand-roll a quick scoring loop in a notebook—it is easy to read the wrong schema key and burn GPU minutes on a broken metric. Call `os.chdir("/content/credence")` so relative taxonomy directories load, verify non-empty clusters and ground-truth labels, and use top-level `await` *(Colab already runs a Jupyter event loop, so `asyncio.run(...)` raises `RuntimeError`)*.

*(Note: `_SpendTracker`, `_evaluate_model_on_corpus`, and `_MeteredReplayProvider` are Credence's internal benchmark helpers pinned to your cloned commit rather than a public semver-stable SDK.)*

### Cell 6: Pre-Flight Assertions & 5-Article Smoke Test

```python
import json, os, sys
from pathlib import Path

os.chdir("/content/credence")
sys.path.insert(0, "/content/credence")

from credence.pipeline.adapters import OllamaProvider
from credence.pipeline.cross_model_benchmark import _SpendTracker, _evaluate_model_on_corpus
from credence.taxonomy_loader import registry

# _evaluate_model_on_corpus reads from the global taxonomy registry
registry.load_all()
clusters = registry.get_granular_evaluation_clusters(max_rules_per_cluster=6)
corpus = json.loads(Path("credence/pipeline/heuristics/corpus/calibration_corpus_v1.json").read_text())
articles = corpus["articles"]

assert len(clusters) > 0, "Taxonomies failed to load — verify os.chdir('/content/credence')"
assert sum(1 for a in articles if a.get("expected_violations")) > 0, "Ground-truth labels missing!"

async def run_track_a(model_tag: str, slice_articles: list):
    provider = OllamaProvider(base_url="http://127.0.0.1:11434", model_name=model_tag)
    return await _evaluate_model_on_corpus(
        model_id=f"ollama/{model_tag}",
        thinking_level=None,
        family="Open-Weights (Ollama)",
        venue="Colab GPU (Ollama)",
        provider=provider,
        articles=slice_articles,
        spend=_SpendTracker(0.0),  # $0.00 external API spend ceiling
        concurrency=2,
        batch_size=1,
    )

smoke = await run_track_a(MODEL_TAG, articles[:5])
print("Smoke F1:", smoke["f1_score"], "Errors:", smoke["errors_count"], flush=True)
```

### Cell 7: Verify `100% GPU` Residency (Zero CPU Layer Spill)
Run this immediately after Cell 6 (within Ollama's 5-minute default `keep_alive` window, before the model auto-unloads):

```bash
%%bash
ollama ps
```

Confirm the `PROCESSOR` column reports **`100% GPU`**. If you see partial CPU offload, lower `OLLAMA_CONTEXT_LENGTH` to `8192` in Cell 4, re-run Cell 4, and re-check before running the full sweep.

### Cell 8: Full 104-Article Track A Sweep & Checkpoint
*(Note: `_evaluate_model_on_corpus` evaluates all 104 articles and returns the aggregated summary dict at completion; for slow reasoning models, expect ~30–40 minutes on an L4 before the checkpoint prints.)*

```python
import json
from pathlib import Path

ckpt_dir = Path("/content/checkpoints")
ckpt_dir.mkdir(parents=True, exist_ok=True)

track_a = await run_track_a(MODEL_TAG, articles)
(ckpt_dir / f"track_a_{SAFE_TAG}.json").write_text(json.dumps(track_a, indent=2))
print(
    f"Track A saved — F1={track_a['f1_score']:.4f} | Rule uF1={track_a['rule_micro_f1']:.4f} | "
    f"RawG={track_a['grounding_fidelity']:.4f} | Satire={track_a['satire_neutralization_rate']:.2%} | "
    f"Errors={track_a['errors_count']}",
    flush=True,
)
```

---

## 4. Run Track B (Real Articles) & Unload Between Models

Track B loads the exact 12-article benchmark cohort (6 `inmaricopa.com` target articles + 6 investigative controls from NPR, ProPublica, and The Markup) straight from the cloned `data/benchmarks/tournament_v2_32_open_weights.json` and runs Credence's full 15-call `evaluate_snapshot` pipeline wrapped in `_MeteredReplayProvider(concurrency=2)`. Passing `provider=metered` (with default `profile_override=None` and `session=None`) bypasses cloud profile routing and sends all 15 calls per article directly to your local Ollama server.

*(If live fetches are blocked by a news site's bot wall from Colab IPs, upload archived HTML files from a local Credence node's `data/snapshots/` directory and build `DualCaptureResult` snapshots from disk using `credence.ingestion.extractor.extract_clean_content`.)*

### Cell 9: Track B Multi-Cluster Sweep (With Per-Article Checkpointing)

```python
import json, statistics, time
from pathlib import Path
from credence.ingestion.snapshot import capture_webpage_fastpath
from credence.pipeline.evaluator import evaluate_snapshot
from credence.pipeline.replay import _MeteredReplayProvider

ckpt_dir = Path("/content/checkpoints")
ckpt_dir.mkdir(parents=True, exist_ok=True)
track_b_path = ckpt_dir / f"track_b_{SAFE_TAG}.json"

# Load the canonical 12-article cohort directly from the cloned repo (slice [:3] for a quick dry test)
baseline_doc = json.loads(Path("data/benchmarks/tournament_v2_32_open_weights.json").read_text())
ref_articles = baseline_doc["track_b_real_cohort"]["ollama/deepseek-r1:14b"]["articles"]
cohort = [
    ("target" if a["domain"] == "inmaricopa.com" else "control", a["url"])
    for a in ref_articles
]

raw_provider = OllamaProvider(base_url="http://127.0.0.1:11434", model_name=MODEL_TAG)
metered = _MeteredReplayProvider(raw_provider, concurrency=2)

track_b_articles = []
for idx, (group, url) in enumerate(cohort, start=1):
    metered.reset_counters()
    t0 = time.perf_counter()
    try:
        snapshot = await capture_webpage_fastpath(url, save_artifacts=False, allow_playwright_fallback=False)
        report = await evaluate_snapshot(snapshot, reg=registry, sign_result=False, provider=metered)
        entry = {
            "group": group,
            "url": url,
            "score": report.suspicion_score,
            "classification": report.classification,
            "emitted_violations": len(report.violations),
            "verified_grounded": sum(1 for v in report.violations if v.is_grounded),
            "llm_calls": metered.call_count,
            "cluster_errors": metered.error_count,
            "latency_ms": round((time.perf_counter() - t0) * 1000.0, 1),
        }
    except Exception as exc:
        entry = {"group": group, "url": url, "error": str(exc)}
    track_b_articles.append(entry)
    track_b_path.write_text(json.dumps({"model": f"ollama/{MODEL_TAG}", "articles": track_b_articles}, indent=2))
    print(f"[{idx}/{len(cohort)}] ({group}) {entry.get('classification', 'ERR')} ({entry.get('score', '-')}) — {url}", flush=True)

controls = [a for a in track_b_articles if a["group"] == "control" and "score" in a]
targets = [a for a in track_b_articles if a["group"] == "target" and "score" in a]
latencies = [a["latency_ms"] for a in track_b_articles if "latency_ms" in a]
track_b_summary = {
    "model": f"ollama/{MODEL_TAG}",
    "target_mean_score": round(statistics.mean(a["score"] for a in targets), 2) if targets else None,
    "controls_mean_score": round(statistics.mean(a["score"] for a in controls), 2) if controls else None,
    "controls_false_positives_above_low": sum(1 for a in controls if a["score"] > 40.0),
    "median_latency_ms": round(statistics.median(latencies), 1) if latencies else None,
    "articles": track_b_articles,
}
track_b_path.write_text(json.dumps(track_b_summary, indent=2))
print("Track B summary — ControlsMean:", track_b_summary["controls_mean_score"], "FP>40:", track_b_summary["controls_false_positives_above_low"], flush=True)
```

### Cell 10: Unload Weights (and Free Disk) Before Model #2
Before testing a second model on the same GPU tier, unload active weights from VRAM (uncomment `ollama rm` if sweeping multiple 14B–70B models so Colab's ephemeral ~100 GB disk doesn't fill up), then update `MODEL_TAG` in Cell 5 and re-run **Cells 5–10**:

```python
import httpx, subprocess

resp = httpx.post("http://127.0.0.1:11434/api/generate", json={"model": MODEL_TAG, "keep_alive": 0}, timeout=30.0)
resp.raise_for_status()
print(f"Unloaded {MODEL_TAG} from VRAM.", flush=True)
# Uncomment if sweeping multiple large models to reclaim Colab disk space:
# subprocess.run(["ollama", "rm", MODEL_TAG], check=False)
```

---

## 5. Interpreting Your Results & Verified Export

Compare your exported summary against our `v2.32.0` calibrated open-weights floor (`ollama/deepseek-r1:14b`):
- **Track A Minimum Bar:** `errors_count == 0`, `Satire == 100%`, `Rule μF1 >= 0.35`, `RawG >= 0.90`.
- **Track B Minimum Bar:** Clear separation between `target_mean_score` (closer to `55.65` reference) and `controls_mean_score` (lower is better; `< 35.0`), with `FP>40 <= 2/6` (and ideally `0/6` for unsupervised production deployment).

### Operational Survival Tips
- **3-minute `colab-mcp` RPC timeout is normal:** When an agent calls `run_code_cell` on a 10-minute sweep, the RPC times out at 3 minutes even though Colab keeps executing the cell. Never re-run on timeout—monitor non-destructively via `get_cells` and look for `flush=True` progress lines.
- **If an `async` cell refuses to stop:** Cells waiting inside `httpx` sometimes ignore the Colab UI Stop (■) button. Use **Runtime → Interrupt execution** (never *Disconnect and delete runtime*, which wipes `/content`), then **re-run Cell 4 only** to restart `ollama serve` because `SIGINT` terminates background child processes.
- **Keep secrets out of cells:** Never paste API keys or `HF_TOKEN` into cells. Read tokens via Colab Secrets (`from google.colab import userdata; userdata.get("KEY_NAME")`), or stick to ungated Ollama public tags.

### Cell 11: Export All Checkpoints BEFORE Switching GPU Tiers
Clicking **Runtime → Change runtime type** erases `/content`. For large exports, mount Google Drive (`from google.colab import drive; drive.mount('/content/drive')`) and copy `/content/checkpoints/`. For compact JSON checkpoints (<100 KB), bundle every file in `/content/checkpoints/` as a `gzip` + `base64` payload with its `sha256` checksum:

```python
import base64, gzip, hashlib, json
from pathlib import Path

ckpt_dir = Path("/content/checkpoints")
all_ckpts = {p.name: json.loads(p.read_text()) for p in sorted(ckpt_dir.glob("*.json"))}
bundle = json.dumps(all_ckpts).encode()
print("SHA256:", hashlib.sha256(bundle).hexdigest())
print("BEGIN_GZIP_B64")
print(base64.b64encode(gzip.compress(bundle)).decode())
print("END_GZIP_B64")
```

Decode and verify locally (paste the base64 block into `export.b64`):

```bash
base64 -d export.b64 | gunzip > benchmark_result.json
# Linux:
sha256sum benchmark_result.json
# macOS:
shasum -a 256 benchmark_result.json
```

---

## 6. Mandatory Teardown: Stop Burning Compute Units

### Cell 12: Terminate Colab Runtime
Once every exported JSON artifact is verified locally (matching `sha256` and zero errors), run one final cell to terminate the Colab VM immediately:

```python
from google.colab import runtime
print("All benchmark artifacts verified locally — releasing Colab GPU now.")
runtime.unassign()
```

If your browser tab disconnected mid-run, open **Runtime → Manage sessions** in Google Colab and manually terminate any orphaned GPU runtime.

---

## Related Guides

- **Why Track B matters:** Read [The Grounding Paradox](/blog/the-grounding-paradox-open-weights-on-real-news) for the full 6-model `v2.32.0` findings.
- **Running calibrated local models in production:** See [Zero-Cloud Sovereign Operations: Local LLMs](/docs/portability/local-llm-airgap).
- **Comparing results against committed baselines:** Compare metrics from your exported `benchmark_result.json` against `data/benchmarks/tournament_v2_32_open_weights.json`, and review [Cross-Model Pareto Benchmark](/docs/protocols/cross-model-pareto-benchmark).
