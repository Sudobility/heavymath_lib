/**
 * Contract hooks with toast notification feedback
 * Wraps the base contract hooks with user-friendly toast notifications
 */

import { useCallback } from 'react';
import { useToastActions } from './useToastActions';
import { useLibTexts } from '../host';
import {
  useCancelMarket,
  useClaimLockRefund,
  useClaimRefund,
  useClaimWinnings,
  useCompleteOracleResolution,
  useCreateMarket,
  useLockMarket,
  usePlacePrediction,
  useRequestOracleResolution,
  useResolveMarket,
  useResolveMarketWithOracle,
  useUpdatePrediction,
  useWithdrawDealerFees,
} from './useMarketContract';

/**
 * Place prediction with toast feedback
 */
export function usePlacePredictionWithToast() {
  const mutation = usePlacePrediction();
  const toast = useToastActions();
  const texts = useLibTexts();

  const mutateAsync = useCallback(
    async (params: Parameters<typeof mutation.mutateAsync>[0]) => {
      toast.txPending(texts.toast.placingPrediction);

      try {
        const result = await mutation.mutateAsync(params);
        toast.success(
          texts.toast.predictionPlaced,
          texts.toast.predictionPlacedDesc
        );
        return result;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : texts.toast.placePredictionFailed;
        toast.txError(message);
        throw error;
      }
    },
    [mutation, toast, texts]
  );

  return {
    ...mutation,
    mutateAsync,
    mutate: (params: Parameters<typeof mutation.mutate>[0]) => {
      mutateAsync(params).catch(() => {});
    },
  };
}

/**
 * Update prediction with toast feedback
 */
export function useUpdatePredictionWithToast() {
  const mutation = useUpdatePrediction();
  const toast = useToastActions();
  const texts = useLibTexts();

  const mutateAsync = useCallback(
    async (params: Parameters<typeof mutation.mutateAsync>[0]) => {
      toast.txPending(texts.toast.updatingPrediction);

      try {
        const result = await mutation.mutateAsync(params);
        toast.success(
          texts.toast.predictionUpdated,
          texts.toast.predictionUpdatedDesc
        );
        return result;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : texts.toast.updatePredictionFailed;
        toast.txError(message);
        throw error;
      }
    },
    [mutation, toast, texts]
  );

  return {
    ...mutation,
    mutateAsync,
    mutate: (params: Parameters<typeof mutation.mutate>[0]) => {
      mutateAsync(params).catch(() => {});
    },
  };
}

/**
 * Claim winnings with toast feedback
 */
export function useClaimWinningsWithToast() {
  const mutation = useClaimWinnings();
  const toast = useToastActions();
  const texts = useLibTexts();

  const mutateAsync = useCallback(
    async (params: Parameters<typeof mutation.mutateAsync>[0]) => {
      toast.txPending(texts.toast.claimingWinnings);

      try {
        const result = await mutation.mutateAsync(params);
        toast.success(
          texts.toast.winningsClaimed,
          texts.toast.winningsClaimedDesc
        );
        return result;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : texts.toast.claimWinningsFailed;
        toast.txError(message);
        throw error;
      }
    },
    [mutation, toast, texts]
  );

  return {
    ...mutation,
    mutateAsync,
    mutate: (params: Parameters<typeof mutation.mutate>[0]) => {
      mutateAsync(params).catch(() => {});
    },
  };
}

/**
 * Claim refund with toast feedback
 */
export function useClaimRefundWithToast() {
  const mutation = useClaimRefund();
  const toast = useToastActions();
  const texts = useLibTexts();

  const mutateAsync = useCallback(
    async (params: Parameters<typeof mutation.mutateAsync>[0]) => {
      toast.txPending(texts.toast.claimingRefund);

      try {
        const result = await mutation.mutateAsync(params);
        toast.success(texts.toast.refundClaimed, texts.toast.refundClaimedDesc);
        return result;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : texts.toast.claimRefundFailed;
        toast.txError(message);
        throw error;
      }
    },
    [mutation, toast, texts]
  );

  return {
    ...mutation,
    mutateAsync,
    mutate: (params: Parameters<typeof mutation.mutate>[0]) => {
      mutateAsync(params).catch(() => {});
    },
  };
}

