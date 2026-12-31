/**
 * What the logic layer needs from the host app: the texts of its toasts and
 * errors (English defaults; the app maps its i18n onto them) and the toast
 * function. Mount `HeavymathLibProvider` once, above everything that calls a
 * `...WithToast` hook or renders `SiweAuthGate`; every part is optional.
 */
import { createContext, type ReactNode, useContext, useMemo } from 'react';
import type { InfoType } from '@sudobility/types';

export interface HeavymathLibTexts {
  auth: {
    siweStatement: string;
  };
  errors: {
    dealerNftNotDeployed: string;
    walletNotConnected: string;
  };
  toast: {
    cancelMarketFailed: string;
    cancellingMarket: string;
    claimLockRefundFailed: string;
    claimRefundFailed: string;
    claimWinningsFailed: string;
    claimingPartialRefund: string;
    claimingRefund: string;
    claimingWinnings: string;
    completeOracleResolutionFailed: string;
    confirmInWallet: string;
    createMarketFailed: string;
    creatingMarket: string;
    dealerNftMinted: string;
    dealerNftMintedDesc: string;
    feesWithdrawn: string;
    feesWithdrawnDesc: string;
    lockMarketFailed: string;
    lockRefundClaimedDesc: string;
    lockingMarket: string;
    marketCancelled: string;
    marketCancelledDesc: string;
    marketCreated: string;
    marketCreatedDesc: string;
    marketLocked: string;
    marketLockedDesc: string;
    marketResolved: string;
    marketResolvedDesc: string;
    marketResolvedOracleDesc: string;
    mintDealerNftFailed: string;
    mintingDealerNft: string;
    placePredictionFailed: string;
    placingPrediction: string;
    predictionPlaced: string;
    predictionPlacedDesc: string;
    predictionUpdated: string;
    predictionUpdatedDesc: string;
    refundClaimed: string;
    refundClaimedDesc: string;
    requestOracleResolutionFailed: string;
    requestingOracleResolution: string;
    resolutionRequested: string;
    resolutionRequestedDesc: string;
    resolveMarketFailed: string;
    resolvingMarket: string;
    resolvingWithOracle: string;
    txConfirmed: string;
    txErrorDefault: string;
    txFailed: string;
    txPending: string;
    txSuccessDefault: string;
    updatePredictionFailed: string;
    updatingPrediction: string;
    withdrawFeesFailed: string;
    withdrawingFees: string;
    winningsClaimed: string;
    winningsClaimedDesc: string;
    completingOracleResolution: string;
  };
}

