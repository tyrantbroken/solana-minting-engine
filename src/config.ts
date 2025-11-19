import 'dotenv/config';
import path from 'path';

export interface MintConfig {
  rpcEndpoint: string;
  cluster: string;
  keypairPath: string;
  nftName: string;
  nftSymbol: string;
  nftUri: string;
  sellerFeePercent: number;
}

function getEnvVar(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

export function loadMintConfig(): MintConfig {
  const rpcEndpoint = (process.env.RPC_ENDPOINT ?? 'https://api.devnet.solana.com').trim();
  const cluster = (process.env.SOLANA_CLUSTER ?? 'devnet').trim();

  const rawKeypairPath = getEnvVar('KEYPAIR_PATH');
  const keypairPath = path.isAbsolute(rawKeypairPath)
    ? rawKeypairPath
    : path.resolve(process.cwd(), rawKeypairPath);

  const nftName = getEnvVar('NFT_NAME');
  const nftSymbol = process.env.NFT_SYMBOL?.trim() ?? '';
  const nftUri = getEnvVar('NFT_URI');

  const royaltyPercentRaw = process.env.NFT_SELLER_FEE_PERCENT ?? '5';
  const royaltyPercent = Number(royaltyPercentRaw);

  if (!Number.isFinite(royaltyPercent) || royaltyPercent < 0 || royaltyPercent > 100) {
    throw new Error(
      `NFT_SELLER_FEE_PERCENT must be a number between 0 and 100, received: "${royaltyPercentRaw}".`
    );
  }

  return {
    rpcEndpoint,
    cluster,
    keypairPath,
    nftName,
    nftSymbol,
    nftUri,
    sellerFeePercent: royaltyPercent
  };
}