/**
 * Create market with toast feedback
 */
export function useCreateMarketWithToast() {
  const mutation = useCreateMarket();
  const toast = useToastActions();
  const texts = useLibTexts();

  const mutateAsync = useCallback(
    async (params: Parameters<typeof mutation.mutateAsync>[0]) => {
      toast.txPending(texts.toast.creatingMarket);

      try {
        const result = await mutation.mutateAsync(params);
        toast.success(texts.toast.marketCreated, texts.toast.marketCreatedDesc);
        return result;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : texts.toast.createMarketFailed;
        toast.txError(message);
        throw error;
      }
    },
    [mutation, toast, texts]
  );

  return {
    ...mutation,
    mutateAsync,
    mutate: (params: Parameters<typeof mutation.mutate>[0]) => {
      mutateAsync(params).catch(() => {});
    },
  };
}

/**
 * Resolve market with toast feedback
 */
export function useResolveMarketWithToast() {
  const mutation = useResolveMarket();
  const toast = useToastActions();
  const texts = useLibTexts();

  const mutateAsync = useCallback(
    async (params: Parameters<typeof mutation.mutateAsync>[0]) => {
      toast.txPending(texts.toast.resolvingMarket);

      try {
        const result = await mutation.mutateAsync(params);
        toast.success(
          texts.toast.marketResolved,
          texts.toast.marketResolvedDesc
        );
        return result;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : texts.toast.resolveMarketFailed;
        toast.txError(message);
        throw error;
      }
    },
    [mutation, toast, texts]
  );

  return {
    ...mutation,
    mutateAsync,
    mutate: (params: Parameters<typeof mutation.mutate>[0]) => {
      mutateAsync(params).catch(() => {});
    },
  };
}

/**
 * Resolve market with oracle with toast feedback
 */
export function useResolveMarketWithOracleWithToast() {
  const mutation = useResolveMarketWithOracle();
  const toast = useToastActions();
  const texts = useLibTexts();

  const mutateAsync = useCallback(
    async (params: Parameters<typeof mutation.mutateAsync>[0]) => {
      toast.txPending(texts.toast.resolvingWithOracle);

      try {
        const result = await mutation.mutateAsync(params);
        toast.success(
          texts.toast.marketResolved,
          texts.toast.marketResolvedOracleDesc
        );
        return result;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : texts.toast.resolveMarketFailed;
        toast.txError(message);
        throw error;
      }
    },
    [mutation, toast, texts]
  );

  return {
    ...mutation,
    mutateAsync,
    mutate: (params: Parameters<typeof mutation.mutate>[0]) => {
      mutateAsync(params).catch(() => {});
    },
  };
}

/**
 * Request oracle resolution with toast feedback (step 1 of 2)
 */
export function useRequestOracleResolutionWithToast() {
  const mutation = useRequestOracleResolution();
  const toast = useToastActions();
  const texts = useLibTexts();

  const mutateAsync = useCallback(
    async (params: Parameters<typeof mutation.mutateAsync>[0]) => {
      toast.txPending(texts.toast.requestingOracleResolution);

      try {
        const result = await mutation.mutateAsync(params);
        toast.success(
          texts.toast.resolutionRequested,
          texts.toast.resolutionRequestedDesc
        );
        return result;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : texts.toast.requestOracleResolutionFailed;
        toast.txError(message);
        throw error;
      }
    },
    [mutation, toast, texts]
  );

  return {
    ...mutation,
    mutateAsync,
    mutate: (params: Parameters<typeof mutation.mutate>[0]) => {
      mutateAsync(params).catch(() => {});
    },
  };
}

/**
 * Complete oracle resolution with toast feedback (step 2 of 2)
 */
