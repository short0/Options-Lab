# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### Options Lab (`artifacts/options-lab`)
- **Type**: react-vite, served at `/`
- **Purpose**: Options trading learning sandbox with payoff charts and strategy presets
- **Pages**: `/` (Home), `/lab` (Lab workspace)
- **Key files**:
  - `src/lib/options-math.ts` — payoff calculation logic for all 4 strategies
  - `src/lib/presets.ts` — preset data (Long Call, Long Put, Covered Call, Protective Put)
  - `src/lib/store.ts` — useReducer-based state with full undo/redo + localStorage persistence
  - `src/components/payoff-chart.tsx` — Recharts payoff visualization
  - `src/components/navbar.tsx` — navigation with theme toggle and undo/redo
  - `src/pages/home.tsx` — landing page with hero, preset cards, how-it-works
  - `src/pages/lab.tsx` — 3-panel lab: controls, chart, trade summary
- **Features**: Theme toggle (light/dark), undo/redo (Ctrl+Z), localStorage persistence, strategy comparison mode, scenario quick-actions, "Explain this setup" learning panel, simulated/live mode toggle

### API Server (`artifacts/api-server`)
- **Type**: Express API served at `/api`
- **Purpose**: Backend stub (not used by Options Lab — all data is client-side)