export const DEFAULT_HEAVYMATH_LIB_TEXTS: HeavymathLibTexts = {
  auth: {
    siweStatement: 'Sign in to HeavyMath to participate in discussions.',
  },
  errors: {
    dealerNftNotDeployed: 'DealerNFT contract not deployed on this chain',
    walletNotConnected: 'Wallet not connected',
  },
  toast: {
    cancelMarketFailed: 'Failed to cancel market',
    cancellingMarket: 'Cancelling market...',
    claimLockRefundFailed: 'Failed to claim lock refund',
    claimRefundFailed: 'Failed to claim refund',
    claimWinningsFailed: 'Failed to claim winnings',
    claimingPartialRefund: 'Claiming partial refund...',
    claimingRefund: 'Claiming your refund...',
    claimingWinnings: 'Claiming your winnings...',
    completeOracleResolutionFailed: 'Failed to complete oracle resolution',
    confirmInWallet: 'Please confirm in your wallet...',
    createMarketFailed: 'Failed to create market',
    creatingMarket: 'Creating market...',
    dealerNftMinted: 'Dealer NFT Minted',
    dealerNftMintedDesc:
      'You are now a dealer! Start creating prediction markets.',
    feesWithdrawn: 'Fees Withdrawn',
    feesWithdrawnDesc: 'Your dealer fees have been transferred to your wallet',
    lockMarketFailed: 'Failed to lock market',
    lockRefundClaimedDesc:
      'Your partial lock refund has been transferred to your wallet',
    lockingMarket: 'Locking market...',
    marketCancelled: 'Market Cancelled',
    marketCancelledDesc: 'The market has been cancelled.',
    marketCreated: 'Market Created',
    marketCreatedDesc: 'Your prediction market has been created successfully',
    marketLocked: 'Market Locked',
    marketLockedDesc:
      'The market has been locked. Overweight side bettors can claim partial refunds.',
    marketResolved: 'Market Resolved',
    marketResolvedDesc: 'The market has been resolved successfully',
    marketResolvedOracleDesc: 'The market has been resolved using oracle data',
    mintDealerNftFailed: 'Failed to mint Dealer NFT',
    mintingDealerNft: 'Minting your Dealer NFT...',
    placePredictionFailed: 'Failed to place prediction',
    placingPrediction: 'Placing your prediction...',
    predictionPlaced: 'Prediction Placed',
    predictionPlacedDesc: 'Your prediction has been submitted successfully',
    predictionUpdated: 'Prediction Updated',
    predictionUpdatedDesc: 'Your prediction has been updated successfully',
    refundClaimed: 'Refund Claimed',
    refundClaimedDesc: 'Your refund has been transferred to your wallet',
    requestOracleResolutionFailed: 'Failed to request oracle resolution',
    requestingOracleResolution: 'Requesting oracle resolution...',
    resolutionRequested: 'Resolution Requested',
    resolutionRequestedDesc:
      'Chainlink oracle request sent. Waiting for callback...',
    resolveMarketFailed: 'Failed to resolve market',
    resolvingMarket: 'Resolving market...',
    resolvingWithOracle: 'Resolving market with oracle...',
    txConfirmed: 'Transaction Confirmed',
    txErrorDefault: 'Something went wrong',
    txFailed: 'Transaction Failed',
    txPending: 'Transaction Pending',
    txSuccessDefault: 'Your transaction was successful',
    updatePredictionFailed: 'Failed to update prediction',
    updatingPrediction: 'Updating your prediction...',
    withdrawFeesFailed: 'Failed to withdraw fees',
    withdrawingFees: 'Withdrawing dealer fees...',
    winningsClaimed: 'Winnings Claimed',
    winningsClaimedDesc: 'Your winnings have been transferred to your wallet',
    completingOracleResolution: 'Completing oracle resolution...',
  },
};

/** Overrides for some texts of some groups; other groups are ignored. */
export type HeavymathLibTextsOverride = {
  [G in keyof HeavymathLibTexts]?: Partial<HeavymathLibTexts[G]>;
};

export function mergeLibTexts(
  overrides: HeavymathLibTextsOverride | undefined
): HeavymathLibTexts {
  if (!overrides) return DEFAULT_HEAVYMATH_LIB_TEXTS;
  return {
    auth: { ...DEFAULT_HEAVYMATH_LIB_TEXTS.auth, ...overrides.auth },
    errors: { ...DEFAULT_HEAVYMATH_LIB_TEXTS.errors, ...overrides.errors },
    toast: { ...DEFAULT_HEAVYMATH_LIB_TEXTS.toast, ...overrides.toast },
  };
}

/** Same shape as `getInfoService().show` from `@sudobility/di`. */
export type NotifyFn = (
  title: string,
  message: string,
  type: InfoType,
  durationMs?: number
) => void;

export interface HeavymathLibHost {
  /** Overrides for any of the English texts, usually from the app's i18n. */
  texts?: HeavymathLibTextsOverride;
  /** Shows a toast. Default: nothing. */
  notify?: NotifyFn;
}

interface HostValue {
  texts: HeavymathLibTexts;
  notify: NotifyFn;
}

const noop: NotifyFn = () => {};

const HostContext = createContext<HostValue>({
  texts: DEFAULT_HEAVYMATH_LIB_TEXTS,
  notify: noop,
});

export function HeavymathLibProvider({
  children,
  texts,
  notify,
}: HeavymathLibHost & { children: ReactNode }) {
  const value = useMemo<HostValue>(
    () => ({ texts: mergeLibTexts(texts), notify: notify ?? noop }),
    [texts, notify]
  );
  return <HostContext.Provider value={value}>{children}</HostContext.Provider>;
}

/** The logic layer's texts, defaults merged with the host's overrides. */
export function useLibTexts(): HeavymathLibTexts {
  return useContext(HostContext).texts;
}

/** The host's toast function (a no-op without one). */
export function useNotify(): NotifyFn {
  return useContext(HostContext).notify;
}
