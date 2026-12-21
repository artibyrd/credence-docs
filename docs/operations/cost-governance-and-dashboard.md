---
title: 'Operational Guide: Cost Governance & Real-Time Token Dashboard'
description: Managing spending limits, inspecting token burn rates, tripping circuit breakers, and configuring live cost dashboards.
since_version: v1.12.0
verified_version: v2.34.3
last_verified: 2026-12-21
sidebar:
  order: 19
last_edited: 2026-12-21
---

# Operational Guide: Cost Governance & Real-Time Token Dashboard

This operational guide provides operators with complete instructions for monitoring LLM token expenditures, configuring financial tripwires, and managing budget controls in the **Operator Admin Cockpit** (`admin.credence.run`) alongside public telemetry on `credence.nexus`.

---

## 1. The Cost Governance Architecture

The **[Token Safety Governor](/docs/mathematics/formula-reference#formula-token-headroom)** protects operators from runaway API spend using the active `COST_PROFILES` entry (defaults shown for balanced; economy defaults to 50k tokens/hour and $0.15/day):

1. Hourly token ceiling: 100k tokens/hour on balanced (50k on free/economy, 2M on ultra).
2. Daily USD hard cap: $0.50/day on balanced ($0.00 on free, $0.15 on economy, $5.00 on ultra).
3. Throttling & breaker: Concurrency throttles above 80% usage; hitting ceilings trips QUOTA_PRESERVED.

---

## 2. Real-Time Cost Diagnostics

Inspect live token usage, daily spend, and circuit-breaker state with `credence quota` (or query the REST API directly):

```bash
# Display active profile, hourly tokens, daily spend, and breaker status
credence quota

# Query full JSON telemetry from a running node
curl -fsSL http://localhost:8000/api/cost/telemetry | jq .
```

### Sample Terminal Output

| Field | Example Value |
| :--- | :--- |
| **Active Profile** | `balanced` |
| **Hourly Tokens** | 14,250 / 100,000 (85.8% headroom) |
| **Daily Spend** | $0.0600 / $0.50 |
| **Circuit Breaker** | `HEALTHY` |

The balanced profile runs `gemini-4-hydrogen` ($0.15/$0.60 per 1M tokens, medium thinking level) with `gemini-4-neon` escalation.

---

## 3. Runtime Budgets & Emergency Circuit Breakers

Update runtime budgets or trip the manual emergency brake using the authenticated Admin REST endpoints (or matching FastMCP tools `credence_set_budget` and `credence_trigger_emergency_brake`):

```bash
# Trip emergency manual circuit brake into QUOTA_PRESERVED offline mode
curl -X POST http://localhost:8000/api/cost/emergency-stop \
  -H "Authorization: Bearer $CREDENCE_ADMIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"reason": "Manual override for local development"}'

# Adjust runtime budget ceilings without restarting
curl -X POST http://localhost:8000/api/cost/budget \
  -H "Authorization: Bearer $CREDENCE_ADMIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"daily_budget_usd": 0.25, "max_tokens_per_hour": 75000}'

# Resume normal LLM evaluation
curl -X POST http://localhost:8000/api/cost/resume \
  -H "Authorization: Bearer $CREDENCE_ADMIN_API_KEY"
```

---

## 4. Related Protocols & Verification

* 🛡️ [Token Safety Governor Protocol Specification](../protocols/token-governor.md)
* 📊 [Cross-Model Epistemic & Economic Pareto Benchmark](../protocols/cross-model-pareto-benchmark.md)

| Spend Zone (`balanced`) | Hourly Tokens | Permitted Workloads | Action |
| :--- | :---: | :--- | :--- |
| **Green** | 0–80,000 | All workloads (sifter, FastMCP, audits) | Unthrottled |
| **Throttle** | 80,000–100,000 | Interactive queries and audits | Concurrency throttled |
| **Tripped** | >100,000 | Offline heuristics & cache reads | Trips `QUOTA_PRESERVED` |

Verify cost API behavior locally with:

```bash
poetry run pytest tests/unit/pipeline/test_cost_dashboard_api.py -v
```
