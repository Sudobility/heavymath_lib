# CLAUDE.md - @sudobility/heavymath_lib

> **Git policy — never auto-commit or auto-push.** Leave work in the working tree.
> Run `git commit` / `git push` / `gh pr create` **only when the user asks in that turn**.
> Finishing a task is not permission to commit it. Do not use feature branches; stay on the current branch.

## What it is

Heavymath's platform-agnostic **logic layer** (React web and React Native): configuration,
types, formatting/encoding helpers, the EVM contract client, the wallet-auth and indexer
providers, the SIWE gate and every hook (contracts via wagmi + viem, indexer via react-query,
sports data with favorites). `@sudobility/heavymath_ui` holds presentation only and draws what
these hooks return; an app composes the two. Moved here from `heavymath_ui` in 0.0.108.

Two halves:

1. **Sports hooks** (the original library): every hook fetches sports data via a proxy hook
   from `@sudobility/heavymath_indexer_client`, fetches the user's favorites via that client's
   `useFavorites`, and merges them so each item gets a `favorited: boolean` flag and a
   `setFavorited(id, bool)` method.
2. **Market, wallet and discussion logic** (from `heavymath_ui`): see "Logic layer" below.

**Platform-neutral, always.** No DOM, `window`, `localStorage`, `document`, `navigator` or
`react-dom` anywhere in `src` (a React Native app uses this package). Whatever only a browser
has is injected: `AuthProvider storage`, `IndexerProvider networkClient`,
`SiweAuthGate domain`/`origin`, `useWritings baseUrl`. No UI either: no `@sudobility/ui`,
no components beyond providers and the render-nothing `SiweAuthGate`.

Package `@sudobility/heavymath_lib` (BUSL-1.1, author John Huang). ESM-only (`"type": "module"`),
published to **GitHub Packages** (`@sudobility` scope → `https://npm.pkg.github.com`, see `.npmrc`).

## Stack

- TypeScript 6.0 (strict, all strict flags; target ES2020, module ESNext, `moduleResolution: bundler`, `jsx: react`)
- Vitest 4 (happy-dom env), `@testing-library/react`
- ESLint 10 (flat config) + Prettier 3
- Bun as package manager / script runner; peer deps: `@tanstack/react-query` >=5, `react` >=18,
  `wagmi` >=2, `viem` >=2 (plus the `@sudobility/*` peers); `jsx: react-jsx`

## Commands (verified against package.json)

```bash
bun run build          # tsc -p tsconfig.build.json, then node scripts/fix-esm-imports.mjs
bun run build:watch    # tsc --watch
bun run clean          # rm -rf dist
bun run test:unit      # vitest run (single pass) — THERE IS NO `bun run test`
bun run test:watch     # vitest (watch)
bun run typecheck      # tsc --noEmit
bun run lint           # eslint src
bun run lint:fix       # eslint --fix
bun run format         # prettier --write
bun run verify         # typecheck + lint + test:unit  (run before committing)
```

No `test`, `test:coverage`, or `test:run` script. For coverage run `bunx vitest run --coverage`
(v8 provider, 70% threshold for branches/functions/lines/statements, config in `vitest.config.ts`).
Scripts call `vitest`/`tsc` from `node_modules/.bin`, so `bun install` must have run first.

## Layout

