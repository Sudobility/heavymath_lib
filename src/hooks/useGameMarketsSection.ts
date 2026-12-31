/**
 * Everything a game's markets section shows and does: the game's markets,
 * the dealer's create-market form, and the wait for a new market to reach
 * the indexer (which also saves its oracle config).
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { Market } from '@sudobility/heavymath_indexer_client';
import { useIndexer } from '../context/IndexerContext';
import type { SportCode } from '../config/sportCodes';
import {
  type DealerMarketForm,
  useDealerMarketForm,
} from './useDealerMarketForm';
import { useGameMarkets } from './useGameMarkets';

/** Which team a new game market is about, saved once the indexer has it. */
export interface MarketOracleConfig {
  positiveTeamId: string;
  positiveTeamName: string;
  negativeTeamName: string;
}

const POLL_INTERVAL_MS = 3000;
const MAX_POLLS = 20;

/**
 * Polls the indexer after a market was created for a game, until the new
 * market appears (then saves its oracle config) or 20 tries have passed.
 * Returns the function to call once the transaction has confirmed.
 */
export function useGameMarketCreated(
  sportCode: SportCode,
  gameId: number,
  onPollingChange?: (polling: boolean) => void
): (config: MarketOracleConfig) => void {
  const queryClient = useQueryClient();
  const { indexerClient } = useIndexer();

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollCountRef = useRef(0);
  const prevMarketCountRef = useRef(0);
  const prevMarketIdsRef = useRef<Set<string>>(new Set());
  // Pending oracle config to save when the new market is found
  const pendingOracleConfigRef = useRef<MarketOracleConfig | null>(null);
  const onPollingChangeRef = useRef(onPollingChange);
  onPollingChangeRef.current = onPollingChange;

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
      onPollingChangeRef.current?.(false);
    }
  }, []);

  useEffect(() => stopPolling, [stopPolling]);

  return (config: MarketOracleConfig) => {
    // Store oracle config to save once the market appears in the indexer
    pendingOracleConfigRef.current = config;

    stopPolling();
    pollCountRef.current = 0;
    onPollingChangeRef.current?.(true);
    // Snapshot current market IDs before polling
    const cached = queryClient.getQueryData<{ id: string }[]>([
      'gameMarkets',
      sportCode,
      gameId,
    ]);
    const cachedArr = Array.isArray(cached) ? cached : [];
    prevMarketCountRef.current = cachedArr.length;
    prevMarketIdsRef.current = new Set(cachedArr.map(m => m.id));

    pollRef.current = setInterval(async () => {
      pollCountRef.current += 1;
      await queryClient.invalidateQueries({
        queryKey: ['gameMarkets', sportCode, gameId],
      });
      const updated = queryClient.getQueryData<{ id: string }[]>([
        'gameMarkets',
        sportCode,
        gameId,
      ]);
      const updatedArr = Array.isArray(updated) ? updated : [];
      const newCount = updatedArr.length;

      if (newCount > prevMarketCountRef.current) {
        // Find the new market ID and save oracle config if needed
        const newMarket = updatedArr.find(
          m => !prevMarketIdsRef.current.has(m.id)
        );
        if (newMarket && pendingOracleConfigRef.current && indexerClient) {
          try {
            await indexerClient.setMarketOracleConfig(
              newMarket.id,
              pendingOracleConfigRef.current
            );
          } catch (e) {
            console.error('Failed to save oracle config:', e);
          }
          pendingOracleConfigRef.current = null;
        }
        stopPolling();
      } else if (pollCountRef.current >= MAX_POLLS) {
        pendingOracleConfigRef.current = null;
        stopPolling();
      }
    }, POLL_INTERVAL_MS);
  };
}

export interface GameMarketForm {
  dealer: DealerMarketForm;
  /** Call after `dealer.createMarket` resolved for a game market. */
  onMarketCreated: (config: MarketOracleConfig) => void;
}

/** The dealer's side of a game's create-market form. */
export function useGameMarketForm(
  sportCode: SportCode,
  gameId: number,
  onPollingChange?: (polling: boolean) => void
): GameMarketForm {
  const dealer = useDealerMarketForm(sportCode);
  const onMarketCreated = useGameMarketCreated(
    sportCode,
    gameId,
    onPollingChange
  );
  return { dealer, onMarketCreated };
}

export interface GameMarketsSectionData extends GameMarketForm {
  markets: Market[] | undefined;
  isLoading: boolean;
  /** A market was just created and the indexer does not have it yet. */
  isPolling: boolean;
}

export function useGameMarketsSection(
  sportCode: SportCode,
  gameId: number
): GameMarketsSectionData {
  const { indexerClient } = useIndexer();
  const { data: markets, isLoading } = useGameMarkets(
    indexerClient,
    sportCode,
    gameId
  );
  const [isPolling, setIsPolling] = useState(false);
  const form = useGameMarketForm(sportCode, gameId, setIsPolling);

  return { markets, isLoading, isPolling, ...form };
}
