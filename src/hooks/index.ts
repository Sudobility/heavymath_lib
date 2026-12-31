/**
 * React hooks for Heavymath business logic
 */

export * from './sports';
export * from './useFavorites';
export * from './useDiscussionForEntity';

/** Base contract interaction hooks (no UI feedback) */
export {
  useEVMClient,
  usePlacePrediction,
  useUpdatePrediction,
  useWithdrawPrediction,
  useClaimWinnings,
  useClaimRefund,
  useOnChainMarket,
  useOnChainPrediction,
  useCreateMarket,
  useResolveMarket,
  useResolveMarketWithOracle,
  useRequestOracleResolution,
  useCompleteOracleResolution,
  useLockMarket,
  useClaimLockRefund,
  useLockRefundAmount,
  useMarketSplit,
  useCancelMarket,
  useWithdrawDealerFees,
  useTestMode,
  useContractOwner,
  usePendingResolution,
} from './useMarketContract';

/** Contract interaction hooks with toast notification feedback */
export {
  usePlacePredictionWithToast,
  useUpdatePredictionWithToast,
  useClaimWinningsWithToast,
  useClaimRefundWithToast,
  useCreateMarketWithToast,
  useResolveMarketWithToast,
  useResolveMarketWithOracleWithToast,
  useRequestOracleResolutionWithToast,
  useCompleteOracleResolutionWithToast,
  useLockMarketWithToast,
  useClaimLockRefundWithToast,
  useCancelMarketWithToast,
  useWithdrawDealerFeesWithToast,
} from './useContractWithToast';

/** Dealer NFT hooks */
export { useMintDealerNFT, useMintDealerNFTWithToast } from './useDealerNFT';

/** Toasts */
export { useToastActions } from './useToastActions';

/** Dealer */
export { useDealerPermission } from './useDealerPermission';
export { useDealerNFTPermissions } from './useDealerNFTPermissions';
export { useDealerMarketCountsBySport } from './useDealerMarketCounts';
export type { SportMarketCount } from './useDealerMarketCounts';
export { useDealerMarketForm } from './useDealerMarketForm';
export type {
  CreateMarketParams,
  DealerMarketForm,
} from './useDealerMarketForm';

/** Markets from the indexer */
export { useGameMarkets } from './useGameMarkets';
export { useLeagueMarkets } from './useLeagueMarkets';
export { useGameIdsWithMarkets } from './useFilteredSportsData';
export {
  useGameMarketCreated,
  useGameMarketForm,
  useGameMarketsSection,
} from './useGameMarketsSection';
export type {
  GameMarketForm,
  GameMarketsSectionData,
  MarketOracleConfig,
} from './useGameMarketsSection';

/** Discussion */
export { useDiscussionSection } from './useDiscussionSection';
export type {
  DiscussionSectionData,
  DiscussionSubject,
} from './useDiscussionSection';

/** Wallet */
export { useWalletConnection } from './useWalletConnection';
export type { WalletConnection } from './useWalletConnection';

/** Writings */
export { useWritings } from './useWritings';
export type {
  UseWritingsOptions,
  WritingsArticle,
  WritingsArticleConfig,
} from './useWritings';