export function useCompleteOracleResolutionWithToast() {
  const mutation = useCompleteOracleResolution();
  const toast = useToastActions();
  const texts = useLibTexts();

  const mutateAsync = useCallback(
    async (params: Parameters<typeof mutation.mutateAsync>[0]) => {
      toast.txPending(texts.toast.completingOracleResolution);

      try {
        const result = await mutation.mutateAsync(params);
        toast.success(
          texts.toast.marketResolved,
          texts.toast.marketResolvedOracleDesc
        );
        return result;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : texts.toast.completeOracleResolutionFailed;
        toast.txError(message);
        throw error;
      }
    },
    [mutation, toast, texts]
  );

  return {
    ...mutation,
    mutateAsync,
    mutate: (params: Parameters<typeof mutation.mutate>[0]) => {
      mutateAsync(params).catch(() => {});
    },
  };
}

/**
 * Lock market with toast feedback
 */
export function useLockMarketWithToast() {
  const mutation = useLockMarket();
  const toast = useToastActions();
  const texts = useLibTexts();

  const mutateAsync = useCallback(
    async (params: Parameters<typeof mutation.mutateAsync>[0]) => {
      toast.txPending(texts.toast.lockingMarket);

      try {
        const result = await mutation.mutateAsync(params);
        toast.success(texts.toast.marketLocked, texts.toast.marketLockedDesc);
        return result;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : texts.toast.lockMarketFailed;
        toast.txError(message);
        throw error;
      }
    },
    [mutation, toast, texts]
  );

  return {
    ...mutation,
    mutateAsync,
    mutate: (params: Parameters<typeof mutation.mutate>[0]) => {
      mutateAsync(params).catch(() => {});
    },
  };
}

/**
 * Claim lock refund with toast feedback
 */
export function useClaimLockRefundWithToast() {
  const mutation = useClaimLockRefund();
  const toast = useToastActions();
  const texts = useLibTexts();

  const mutateAsync = useCallback(
    async (params: Parameters<typeof mutation.mutateAsync>[0]) => {
      toast.txPending(texts.toast.claimingPartialRefund);

      try {
        const result = await mutation.mutateAsync(params);
        toast.success(
          texts.toast.refundClaimed,
          texts.toast.lockRefundClaimedDesc
        );
        return result;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : texts.toast.claimLockRefundFailed;
        toast.txError(message);
        throw error;
      }
    },
    [mutation, toast, texts]
  );

  return {
    ...mutation,
    mutateAsync,
    mutate: (params: Parameters<typeof mutation.mutate>[0]) => {
      mutateAsync(params).catch(() => {});
    },
  };
}

/**
 * Cancel market with toast feedback
 */
export function useCancelMarketWithToast() {
  const mutation = useCancelMarket();
  const toast = useToastActions();
  const texts = useLibTexts();

  const mutateAsync = useCallback(
    async (params: Parameters<typeof mutation.mutateAsync>[0]) => {
      toast.txPending(texts.toast.cancellingMarket);

      try {
        const result = await mutation.mutateAsync(params);
        toast.success(
          texts.toast.marketCancelled,
          texts.toast.marketCancelledDesc
        );
        return result;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : texts.toast.cancelMarketFailed;
        toast.txError(message);
        throw error;
      }
    },
    [mutation, toast, texts]
  );

  return {
    ...mutation,
    mutateAsync,
    mutate: (params: Parameters<typeof mutation.mutate>[0]) => {
      mutateAsync(params).catch(() => {});
    },
  };
}

/**
 * Withdraw dealer fees with toast feedback
 */
export function useWithdrawDealerFeesWithToast() {
  const mutation = useWithdrawDealerFees();
  const toast = useToastActions();
  const texts = useLibTexts();

  const mutateAsync = useCallback(
    async (params: Parameters<typeof mutation.mutateAsync>[0]) => {
      toast.txPending(texts.toast.withdrawingFees);

      try {
        const result = await mutation.mutateAsync(params);
        toast.success(texts.toast.feesWithdrawn, texts.toast.feesWithdrawnDesc);
        return result;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : texts.toast.withdrawFeesFailed;
        toast.txError(message);
        throw error;
      }
    },
    [mutation, toast, texts]
  );

  return {
    ...mutation,
    mutateAsync,
    mutate: (params: Parameters<typeof mutation.mutate>[0]) => {
      mutateAsync(params).catch(() => {});
    },
  };
}
