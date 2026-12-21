---
title: 'Cookbook: Multi-Tenant Org Subdomain Federation'
description: Dynamic wildcard subdomain routing, tenant isolation, and custom branding for white-labeled organizations.
since_version: v1.11.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 6
last_edited: 2026-12-20
---

# Cookbook: Multi-Tenant Org Subdomain Federation

This cookbook demonstrates how to configure wildcard subdomain dispatching (`*.trust.example.com`) across Cloudflare Workers and Cloud Run to host multiple white-labeled newsroom tenants on a single shared compute plane.

---

## 1. Multi-Tenant Architecture Overview

| Request Routing Layer | Component Technology | Action Executed | Tenant Security Boundary |
| :--- | :--- | :--- | :--- |
| **1. Inbound Ingress** | Browser / API Client | Navigates to `https://acme.trust.credence.run` | DNS wildcard routing |
| **2. Edge Worker Dispatch** | Cloudflare Workers (`_worker.js`) | Extracts slug `acme` & loads tenant KV config | Zero-build edge routing |
| **3. Epistemic Compute** | Cloud Run (`credence-server`) | Evaluates assertions under `acme` taxonomy namespace | Epistemic tenant isolation |
| **4. Attestation Custody** | RFC 8785 Canonical JSON | Signs receipts with `acme` Ed25519 tenant key | Sovereign cryptographic custody |

---

## 2. Configuring Cloudflare Wildcard DNS

Add a wildcard DNS CNAME record in your domain registrar:
```ini
# Point wildcard subdomain to your Cloudflare Worker custom route target
*.trust.example.com.   IN CNAME   <your-worker-hostname>.workers.dev.
```

---

## 3. Dynamic Tenant Dispatch in `_worker.js`

```javascript
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const hostParts = url.hostname.split('.');
    
    // Extract tenant prefix if present
    const tenantSlug = hostParts.length >= 4 ? hostParts[0] : 'default';
    
    // Inject tenant header into upstream compute request
    const modifiedRequest = new Request(request, {
      headers: new Headers({
        ...Object.fromEntries(request.headers),
        'X-Credence-Tenant': tenantSlug,
      })
    });
    
    return await fetch(env.COMPUTE_UPSTREAM_URL, modifiedRequest);
  }
};
```

Subdomain dispatch is covered by `tests/integration/test_env_subdomain_dispatch.py`.

---

## 4. Related Protocols & Blueprints

* [White-Label Sovereign Federation Protocol](../protocols/white-label.md)
* [Zero-Build Edge Routing Blueprint](../blueprints/zero-build-edge-routing-and-subdomain-dispatch.md)
