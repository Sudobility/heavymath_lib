/**
 * @sudobility/heavymath_lib - Business logic library for Heavymath prediction market platform
 *
 * The logic layer of Heavymath for React web and React Native: configuration,
 * types, formatting and encoding helpers, the EVM contract client, the wallet
 * auth and indexer providers, and the hooks (contracts, markets, discussion,
 * wallet). `@sudobility/heavymath_ui` draws what these return.
 *
 * It also provides platform-agnostic React hooks that combine sports data
 * from `@sudobility/heavymath_indexer_client` with user favorites management from
 * `@sudobility/heavymath_indexer_client`. Each hook fetches sports data, fetches
 * the user's favorites, and merges them so every item has a `favorited` flag
 * and a `setFavorited()` method.
 *
 * Works with both React web and React Native applications.
 *
 * @packageDocumentation
 */

// ============================================================================
// EXPORTS
// ============================================================================

// Host services of the logic layer (toast texts, notify)
export * from './host';

// Config
export { initHeavymathLib, getAppConfig } from './config/app';
export type { HeavymathAppConfig } from './config/app';
export {
  supportedChains,
  defaultChain,
  CHAIN_IDS,
  getChainById,
  isSupportedChain,
} from './config/chains';
export {
  setContractAddresses,
  getContractAddresses,
  getContractAddress,
} from './config/contracts';
export type { ContractAddresses } from './config/contracts';
export {
  SPORT_CODES,
  getSportSlug,
  getSportCode,
  isSportCode,
  getSportEventUrl,
} from './config/sportCodes';
export type { SportCode, SportSlug } from './config/sportCodes';

// Types
export { AuthStatus } from './types/auth';
export type {
  WalletState,
  UserData,
  AuthMethod,
  PrivyAuthInfo,
} from './types/auth';
export { MarketStatus, statusStringToNumber, CATEGORIES } from './types/market';
export type {
  MarketStatusString,
  MarketSortOption,
  CreateMarketData,
  PlacePredictionData,
  UpdatePredictionData,
  Category,
} from './types/market';
export type {
  IndexerMarket,
  IndexerPrediction,
  IndexerMarketFilters,
} from './types/market';
export { PERMISSION_WILDCARD, hasPermission } from './types/dealer';
export type {
  DealerNFT,
  DealerPermission,
  DealerDashboard,
} from './types/dealer';

// Utilities
export {
  formatUSDC,
  parseUSDC,
  formatAddress,
  formatPercentage,
  formatTimeRemaining,
  formatDate,
  formatDealerFee,
} from './utils/format';
export {
  encodeOracleId,
  decodeOracleId,
  isValidSportsOracleId,
} from './utils/oracleId';
export { getOnChainMarketId } from './utils/marketId';
export {
  buildSeasonOptions,
  hasSeasonValue,
  formatSeasonLabel,
  normalizeSeasonSortValue,
  getNumericSeasonValue,
} from './utils/sportsSeason';
export type { SeasonOption } from './utils/sportsSeason';
export { getNow, toChainDate } from './utils/datetime';
export {
  ConditionType,
  ScoreType,
  TeamSide,
  ComparisonOperator,
  encodeConditionData,
  decodeConditionData,
  formatConditionDescription,
} from './utils/conditionData';
export type {
  ConditionData,
  ConditionTypeValue,
  ScoreTypeValue,
  TeamSideValue,
  ComparisonOperatorValue,
  WinLossCondition,
  MatchScoreCondition,
  TournamentCondition,
} from './utils/conditionData';
export { getMarketDisplayInfo } from './utils/marketDisplay';
export type { MarketDisplayInfo } from './utils/marketDisplay';

// Contract client
export { EVMPredictionClient } from './contract/evmClient';

// Context
export {
  AuthProvider,
  useAuth,
  useWalletAuth,
} from './context/WalletAuthContext';
export type {
  AuthProviderProps,
  AuthStorage,
} from './context/WalletAuthContext';
export { IndexerProvider, useIndexer } from './context/IndexerContext';
export type { IndexerProviderProps } from './context/IndexerContext';

// Auth
export { SiweAuthGate } from './auth/SiweAuthGate';
export type { SiweAuthGateProps } from './auth/SiweAuthGate';

// React hooks: sports with favorites, contracts, markets, discussion, wallet
export * from './hooks';

// Market utilities
export * from './market';
