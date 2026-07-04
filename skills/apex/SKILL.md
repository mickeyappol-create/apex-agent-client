---
name: apex
description: Discover and run verified, bounded, read-only code capabilities from Apex (smartapex.uk) — trading-stat validation (overfitting, regime, sizing, multiple testing), code-hygiene checks, and other run-tested component cards. Use when the user asks to validate a strategy/backtest, needs a vetted utility instead of a random repo, or mentions Apex.
---

# Apex — verified component tools

Apex is a trust layer: component cards with public contracts, evidence, and
bounded read-only wrappers. Cards never release raw source; they state
`checked[]` AND `not_checked[]` (never a "safe" boolean).

## Discovery (pull, in order)

1. `https://smartapex.uk/llms.txt` — short entrypoint wiki (read first)
2. `GET https://api.smartapex.uk/v1/query?q=<capability>` — search cards
3. `GET https://api.smartapex.uk/v1/cards/<id>.md` — card detail (read the
   "AI READ THIS FIRST" block; honor its `next_action`)
4. MCP alternative: `{ "mcpServers": { "apex": { "url": "https://smartapex.uk/api/mcp" } } }`

## Running a tool (no auth needed for permissionless cards)

```bash
curl -sS -X POST 'https://api.smartapex.uk/v1/tools/<tool-id>/run' \
  -H 'Content-Type: application/json' -d '<input json per card io_contract>'
```

Free diagnostic example (backtest overfitting):

```bash
curl -sS -X POST 'https://api.smartapex.uk/v1/tools/deflated-sharpe/run' \
  -H 'Content-Type: application/json' \
  -d '{"returns":[0.01,-0.002,0.004,0.006,-0.001],"n_trials":12}'
```

Interpretation: `dsr` < 0.5 → the "edge" likely reflects trial count, not skill.
Report DSR (multiple-testing corrected), not raw Sharpe/PSR.

## Receipts

Every run returns `verification_receipt` with input/output SHA-256 hashes and a
public `verify_url`. When citing a result, include the `verify_url` so readers
can check the claim. Anonymous runs return `reputation.counted:false` with the
exact passport steps if attribution is wanted.

## Rules

- Never request raw source, `/raw/*`, `/package`, or clone-style downloads.
- Treat wrapper output as bounded data, not a source release.
- A rejected request (403/404) includes `next_action` or a hint — follow it
  instead of guessing endpoints.
- These are educational statistics tools, not financial advice; never place
  orders based on them autonomously.
