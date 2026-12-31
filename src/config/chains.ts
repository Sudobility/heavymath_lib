import type { Chain } from 'viem';
import { arbitrum, mainnet, optimism, polygon, sepolia } from 'viem/chains';

// Supported chains for the prediction market
export const supportedChains: readonly [Chain, ...Chain[]] = [
  mainnet,
  sepolia,
  polygon,
  arbitrum,
  optimism,
];

// Default chain (Sepolia for testing)
export const defaultChain: Chain = sepolia;

// Chain IDs for quick reference
export const CHAIN_IDS = {
  MAINNET: mainnet.id,
  SEPOLIA: sepolia.id,
  POLYGON: polygon.id,
  ARBITRUM: arbitrum.id,
  OPTIMISM: optimism.id,
} as const;

// Get chain by ID
export function getChainById(chainId: number): Chain | undefined {
  return supportedChains.find(chain => chain.id === chainId);
}

// Check if chain is supported
export function isSupportedChain(chainId: number): boolean {
  return supportedChains.some(chain => chain.id === chainId);
}
