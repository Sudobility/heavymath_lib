/**
 * What a create-market form needs from the dealer's wallet: the Dealer NFTs,
 * the one picked, whether it may create markets for the sport, and the
 * transaction itself (with toasts). The form's fields stay in the UI.
 */

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/WalletAuthContext';
import type { SportCode } from '../config/sportCodes';
import { useCreateMarketWithToast } from './useContractWithToast';
import { useDealerPermission } from './useDealerPermission';

/** The arguments of the contract's `createMarket`. */
export interface CreateMarketParams {
  tokenId: bigint;
  category: bigint;
  subCategory: bigint;
  deadline: bigint;
  description: string;
  oracleId?: `0x${string}`;
  conditionData?: `0x${string}`;
}

export interface DealerMarketForm {
  /** The wallet holds a Dealer NFT. Forms render nothing without one. */
  isDealer: boolean;
  dealerTokenIds: bigint[];
  /** The Dealer NFT the market is created with (the first one at start). */
  selectedTokenId: bigint | undefined;
  onSelectTokenId: (tokenId: bigint) => void;
  /** The selected NFT may create markets for the sport. */
  hasPermission: boolean;
  isPermissionLoading: boolean;
  /** Sends the transaction; rejects when it fails (after an error toast). */
  createMarket: (params: CreateMarketParams) => Promise<unknown>;
  isCreating: boolean;
}

export function useDealerMarketForm(sportCode: SportCode): DealerMarketForm {
  const { isDealer, dealerTokenIds } = useAuth();
  const mutation = useCreateMarketWithToast();

  const [selectedTokenId, setSelectedTokenId] = useState<bigint | undefined>(
    dealerTokenIds?.[0]
  );
  // Sync when dealerTokenIds loads asynchronously after mount
  useEffect(() => {
    if (
      selectedTokenId === undefined &&
      dealerTokenIds &&
      dealerTokenIds.length > 0
    ) {
      setSelectedTokenId(dealerTokenIds[0]);
    }
  }, [dealerTokenIds, selectedTokenId]);

  const { hasPermission, isLoading: isPermissionLoading } = useDealerPermission(
    sportCode,
    selectedTokenId
  );

  const { mutateAsync } = mutation;
  const createMarket = useCallback(
    (params: CreateMarketParams) => mutateAsync(params),
    [mutateAsync]
  );

  return {
    isDealer,
    dealerTokenIds,
    selectedTokenId,
    onSelectTokenId: setSelectedTokenId,
    hasPermission,
    isPermissionLoading,
    createMarket,
    isCreating: mutation.isPending,
  };
}
