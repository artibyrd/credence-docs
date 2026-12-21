---
title: Building a Zero-Build Browser Extension (Manifest V3)
description: How to build a lightweight, zero-npm Chrome and Firefox extension to
  query Credence scores on active browser tabs.
since_version: v1.0.0
verified_version: v2.34.1
last_verified: 2026-12-20
last_edited: 2026-12-20
---

# Building a Zero-Build Browser Extension (Manifest V3)

Readers and researchers want real-time epistemic scores as they browse the web.

This guide shows how to build a **100% Zero-Build browser extension (Manifest V3)** for Chrome, Brave, Edge, and Firefox that connects to your local or remote Credence node with **0 npm dependencies**.

---

## 1. Extension Directory Structure

The extension follows a lean, zero-build directory layout:

| File | Purpose |
| :--- | :--- |
| `manifest.json` | Manifest V3 permissions and entry points |
| `popup.html` | Zero-build popup interface with Web Component badges |
| `popup.js` | FastMCP/HTTP API querying client |
| `icon.svg` | Resolution-independent extension icon |

---

## 2. The Manifest File (`manifest.json`)

```json
{
  "manifest_version": 3,
  "name": "Credence Epistemic Guard",
  "version": "1.0.0",
  "description": "Cryptographically verified journalistic ethics and fallacy auditing for active tabs.",
  "permissions": ["activeTab"],
  "action": {
    "default_popup": "popup.html",
    "default_icon": "icon.svg"
  }
}
```

---

## 3. Popup UI (`popup.html`) & Logic (`popup.js`)

### `popup.html`:
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div class="card">
    <div class="header">
      <span class="badge">Credence Guard</span>
      <h3 id="site-title">Auditing Tab...</h3>
    </div>
    <div id="score-val" class="score">--</div>
    <div id="status-tag" class="tag">QUERYING NODE</div>
    <div id="violations-list" class="findings"></div>
  </div>
  <script src="popup.js"></script>
</body>
</html>
```

### `popup.js`:
```javascript
async function auditCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url.startsWith('http')) return;

  document.getElementById('site-title').textContent = new URL(tab.url).hostname;

  try {
    // Public read-only badge lookup (never embed CREDENCE_ADMIN_API_KEY in browser code).
    // For operator-only local nodes, POST /api/audit?profile=offline with Bearer auth instead.
    const res = await fetch(
      `http://localhost:8000/api/v1/badge/${encodeURIComponent(tab.url)}`
    );

    if (res.status === 404) {
      document.getElementById('status-tag').textContent = 'UNAUDITED';
      return;
    }
    const report = await res.json();
    document.getElementById('score-val').textContent = report.suspicion_score.toFixed(1);
    document.getElementById('status-tag').textContent = report.classification;
  } catch (err) {
    document.getElementById('status-tag').textContent = 'NODE OFFLINE';
  }
}

document.addEventListener('DOMContentLoaded', auditCurrentTab);
```

---

## 4. Loading the Extension in Chrome

1. Open `chrome://extensions/` in Chrome.
2. Toggle on **Developer Mode** (top right).
3. Click **Load Unpacked** and select the `credence-extension/` folder.
4. Click the Credence icon on any active webpage to see cached epistemic audit scores.

Widget API responses are covered by `tests/integration/test_widget_api.py`.
