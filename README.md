# @sudobility/heavymath_lib

The logic layer of the Heavymath prediction market platform for React web and React Native: configuration, types, helpers, the EVM contract client, the wallet-auth and indexer providers, and the hooks (contracts, markets, discussion, wallet, sports data with favorites). `@sudobility/heavymath_ui` is the presentation layer that draws what these hooks return.

## Installation

```bash
bun add @sudobility/heavymath_lib
```

This package is published to **GitHub Packages** under the `@sudobility` scope, so
consuming projects need an `.npmrc` pointing that scope at the GitHub registry
(and an auth token with `read:packages`):

```
@sudobility:registry=https://npm.pkg.github.com
```

The `@sudobility/*` peer dependencies live in the same registry.

## Usage

Every hook fetches sports data, fetches the user's favorites, then merges them so each item has a `favorited` flag and a `setFavorited()` method.

```typescript
import { useFootballLeagues, useBasketballGames, useF1Drivers } from '@sudobility/heavymath_lib';

function Leagues() {
  const { items, isLoading, setFavorited } = useFootballLeagues(indexerClient, walletAddress);

  return items.map(league => (
    <div key={league.id}>
      {league.name} {league.favorited ? '(fav)' : ''}
      <button onClick={() => setFavorited(league.id, !league.favorited)}>Toggle</button>
    </div>
  ));
}
```

## Available Hooks

### Standard Team Sports (8 sports x 3 hooks each)

Football, Basketball, NFL, Baseball, Hockey, Rugby, Handball, Volleyball:

- `use{Sport}Leagues` / `use{Sport}Teams` / `use{Sport}Games`
- Football uses `useFootballMatches` (not Games)

### MMA

- `useMmaCategories`, `useMmaFighters`, `useMmaFights`

### Formula 1

- `useF1Drivers`, `useF1Teams`, `useF1Races`, `useF1Circuits`

### Non-sport hooks

- `useFavorites` -- all of a user's favorites enriched with resolved display names/images (24h cache)
- `useDiscussionForEntity` -- discussion metadata merged with auth state (comment count, `canPost`, `isLocked`)

## Logic layer

```tsx
import {
  initHeavymathLib, setContractAddresses,          // call before rendering
  AuthProvider, IndexerProvider, SiweAuthGate,     // providers (inside WagmiProvider + QueryClientProvider)
  HeavymathLibProvider,                            // toast function + toast/error texts for the hooks
  useAuth, useIndexer,
  usePlacePredictionWithToast, useCreateMarketWithToast, // ...contract hooks, with or without toasts
  useGameMarketsSection, useDiscussionSection, useWalletConnection, // hooks that return a UI component's props
  formatUSDC, encodeOracleId, CATEGORIES, AuthStatus,   // helpers and types
} from '@sudobility/heavymath_lib';
```

- Config: `initHeavymathLib`, `getAppConfig`, `setContractAddresses`, `getContractAddress(es)`, `supportedChains`, `SPORT_CODES`, ...
- Types: `AuthStatus`, `MarketStatus`, `CATEGORIES`, dealer and market types.
- Utils: `formatUSDC`, `parseUSDC`, `formatAddress`, `formatDate`, `encodeOracleId`, `decodeOracleId`, `encodeConditionData`, `getMarketDisplayInfo`, `buildSeasonOptions`, `getNow`, ...
- Contract: `EVMPredictionClient`; hooks `usePlacePrediction`, `useCreateMarket`, `useResolveMarket`, ... and their `...WithToast` variants; `useMintDealerNFT(WithToast)`.
- Markets: `useGameMarkets`, `useLeagueMarkets`, `useGameIdsWithMarkets`, `useGameMarketsSection`, `useGameMarketForm`, `useDealerMarketForm`.
- Dealer: `useDealerPermission`, `useDealerNFTPermissions`, `useDealerMarketCountsBySport`.
- Discussion, wallet, writings: `useDiscussionSection`, `useWalletConnection`, `useWritings`.

Nothing here touches the DOM: the browser's pieces are injected (`AuthProvider storage`, `IndexerProvider networkClient`, `SiweAuthGate domain`/`origin`, `useWritings baseUrl`).

## Hook Signature

```typescript
function useXxxYyy(
  indexerClient: IndexerClient,
  walletAddress: string | undefined,
  options?: { params?; enabled? }
): {
  items: XxxYyyWithFavorite[];
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  setFavorited: (id: number, favorited: boolean) => Promise<void>;
  favoritesLoading: boolean;
  addFavoritePending: boolean;
  removeFavoritePending: boolean;
}
```

## Development

```bash
bun run build        # Compile TypeScript (tsconfig.build.json) + fix ESM imports
bun run test:unit    # Run Vitest once (247 tests across 41 files)
bun run test:watch   # Run Vitest in watch mode
bun run typecheck    # TypeScript validation (tsc --noEmit)
bun run lint         # ESLint check
bun run verify       # typecheck + lint + test:unit
```

> There is no `bun run test` script; the single-run command is `bun run test:unit`.

## Peer Dependencies

Provided by the consuming app (must be installed alongside this package):

- `@sudobility/heavymath_indexer_client` -- sports data types, proxy hooks, favorites API (the hooks wrap this)
- `@sudobility/heavymath_types`, `@sudobility/types` -- shared type definitions
- `@sudobility/heavymath_contracts`, `@sudobility/auctions_contracts` -- contract type definitions
- `@tanstack/react-query` >= 5.0.0 -- data fetching/caching layer
- `wagmi` >= 2, `viem` >= 2 -- wallet and contract access
- `react` >= 18.0.0 (works on both React web and React Native)

## Related Packages

- `@sudobility/heavymath_types` -- shared type definitions
- `@sudobility/heavymath_indexer_client` -- indexer API client
- `@sudobility/heavymath_ui` -- presentation layer (web + React Native)
- `heavymath_app` -- frontend web application

## License

BUSL-1.1
