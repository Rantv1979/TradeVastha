# SMC Market Scanner

A colourful trading terminal for scanning Indian stocks, Gold, and Bitcoin across multiple timeframes with SMC-based directional signals, entries, targets, and stop losses.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/smc-market-scanner/src/App.tsx` — scanner shell, simulated market data, timeframe and market interactions, signal readouts
- `artifacts/smc-market-scanner/src/index.css` — terminal theme, responsive layout, chart and motion styling
- `artifacts/smc-market-scanner/.replit-artifact/artifact.toml` — web artifact routing and workflow configuration
- `attached_assets/` (preserved in the conversation workspace) — source NSE scanner and Gold/Crypto EA references

## Architecture decisions

- The terminal uses public Binance spot endpoints for live BTC/USDT and PAXG/USDT data, while Indian stock fixtures remain simulated until an NSE provider is selected.
- The scanner UI models the supplied EAs' confluence approach: multi-timeframe structure, liquidity, order blocks/FVGs, trend regime, score threshold, and minimum 1:2 risk/reward.
- Live Crypto and Gold feed states are explicit in the UI; the app keeps a safe fixture fallback if the public feed is unavailable.

## Product

- Market tabs for Indian Stocks, Crypto, and Gold
- 5m, 15m, 1H, and 4H timeframe controls
- Symbol selection with bullish/bearish bias, score, setup, Entry, Target, SL, and RR
- Confluence dossier, model telemetry, scan refresh, clear state, and responsive mobile navigation

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
