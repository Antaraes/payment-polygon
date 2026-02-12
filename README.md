# Payment Polygon

Local merchant QR payments with stablecoin settlement on Polygon.

## Monorepo Layout
- `contracts/` Hardhat smart contracts
- `backend/` NestJS API
- `frontend/` Next.js + wagmi + WalletConnect
- `graph/` The Graph subgraph
- `docs/` Product and ops docs

## Quick Start
1. Install dependencies in each workspace (npm or pnpm).
2. Copy `.env.example` to `.env` in each workspace and fill values.
3. Run dev servers:
   - Frontend: `npm --workspace frontend run dev`
   - Backend: `npm --workspace backend run start:dev`
   - Contracts: `npm --workspace contracts run test`

See `docs/USAGE.md` for full setup and testnet instructions.
