# solana-minting-engine

A minimal TypeScript Solana NFT minting engine using Metaplex Umi and the Token Metadata JS SDK.

It runs from your terminal and mints a single non-fungible token (NFT) to the wallet you configure via `.env`.

---

## Features

- TypeScript-first Node.js project (strict mode)
- Uses the modern Metaplex Umi + Token Metadata stack (`createNft`)
- Reads your Solana keypair from a standard JSON file created by `solana-keygen`
- Configurable via environment variables (`.env`)
- Outputs a direct Solana Explorer URL for the mint transaction (supports devnet, testnet, mainnet-beta)

---

## Prerequisites

- Node.js 18+ installed
- Solana CLI installed and a keypair file (e.g. `solana-keygen new -o ~/.config/solana/id.json`)
- Some SOL on the configured cluster (e.g. airdrop on devnet)

---

## Getting started

### 1. Install dependencies

From the project root:

```bash
npm install