```
src/
  index.ts                     # host, config, types, utils, contract client, context, auth, ./hooks, ./market
  host.tsx                     # HeavymathLibProvider (toast/error/SIWE texts + notify), useLibTexts, useNotify
  config/                      # app.ts (initHeavymathLib/getAppConfig), chains.ts, contracts.ts, sportCodes.ts
  types/                       # auth.ts (AuthStatus), market.ts (MarketStatus, CATEGORIES), dealer.ts
  utils/                       # format, oracleId, marketId, conditionData, marketDisplay, datetime, sportsSeason
  contract/evmClient.ts        # EVMPredictionClient (viem)
  context/                     # WalletAuthContext.tsx (AuthProvider, useAuth), IndexerContext.tsx
  auth/SiweAuthGate.tsx        # signs in with SIWE when a wallet connects; renders its children
  hooks/
    index.ts                   # re-exports everything below
    useFavorites.ts            # enriches raw favorites with resolved names/images (24h staleTime+gcTime)
    useDiscussionForEntity.ts  # discussion metadata + auth state composition
    useMarketContract.ts       # base contract hooks (wagmi + EVMPredictionClient)
    useContractWithToast.ts    # the same with toasts (useToastActions -> host notify)
    useToastActions.ts         # titled toasts; shortens viem errors
    useDealerNFT.ts            # useMintDealerNFT(+WithToast)
    useDealerPermission.ts     # validatePermission for a sport and NFT
    useDealerNFTPermissions.ts # hasPermissions per NFT          -> DealerNFTList
    useDealerMarketCounts.ts   # a dealer's markets per sport    -> UpcomingGamesWidget
    useDealerMarketForm.ts     # NFTs, selection, permission, createMarket -> the create forms
    useGameMarkets.ts / useLeagueMarkets.ts / useFilteredSportsData.ts
    useGameMarketsSection.ts   # useGameMarketCreated (indexer polling + oracle config),
                               #   useGameMarketForm, useGameMarketsSection -> GameMarketsSection
    useDiscussionSection.ts    # comments, paging, post, delete  -> DiscussionSection
    useWalletConnection.ts     # connectors, connect/sign/disconnect -> WalletConnectionModal
    useWritings.ts             # loads the Markdown articles     -> WritingsSection
    sports/
      index.ts                 # re-exports all 10 sport dirs
      football|basketball|nfl|baseball|hockey|rugby|handball|volleyball/
                               #   use{Sport}Leagues/Teams/Games(.ts) + __tests__/
      mma/                     # useMmaCategories / useMmaFighters / useMmaFights
      f1/                      # useF1Drivers / useF1Teams / useF1Races / useF1Circuits
      utils/seasons.ts         # season normalize / latest-season helpers
  market/index.ts              # empty: `export {}` (equilibrium code removed)
  __tests__/index.test.ts      # smoke test: all hooks are exported
  test/setup.ts                # vitest setup (afterEach cleanup)
```

Tests: 41 `*.test.ts(x)` files, 247 cases. Build config `tsconfig.build.json` extends `tsconfig.json`
but also excludes `**/__tests__/**`.

## Logic layer (moved from heavymath_ui)

- **Init before render.** Apps call `initHeavymathLib(config)` and
  `setContractAddresses(chainId, addrs)` before mounting.
- **Providers.** `AuthProvider` (wallet + dealer state, `useAuth`) and `IndexerProvider`
  (`useIndexer`) go near the root, inside wagmi's and react-query's providers.
  `HeavymathLibProvider` (`src/host.tsx`) gives the hooks the app's toast function and the
  texts of the toasts (`texts.toast`), the two contract errors (`texts.errors`) and the SIWE
  statement (`texts.auth`); English defaults, every part optional. It goes above anything that
  calls a `...WithToast` hook or renders `SiweAuthGate`. Never hard-code a user-facing string
  in a hook: add it to `HeavymathLibTexts`.
- **Write hooks.** `useMarketContract.ts` has the base contract hooks;
  `useContractWithToast.ts` wraps them with toasts. Keep `invalidateWithRetry`
  (`[0, 5s, 12s, 20s, 30s]`) for any new write hook: the transaction confirms before the
  indexer has the event.
- **Hooks that feed a UI component return its props.** `useGameMarketsSection`,
  `useGameMarketForm`, `useDealerMarketForm`, `useDiscussionSection`, `useWalletConnection`,
  `useDealerNFTPermissions`, `useDealerMarketCountsBySport`, `useWritings` return objects whose
  types (`GameMarketsSectionData`, `DealerMarketForm`, `DiscussionSectionData`,
  `WalletConnection`, ...) are the prop types of the matching `heavymath_ui` component. Change
  the two together, then `~/projects/ui/scripts/dev-sync.sh . ../heavymath_ui ../heavymath_app`.
- `hooks/sports/utils/seasons.ts` (latest season for the sports hooks, internal) and
  `utils/sportsSeason.ts` (season options for selectors, exported) are different helpers with
  different rules for a range like `2026-2027`; do not merge them blindly.
- `const X = {...} as const` + `type X` (enum replacement) is used in `types/`; ESLint's
  `no-redeclare` is off for it.

