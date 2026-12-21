---
title: White-Label Sovereign Federation
description: Multi-tenant sovereign organization federation, custom DNS namespaces, signed seed trees, and decentralized identity.
since_version: v1.11.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 12
last_edited: 2026-12-20
---

# White-Label Sovereign Federation Protocol

The **White-Label Sovereign Federation Protocol** enables independent news organizations, academic institutions, municipal governments, and enterprise consortia to scaffold, brand, and operate autonomous Credence trust networks with 100% cryptographic sovereignty.

---

## 1. Sovereign Federation Architecture

In a white-label deployment, the organization does not depend on centralized Credence infrastructure. Instead, the entity establishes:
1. **Sovereign Root Keys (`root.pub`)**: Independent Ed25519 root authority for signing taxonomies, standard ratifications, and node certifications.
2. **Custom Multi-Domain Edge Topologies**: Organization-specific apex domains (e.g., `trust.acmenews.org`, `verify.healthconsortium.org`) with zero-build edge routing.
3. **Dedicated Subject Namespaces**: Namespaced taxonomy catalogs (e.g., `acme.finance.*`, `consortium.clinical.*`) coexisting with global Tier 0 standards (SPJ Ethics, IEP Fallacies).



---

## 2. Deploying Your Sovereign Mesh

Scaffolding a sovereign federation takes under 60 seconds using the `credence init-org` CLI command:

```bash
# Initialize sovereign organization repository structure
$ credence init-org "Acme Investigative Syndicate" acmenews.org --cloud gcp
```

Generated directory topology (`credence/cli/commands/org.py`):
* 📄 **`credence.json`**: Organization metadata, apex domain, catalogs, and peer seeds
* 📄 **`org-config.yaml`**: YAML configuration mirror with cloud provider selection
* 📁 **`keys/`**: Root authority placeholder (`keys/root.pub`) for replacing with your Ed25519 root key
*(Pair with the repository's `terraform/` templates and `web/` zero-build assets for hosted multi-domain deployment.)*

### Step 1: Configure Custom DNS Endpoints
The organization points its DNS CNAME and SRV records to Cloudflare Edge CDN and Cloud Run compute backends:
```ini
; Edge CDN & Documentation Portal
docs.trust.acmenews.org.   IN CNAME   custom.credence.run.cdn.cloudflare.net.
; Gossip Peer Discovery SRV Record
_credence-mesh._tcp.acme   IN SRV 10 60 8765 node1.trust.acmenews.org.
```

### Step 2: Provision Cloud Infrastructure (Terraform)
```bash
# Deploy isolated GCP Cloud Run and Cloudflare Worker edge routes
$ cd terraform/gcp
$ terraform init
$ terraform apply -var="org_domain=acmenews.org"
```

### Step 3: Publish Signed Seeds & Web of Trust
The organization generates and publishes its signed bootstrap seed manifest via the seed tooling:
```bash
$ credence seeds generate --output keys/peers.json
$ just publish-seeds false
```

---

## 3. Epistemic Cross-Federation Interoperability

Sovereign organizations can peer with the global Credence network while maintaining absolute local editorial autonomy:
- **Asymmetric Trust Peering**: An organization may consume global audit attestations for general wire news while enforcing strict custom taxonomy rules for regional municipal claims.
- **Selective Quarantine Rules**: Organizations can define local domain soft-quarantine policies without impacting peer meshes.
- **Cryptographic Web-of-Trust**: Cross-signing root keys allows partner organizations to accept each other's attestations with zero token re-computation.

---

## 4. Administrative CLI Reference

```bash
# Inspect configured bootstrap seeds
$ credence seeds list

# Export a live SVG merit badge with organization branding
$ credence badge export acme --node acme --theme dark --output assets/acme-trust-badge.svg

# Validate multi-cloud Terraform templates and edge worker status
$ just tf-validate
$ just edge-status
```

---

## 5. Related Guides & Blueprints

* 🏛️ [Tutorial 04: Sovereign Org Scaffolding](../tutorials/04-sovereign-org-scaffolding.md)
* 📘 [The Invariant Bible](../invariants.md) — 3-Plane Deployment Governance
* 🛠️ [Multi-Tenant Org Subdomain Federation Cookbook](../cookbooks/multi-tenant-org-subdomain-federation.md)

---
## White-Label Multi-Tenant Federation Architecture

Organizations can deploy independent white-label verification portals with custom domain routing:

| White-Label Component | Configuration Parameter | Multi-Tenant Isolation |
| :--- | :--- | :--- |
| **Custom Taxonomy** | `config/org.yaml` | Scoped to organization slug |
| **Root Public Key** | `keys/root.pub` | Independent Ed25519 trust anchor |
| **Edge Domain Route** | `_worker.js` | Cloudflare KV subdomain dispatch |
| **Zero-Build Branding** | `web/index.html` | Custom CSS variables and logo SVGs |

```bash
# Initialize new white-label federation portal
$ credence init-org "Acme News Trust" acme.trust.credence.run
```
