---
title: 'Tutorial 04: Scaffolding a Sovereign Organization in 60 Seconds'
description: Scaffold independent sovereign federation organizations (credence init-org), configure root keys, and deploy multi-cloud Terraform.
since_version: v1.11.0
verified_version: v2.34.1
last_verified: 2026-12-20
sidebar:
  order: 4
last_edited: 2026-12-20
---

# Tutorial 04: Scaffolding a Sovereign Organization in 60 Seconds

In this tutorial, you will scaffold an independent, white-labeled Credence organization workspace, generate its Ed25519 signing keypair, and validate infrastructure deployment settings with Terraform.

---

## 1. Scaffolding Your Organization

`credence init-org` takes two positional arguments — organization name and apex domain — plus optional `--cloud` (gcp, cloudflare, or multi-cloud) and `--output` flags:

```bash
credence init-org "Cascade Investigative Bureau" "cascade.org" \
  --cloud multi-cloud \
  --output ./cascade-sovereign-mesh
```

### What `credence init-org` Generates

| Path | Purpose |
| :--- | :--- |
| `credence.json` | JSON manifest with org name, apex domain, catalogs, and seed peers |
| `org-config.yaml` | YAML config including `cloud_provider` and catalog list |
| `keys/root.pub` | Placeholder file for your organization's root public key |

For a fuller scaffold, call `generate_mesh_org()` in `credence/mesh/org.py`:
- Generates a fresh Ed25519 keypair under `keys/`.
- Writes `terraform.tfvars` and static JSON taxonomy mirrors under `static/taxonomies/v1/`.
- Creates branded starter web files (`index.html` and `install.sh`) under `web/`.

---

## 2. Generating Your Root Ed25519 Keypair

Because the CLI scaffold writes a placeholder `keys/root.pub`, generate a real Ed25519 keypair using `credence key generate` (which creates a private key with restricted POSIX permissions):

```bash
cd cascade-sovereign-mesh

# Generate a new Ed25519 keypair at a custom path
credence key generate --key-file keys/root.key

# Inspect the key fingerprint and public key
credence key show --key-file keys/root.key
```

Store `keys/root.key` securely offline and never commit private keys to Git.

---

## 3. Validating and Deploying Infrastructure

Credence keeps its Terraform modules in a single flat `terraform/` directory inside the `credence` repository. Use the Justfile wrappers to validate and plan changes before applying:

```bash
# Format-check and validate Terraform modules (safe, offline)
just tf-validate

# Preview infrastructure changes for your target environment
just tf-plan prod

# Apply after reviewing the plan (requires confirmation)
just tf-apply prod
```

To verify scaffolding behavior in unit tests without touching cloud resources, run:

```bash
poetry run pytest tests/unit/cli/test_org.py -v
```

---

## 4. Next Steps

- [Tutorial 05: 3-Node Mesh Quickstart](05-mesh-quickstart.md)
- [White-Label Sovereign Federation Protocol](../protocols/white-label.md)
- [Multi-Tenant Org Subdomain Federation Cookbook](../cookbooks/multi-tenant-org-subdomain-federation.md)
