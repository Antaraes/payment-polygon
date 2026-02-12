# Usage and Testing

This repo provides a production-ready scaffold for local merchant QR payments using stablecoins on Polygon.

## Architecture
- Smart contracts: Hardhat + Solidity
- Frontend: Next.js + wagmi + WalletConnect
- Backend/API: NestJS
- Database: PostgreSQL
- Indexing: The Graph (subgraph)
- RPC provider: Alchemy/Infura
- Monitoring: Tenderly + OpenTelemetry/Datadog (integration placeholders)

## Environment Setup
Create `.env` files from the examples:
- `contracts/.env.example`
- `backend/.env.example`
- `frontend/.env.example`

## Local Dev
1. Install dependencies in each workspace (npm or pnpm):
   - `npm --workspace contracts install`
   - `npm --workspace backend install`
   - `npm --workspace frontend install`
   - `npm --workspace graph install`
2. Run services:
   - Contracts: `npm --workspace contracts run test`
   - Backend: `npm --workspace backend run start:dev`
   - Frontend: `npm --workspace frontend run dev`

## Backend API
Initialize the database (requires Postgres and `DATABASE_URL`):
- `npm --workspace backend run db:init`

Endpoints:
- `POST /merchants` -> create merchant
  - body: `{ "name": "Coffee Shop", "address": "0x..." }`
- `GET /merchants/:id` -> fetch merchant
- `POST /invoices` -> create invoice + QR payload
  - body: `{ "merchantId": "...", "token": "0x...", "amount": "1000000", "reference": "invoice-1" }`
- `GET /invoices/:id` -> fetch invoice + QR payload

## Frontend QR + WalletConnect
1. Set `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` and `NEXT_PUBLIC_PAYMENT_CONTRACT_ADDRESS`.
2. Optional: set `NEXT_PUBLIC_RPC_URL` (Alchemy or Infura recommended).
3. Open the app. Use the form to create a QR payload. Connect wallet and:
   - Click `Approve USDC` (required for ERC20 payments).
   - Click `Pay` to call `MerchantPayments.pay(...)`.

## Deploy Contract (Amoy)
1. Fund your deployer wallet with test POL.
2. Set `ALCHEMY_API_KEY` or `INFURA_API_KEY` and `DEPLOYER_PRIVATE_KEY` in `contracts/.env`.
3. Deploy:
   - `npm --workspace contracts run deploy:amoy`

## Test With Testnet Stablecoin (USDC on Polygon Amoy)
Use Polygon Amoy (chain ID 80002) and testnet USDC.

### 1) Add Polygon Amoy to wallet
- Network name: Polygon Amoy
- RPC URL: https://rpc-amoy.polygon.technology/
- Chain ID: 80002
- Symbol: POL
- Explorer: https://amoy.polygonscan.com/

### 2) Get test POL (gas)
Use the Polygon faucet to receive POL for gas:
- https://faucet.polygon.technology/

### 3) Get test USDC
Use Circle’s faucet and select Polygon PoS Amoy:
- https://faucet.circle.com/

### 4) Import USDC token in wallet
Amoy testnet USDC contract:
- `0x41E94Eb019C0762f9Bfcf9Fb1E58725BfB0e7582`

### 5) Make a test payment
1. Copy the deployed `PAYMENT_CONTRACT_ADDRESS` into the frontend and backend `.env` files.
2. In the frontend, build a QR payload containing:
   - `merchant` (merchant address)
   - `token` (USDC address)
   - `amount` (in smallest units, 6 decimals)
   - `reference` (invoice id)
3. Payer scans QR, connects wallet, and signs `pay(...)` call.
4. Verify event emission on Polygonscan and in the subgraph.

## Subgraph (The Graph)
The hosted service is sunset; use Subgraph Studio + Graph Network instead.

1. Update `graph/subgraph.yaml` with the deployed contract address and start block.
2. Generate types and build:
   - `npm --workspace graph run codegen`
   - `npm --workspace graph run build`
3. Deploy via Subgraph Studio using an API key.

## Production Readiness Checklist
- Use a dedicated RPC project (Alchemy/Infura) with rate limits and alerts.
- Use Hardware Security Module or managed key service for deployer keys.
- Configure OpenTelemetry + Datadog for backend traces/metrics.
- Add Tenderly monitoring for contracts + simulation for upgrades.
- Database: enable SSL, point-in-time recovery, automated backups.
- Add rate limiting, request validation, and audit logging in the API.
- Add CI (lint/test/build) and environment separation (dev/staging/prod).
