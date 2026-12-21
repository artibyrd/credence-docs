---
title: 'Feature Walkthrough: Webpage & Prose Epistemic Auditing'
description: Comprehensive multi-interface walkthrough for auditing live URLs and
  raw prose text across CLI, FastMCP 2.0, Python SDK, and Zero-Build Web UI.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 1
last_edited: 2026-12-20
---

# Feature Walkthrough: Webpage & Prose Epistemic Auditing

Learn how to audit live URLs and raw prose against journalistic ethics (SPJ), logical fallacies (IEP), and deceptive patterns across CLI, FastMCP 2.0, Python, Web UI, and Textual TUI.

> [!NOTE]
> Selecting a tab below saves your preference in `localStorage` so tabbed examples across the portal stay aligned with your workflow.

---

## 1. Auditing a Live Webpage URL

Audit any public URL for unsupported claims, missing citations, deceptive framing, or satire.

:::tabs
=== CLI
```bash
# Default CLI profile: Gemini 4 Hydrogen (minimal thinking)
credence audit "https://arstechnica.com/science/2026/08/fusion-breakthrough"

# Zero-token offline structural heuristics (experimental, 25% confidence ceiling)
credence audit "https://arstechnica.com/science/2026/08/fusion-breakthrough" --profile offline

# Deeper analysis with Gemini 4 Neon (high thinking) and Carbon escalation
credence audit "https://arstechnica.com/science/2026/08/fusion-breakthrough" --profile ultra --format json
```

=== FastMCP 2.0 (Claude / Cursor)
```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "credence_check_url",
    "arguments": {
      "url": "https://arstechnica.com/science/2026/08/fusion-breakthrough",
      "profile": "balanced"
    }
  }
}
```

=== Python SDK
```python
import asyncio
from credence.config import COST_PROFILES, CostProfile
from credence.pipeline.evaluator import audit_url

async def main():
    report = await audit_url(
        url="https://arstechnica.com/science/2026/08/fusion-breakthrough",
        profile_override=COST_PROFILES[CostProfile.BALANCED],
    )
    print(f"Suspicion Score: {report.suspicion_score}")
    print(f"Classification: {report.classification}")
    print(f"Ed25519 Signature: {(report.node_signature or '')[:16]}")

asyncio.run(main())
```

=== Zero-Build Web UI
1. Navigate to **[credence.report](https://credence.report)** in your browser.
2. Enter `https://arstechnica.com/science/2026/08/fusion-breakthrough` into the URL field.
3. Select **Balanced** (Gemini 4 Hydrogen with Neon escalation).
4. Click **Run Epistemic Audit** to view grounded findings and character-offset citations.

=== Textual TUI Workstation
1. Launch `credence tui`.
2. Press `/` to open the **Target URL Audit** modal.
3. Enter `https://arstechnica.com/science/2026/08/fusion-breakthrough` and press `Enter`.
4. Inspect the split-screen report (summary banner, findings table, and cited excerpts).

![Credence TUI Inspector](../../assets/tui/01-inspector-rich.svg)
:::

---

## 2. Auditing Raw Unstructured Prose

When checking draft articles, emails, or offline snippets, evaluate raw text directly without scraping overhead.

:::tabs
=== CLI
```bash
# Audit raw text piped over stdin
echo "Preliminary in-vitro lab studies definitively prove that green tea cures all human cancers." | credence evaluate -

# Audit text read from a local markdown file
cat draft_article.md | credence evaluate - --profile balanced
```

=== FastMCP 2.0 (Claude / Cursor)
```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "credence_evaluate_text",
    "arguments": {
      "text": "Preliminary in-vitro lab studies definitively prove that green tea cures all human cancers.",
      "title": "Draft Medical Report"
    }
  }
}
```

=== Python SDK
```python
from credence.pipeline.evaluator import evaluate_standalone_text

report = await evaluate_standalone_text(
    text="Preliminary in-vitro lab studies definitively prove that green tea cures all human cancers.",
    title="Draft Medical Report",
)

for v in report.violations:
    print(f"[{v.rule_id}] Sev {v.severity}: {v.quote_or_element}")
```

=== Textual TUI Workstation
1. In `credence tui`, press `/` to audit content from the terminal inspector.
2. Press `v` to cycle epistemic view lenses (**Rich**, **Compact**, and **Forensic**).
3. Review flagged violations alongside exact quoted text.

![Credence TUI Compact View](../../assets/tui/02-inspector-compact.svg)
:::

---

## 3. Verifying Cryptographic Attestations

Verify an Ed25519 signature over canonical RFC 8785 JSON bytes (deterministic key ordering for exact hash matching).

:::tabs
=== CLI
```bash
credence verify attestation.json
```

=== FastMCP 2.0 (Claude / Cursor)
```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "credence_verify_attestation",
    "arguments": {
      "signed_attestation_json": "{\"content_sha256\": \"...\", \"node_signature\": \"...\"}"
    }
  }
}
```

=== Python SDK
```python
from credence.identity import verify_attestation_signature
from credence.pipeline.schemas import AuditReport

report = AuditReport.model_validate(attestation_dict)
is_valid = verify_attestation_signature(report)
print(f"Attestation Valid: {is_valid}")
```

=== In-Browser WebCrypto
```javascript
// Pure client-side verification with W3C Web Cryptography API
const isValid = await window.crypto.subtle.verify(
  "Ed25519",
  publicKey,
  signatureBytes,
  canonicalJsonBytes
);
```

=== Textual TUI Workstation
1. Launch `credence tui` and select any audit in the **Recent Audits** sidebar.
2. Check the signature verification indicator in the header.
3. Press `7` to jump to the **Node Identity** pane and inspect your local Ed25519 public key.

![Credence Node Identity](../../assets/tui/10-node-identity.svg)
:::

---

## 4. Interface Comparison

| Interface | URL Audit | Raw Prose | Best For |
| :--- | :--- | :--- | :--- |
| **CLI** (`credence`) | `credence audit` | `credence evaluate` | Scripts and CI pipelines |
| **FastMCP 2.0** | `credence_check_url` | `credence_evaluate_text` | Claude, Cursor, and agents |
| **Python SDK** | `audit_url()` | `evaluate_standalone_text()` | Apps and data notebooks |
| **Web UI / TUI** | [credence.report](https://credence.report) / `/` | Textarea / `/` | Interactive review |

Use `credence verify` (CLI), `credence_verify_attestation` (MCP), `verify_attestation_signature()` (Python), or `window.crypto.subtle.verify` (browser) to validate Ed25519 receipts offline.

> [!TIP]
> Pass `--profile offline` in hermetic CI jobs for zero-token structural checks with zero network calls.