## The core pattern (every sports hook is identical)

```ts
function useXxxYyy(
  indexerClient: IndexerClient,        // for the favorites API calls
  walletAddress: string | undefined,   // undefined => no favorites fetched
  options?: { params?; enabled? }
): {
  items: XxxYyyWithFavorite[];   // sports data, each with a `favorited` flag
  isLoading: boolean;            // true if EITHER the sports OR favorites query is loading
  isError: boolean;              // from the sports query ONLY (not favorites)
  error: Error | null;           // from the sports query ONLY
  setFavorited: (id: number, favorited: boolean) => Promise<void>;
  favoritesLoading: boolean;
  addFavoritePending: boolean;
  removeFavoritePending: boolean;
}
```

Internals: call the indexer_client proxy hook for data + `useFavorites` for the user's favorites,
build a `Set` of favorited IDs for O(1) lookup, merge a `favorited` flag onto each item.
Favorites use a three-level key `category='sports'` / `subcategory=<sport>` / `type`
(e.g. football `league|team|match`; most team sports `league|team|game`;
mma `category|fighter|fight`; f1 `driver|team|race|circuit`).

## Conventions

- Files `use{Sport}{Entity}.ts`; types `{Sport}{Entity}WithFavorite`, `Use{Sport}{Entity}Options/Result`.
- Favorites constants are file-level consts: `FAVORITES_CATEGORY/SUBCATEGORY/TYPE`.
- Interface types co-located with their hook; `types/` holds the domain types shared across hooks.
- Each sport dir has an `index.ts` re-export; tests live in a sibling `__tests__/`.
- ESLint: `no-explicit-any` off; unused vars must be prefixed `_`; `prefer-const`/`no-var`/
  `object-shorthand`/`prefer-template` are errors; `react-hooks/exhaustive-deps` warns; test files
  are excluded from lint entirely (via `ignores`).
- Prettier: single quotes, semicolons, trailing commas `es5`, width 80, 2-space, `arrowParens: avoid`, LF.
- Test pattern: `vi.mock('@sudobility/heavymath_indexer_client')`, wrap `renderHook` in a
  `QueryClientProvider` (with `retry: false`), set default mocks in `beforeEach`.

## Gotchas

- **No `bun run test`** — use `bun run test:unit` (single) or `bun run test:watch`.
- **Football uses "Matches"** (`useFootballMatches`) wrapping the API's fixtures; all other
  team sports use "Games". **MMA** uses categories/fighters/fights; **F1** has four entity types.
- **MMA categories are strings**, not objects with numeric IDs.
- **ID type mismatch**: sports API returns numeric IDs, favorites store strings — hooks `String(id)` when comparing/storing.
- `isLoading` = sports OR favorites loading; `isError`/`error` = sports query only.
- Build uses `tsconfig.build.json` (not `tsconfig.json`); output `dist/**/*` only. A post-build
  step (`scripts/fix-esm-imports.mjs`) rewrites extensionless relative imports to explicit `.js`
  paths so Node's native ESM loader accepts the output. Stale `dist/market/` artifacts may remain
  until the next `clean && build`.

## Adding a new sport

1. `src/hooks/sports/{sport}/` with `use{Sport}{Entity}.ts` files following an existing sport.
2. `index.ts` re-exporting them; add `export * from './{sport}';` to `src/hooks/sports/index.ts`.
3. Add tests under `__tests__/`; run `bun run verify`.

## CI / publish

- `.github/workflows/ci-cd.yml` calls the reusable `johnqh/workflows/.github/workflows/unified-cicd.yml@main`
  with `publish-target: github` (GitHub Packages). Triggers on push/PR to `main` and `develop`.
- `prepublishOnly` runs `clean && build` automatically. `publishConfig.access: "public"`.

## Ecosystem

`heavymath_contracts` (Solidity) → `heavymath_indexer` (REST, incl. `/api/sports/*` proxy) →
`heavymath_indexer_client` (proxy + favorites hooks) → **heavymath_lib** (logic layer) →
`heavymath_ui` (presentation; imports types and pure helpers from here) → `heavymath_app`
(composes lib hooks with UI components). When indexer_client adds a sports proxy hook, add a wrapper here.
