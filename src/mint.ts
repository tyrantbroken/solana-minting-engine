import fs from 'fs/promises';
import bs58 from 'bs58';
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import {
  createSignerFromKeypair,
  signerIdentity,
  generateSigner,
  percentAmount
} from '@metaplex-foundation/umi';
import { createNft, mplTokenMetadata } from '@metaplex-foundation/mpl-token-metadata';
import { loadMintConfig, MintConfig } from './config';

function getExplorerUrl(signature: string, cluster: string): string {
  const baseUrl = 'https://explorer.solana.com/tx';
  const normalizedCluster = cluster.trim();

  if (normalizedCluster === 'mainnet-beta' || normalizedCluster === 'mainnet') {
    return `${baseUrl}/${signature}`;
  }

  return `${baseUrl}/${signature}?cluster=${normalizedCluster}`;
}

async function loadKeypairBytes(keypairPath: string): Promise<Uint8Array> {
  const fileContents = await fs.readFile(keypairPath, { encoding: 'utf8' });
  const secretKeyArray = JSON.parse(fileContents) as number[];

  if (!Array.isArray(secretKeyArray) || secretKeyArray.length === 0) {
    throw new Error(`Keypair file ${keypairPath} does not contain a valid secret key array.`);
  }

  return Uint8Array.from(secretKeyArray);
}

export async function mintNft(configOverrides: Partial<MintConfig> = {}): Promise<void> {
  const baseConfig = loadMintConfig();
  const config: MintConfig = { ...baseConfig, ...configOverrides };

  console.log('--- Solana Minting Engine ---');
  console.log('RPC endpoint:', config.rpcEndpoint);
  console.log('Cluster:', config.cluster);
  console.log('Keypair path:', config.keypairPath);
  console.log('NFT name:', config.nftName);
  console.log('NFT symbol:', config.nftSymbol);
  console.log('Metadata URI:', config.nftUri);
  console.log('Seller fee (%):', config.sellerFeePercent);
  console.log('-----------------------------\n');

  const umi = createUmi(config.rpcEndpoint).use(mplTokenMetadata());

  const secretKey = await loadKeypairBytes(config.keypairPath);
  const keypair = umi.eddsa.createKeypairFromSecretKey(secretKey);
  const signer = createSignerFromKeypair(umi, keypair);

  umi.use(signerIdentity(signer));

  const mint = generateSigner(umi);

  console.log('Payer / authority:', signer.publicKey.toString());
  console.log('New mint address:', mint.publicKey.toString());
  console.log('Minting NFT on Solana...\n');

  const tx = await createNft(umi, {
    mint,
    name: config.nftName,
    symbol: config.nftSymbol,
    uri: config.nftUri,
    // 5 -> 5% when used with 2 decimal places (i.e. 500 basis points).
    sellerFeeBasisPoints: percentAmount(config.sellerFeePercent, 2)
  }).sendAndConfirm(umi);

  const signature = bs58.encode(tx.signature);
  const explorerUrl = getExplorerUrl(signature, config.cluster);

  console.log('✅ NFT minted successfully!');
  console.log('   Mint address:', mint.publicKey.toString());
  console.log('   Tx signature:', signature);
  console.log('   Explorer URL:', explorerUrl);
}

if (require.main === module) {
  // Run as a CLI script.
  mintNft().catch((error) => {
    console.error('❌ Minting failed:', error);
    process.exitCode = 1;
  });
}
