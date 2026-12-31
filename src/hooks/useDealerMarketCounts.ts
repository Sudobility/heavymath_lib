import { useQuery } from '@tanstack/react-query';
import type { IndexerClient } from '@sudobility/heavymath_indexer_client';
import { decodeOracleId, isValidSportsOracleId } from '../utils/oracleId';
import {
  SPORT_CODES,
  type SportCode,
  type SportSlug,
} from '../config/sportCodes';
import { CATEGORIES } from '../types/market';

export interface SportMarketCount {
  sportCode: SportCode;
  slug: SportSlug;
  count: number;
}

/** A dealer's sports markets counted per sport, most first; empty sports left out. */
export function useDealerMarketCountsBySport(
  indexerClient: IndexerClient,
  dealerAddress: string
) {
  return useQuery({
    queryKey: ['dealerMarketCountsBySport', dealerAddress],
    queryFn: async () => {
      const response = await indexerClient.getMarkets({
        dealer: dealerAddress,
        category: CATEGORIES.SPORTS,
        limit: 500,
      });

      const markets = response.data ?? [];
      const counts = new Map<SportCode, number>();

      for (const market of markets) {
        if (!market.oracleId) continue;
        try {
          const hex = market.oracleId as `0x${string}`;
          if (!isValidSportsOracleId(hex)) continue;
          const { sportCode } = decodeOracleId(hex);
          counts.set(sportCode, (counts.get(sportCode) ?? 0) + 1);
        } catch {
          // Skip invalid oracleIds
        }
      }

      const result: SportMarketCount[] = [];
      for (const [slug, code] of Object.entries(SPORT_CODES)) {
        const count = counts.get(code as SportCode) ?? 0;
        if (count > 0) {
          result.push({
            sportCode: code as SportCode,
            slug: slug as SportSlug,
            count,
          });
        }
      }
      result.sort((a, b) => b.count - a.count);
      return result;
    },
    staleTime: 5 * 60 * 1000,
  });
}
