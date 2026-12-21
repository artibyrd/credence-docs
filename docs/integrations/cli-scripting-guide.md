---
title: CLI Automation & Shell Scripting Guide
description: Advanced shell automation using JSON output, jq filtering, parallel batch
  processing with xargs, and CI/CD PR review gates.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
last_edited: 2026-12-20
---

# CLI Automation & Shell Scripting Guide

The **`credence` CLI** is built with rich formatting for human terminals and structured JSON streams for shell automation, CI/CD pipelines, and data processing.

### CLI Exit Codes & CI Behavior

`credence check` (alias: `audit`) exits 0 when a report is produced and 1 if auditing returns no report. To gate CI on a suspicion score threshold, parse `--format json` with `jq`:

| Exit Code | Meaning | Recommended CI Action |
| :--- | :--- | :--- |
| **0** | Report generated (check `.suspicion_score` in JSON) | Inspect score with `jq` to decide pass/fail |
| **1** | No report returned / execution failure | Fail CI step and inspect logs |

> [!TIP]
> **Zero-Cost CI Runs**: Pass `--profile offline` in GitHub Actions or GitLab CI to run deterministic structural heuristics in under 0.1s at $0.00 token spend.

---

## 1. JSON Output & `jq` Filtering

Extract specific fields from an audit report using `--format json`:

```bash
# Get the calibrated suspicion score
credence check https://example.com/article --format json | jq '.suspicion_score'
# Output: 42.5

# List all grounded violation quotes
credence check https://example.com/article --format json | jq -r '.violations[].quote_or_element'

# Extract the Ed25519 signature and evaluator key
credence check https://example.com/article --format json | jq '{evaluator: .node_pubkey, sig: .node_signature}'
```

---

## 2. Parallel Batch Processing with `xargs`

To audit an entire list of URLs in parallel using local multi-core concurrency:

```bash
# urls.txt contains 50 target links
cat urls.txt | xargs -n 1 -P 4 -I {} credence check {} --profile offline --format compact
```

---

## 3. GitHub Actions CI PR Review Gate

Add an epistemic check to pull requests modifying documentation or external citations:

```yaml
name: Epistemic Link Verification

on:
  pull_request:
    paths: ['docs/**', 'README.md']

jobs:
  verify-links:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.12'

      - name: Install Credence
        run: pip install credence

      - name: Audit Extracted URLs
        run: |
          # Extract all http links from markdown and audit
          grep -oP 'https?://[^\s\)]+' README.md | while read -r url; do
            score=$(credence check "$url" --profile offline --format json | jq '.suspicion_score')
            echo "Audited $url: Score $score"
          done
```

---

## 4. Automated Feed Discovery & Sifter Management

Automate dynamic RSS/Atom discovery and run real-time background sifting:

```bash
# List subscribed feeds and Sentinel status
credence feeds list

# View subscribed feed status
credence feeds status

# Trigger an on-demand sifter cycle (continuous polling runs inside `credence serve`)
credence sifter --burst
```

---

## 5. Daily Morning Epistemic Digest Generation

Compile the 24-hour Morning Epistemic Digest in the terminal (for JSON output, use the FastMCP `credence_generate_digest(hours=24)` tool or `credence://digest/morning`):

```bash
# Display the past 24 hours in the terminal
credence digest --hours 24
```

---

## 6. Multi-Modality Badge Studio CLI Automation

Generate vector SVG badges or embeddable Web Component markup across node, publisher, and attestation modalities:

```bash
# Export Publisher Trust Badge (DCI) as vector SVG
credence badge export reuters.com --modality publisher --style pill --output ./reuters_badge.svg

# Export Article Attestation Web Component markup
credence badge export https://example.com/article --modality attestation --format component

# Export Node Merit Anchor SVG
credence badge export sprout_node --modality node --style shield --output ./node_merit.svg
```

---

## 7. P2P Swarm Topology & Byzantine Quorum

Inspect active mesh reality and Byzantine fault tolerance limits ($f = \lfloor (N-1)/3 \rfloor$):

```bash
# Query live mesh status with fault tolerance capacity
credence merit --mesh
```

---

## 8. Volunteer Worker Daemon Automation

Run an automated volunteer worker contributing compute to the public mempool:

```bash
# Basic worker connecting to community node
uvx --from git+https://github.com/artibyrd/credence credence worker --node https://credence.run

# Worker running local Ollama open-weights model
uvx --from git+https://github.com/artibyrd/credence credence worker \
  --node https://credence.run \
  --model ollama/llama3.3:70b

# Or OpenAI-compatible endpoint (vLLM / LM Studio / Ollama /v1)
uvx --from git+https://github.com/artibyrd/credence credence worker \
  --node https://credence.run \
  --model llama3.3:70b \
  --api-base http://localhost:11434/v1

# Paired worker with Self-Serve Affinity accelerating local IDE queries
uvx --from git+https://github.com/artibyrd/credence credence worker --node https://credence.run --affinity my-dev-workstation
```

---

## 9. Cryptographic Identity Key Custody

Manage your Ed25519 node and worker identity keys across machines:

```bash
# Display active public key and fingerprint
credence key show

# Export private key to secure PEM backup
credence key export --out ~/.credence/backup_identity.key
credence key export  # Print ASCII PEM to stdout for secret managers

# Import private key on a new workstation
credence key import ~/.credence/backup_identity.key

# Generate a fresh keypair (with overwrite protection)
credence key generate --force
```

> [!TIP]
> **Container & Headless Injection**: Pass your private key via `CREDENCE_NODE_KEY_PEM` environment variable in Docker, Kubernetes, or Cloud Run without writing to disk.
