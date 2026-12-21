---
title: 'Cookbook: Browser Extension MV3 Zero-Hop Edge Verification'
description: Building a Manifest V3 browser extension with IndexedDB local caching, sub-10ms edge verification, and WebCrypto.
since_version: v1.11.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 5
last_edited: 2026-12-20
---

# Cookbook: Browser Extension MV3 Zero-Hop Edge Verification

This cookbook demonstrates how to build a high-speed **Manifest V3 Chrome/Edge Browser Extension** that evaluates live web pages with **zero-hop local IndexedDB caching** and sub-10ms Anycast verification.

---

## 1. The Zero-Hop Query Flow

| Query Flow Stage | Subsystem / Storage Layer | Cache Lookup Condition | Epistemic Outcome & Latency |
| :--- | :--- | :--- | :--- |
| **1. Page Navigation** | Browser Extension Content Script | Computes document body SHA-256 DOM hash | Immediate in-browser trigger |
| **2. Local IndexedDB** | Extension IndexedDB Storage | Checks local client-side digest cache | **Cache Hit (<1ms)**: Render badge instantly |
| **3. Edge CDN Cache** | Cloudflare Global CDN (`credence.report`)| Queries edge KV / Cache API | **Cache Hit (<15ms)**: Adopt signed Ed25519 receipt |
| **4. Origin Background Sifter**| Cloud Run Compute Engine | Dispatches asynchronous audit job | Mint fresh attestation without blocking UI |

---

## 2. Manifest V3 Configuration (`manifest.json`)

```json
{
  "manifest_version": 3,
  "name": "Credence Epistemic Trust Lens",
  "version": "2.16.2",
  "description": "Verifiable journalistic ethics, citation grounding, and trust scoring directly in your browser.",
  "permissions": ["activeTab", "storage"],
  "host_permissions": ["https://credence.report/*", "https://docs.credence.run/*"],
  "action": {
    "default_popup": "popup.html",
    "default_icon": "icons/shield-48.png"
  },
  "content_scripts": [
    {
      "matches": ["http://*/*", "https://*/*"],
      "js": ["content.js"]
    }
  ]
}
```

---

## 3. In-Browser Verification (`content.js`)

```javascript
// Compute DOM hash and query verification
async function verifyActivePage() {
  const text = document.body.innerText;
  const encoder = new TextEncoder();
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(text));
  const hashHex = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');

  // Check local cache
  const cached = await chrome.storage.local.get(hashHex);
  if (cached[hashHex]) {
    renderBadge(cached[hashHex]);
    return;
  }

  // Query Cloudflare Edge read-only badge endpoint (content_sha256 uses sha256: prefix)
  const res = await fetch(`https://credence.report/api/v1/badge/sha256:${hashHex}`);
  if (res.ok) {
    const receipt = await res.json();
    await chrome.storage.local.set({ [hashHex]: receipt });
    renderBadge(receipt);
  }
}
```

Edge caching headers are verified by `tests/governance/test_edge_cache_headers.py`.

---

## 4. Related Guides

* [Building a Zero-Build Browser Extension Guide](../integrations/browser-extension-mv3.md)
* [The Invariant Bible](../invariants.md) — Universal 4-Way Feature Parity
