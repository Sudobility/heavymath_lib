import { useMemo } from 'react';
import { useChainId, useReadContracts } from 'wagmi';
import { getContractAddress } from '../config/contracts';

const HAS_PERMISSIONS_ABI = [
  {
    name: 'hasPermissions',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'tokenId', type: 'uint256' }],
    outputs: [{ name: '', type: 'bool' }],
  },
] as const;

/**
 * Whether each Dealer NFT has any permission, in the order of `tokenIds`.
 * `undefined` until the chain has answered.
 */
export function useDealerNFTPermissions(
  tokenIds: bigint[]
): boolean[] | undefined {
  const chainId = useChainId();
  const dealerNFTAddress = getContractAddress(chainId, 'dealerNFT');

  const permissionContracts = useMemo(() => {
    if (!dealerNFTAddress || tokenIds.length === 0) return [];
    return tokenIds.map(tokenId => ({
      address: dealerNFTAddress,
      abi: HAS_PERMISSIONS_ABI,
      functionName: 'hasPermissions' as const,
      args: [tokenId] as const,
    }));
  }, [dealerNFTAddress, tokenIds]);

  const { data: permissionResults } = useReadContracts({
    contracts: permissionContracts,
    query: {
      enabled: permissionContracts.length > 0,
    },
  });

  return useMemo(
    () =>
      permissionResults
        ? tokenIds.map(
            (_, index) =>
              permissionResults[index]?.status === 'success' &&
              permissionResults[index].result === true
          )
        : undefined,
    [permissionResults, tokenIds]
  );
}
