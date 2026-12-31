/**
 * @fileoverview Indexer Context Provider
 * @description Provides a singleton IndexerClient instance to the React component tree.
 * Always use the `useIndexer()` hook to access the client rather than constructing one directly.
 */

import { createContext, type ReactNode, useContext, useMemo } from 'react';
import type { NetworkClient } from '@sudobility/types';
import { IndexerClient } from '@sudobility/heavymath_indexer_client';
import { getAppConfig } from '../config/app';

/** Shape of the IndexerContext value */
interface IndexerContextType {
  /** The shared IndexerClient instance for API communication */
  indexerClient: IndexerClient;
}

const IndexerContext = createContext<IndexerContextType | undefined>(undefined);

/** Props for the IndexerProvider component */
export interface IndexerProviderProps {
  children: ReactNode;
  /**
   * The platform's HTTP client: `webNetworkClient` from `@sudobility/di` on
   * the web, the React Native network client of `@sudobility/di_rn` on RN.
   */
  networkClient: NetworkClient;
}

/**
 * Provides a memoized IndexerClient instance to descendant components.
 * The host passes its platform's network client.
 *
 * @param props - Component props containing children
 * @returns The provider wrapping children with IndexerClient access
 */
export function IndexerProvider({
  children,
  networkClient,
}: IndexerProviderProps) {
  const indexerClient = useMemo(() => {
    const config = getAppConfig();
    return new IndexerClient(
      config.indexerUrl,
      networkClient,
      config.testMode ?? false
    );
  }, [networkClient]);

  const value: IndexerContextType = {
    indexerClient,
  };

  return (
    <IndexerContext.Provider value={value}>{children}</IndexerContext.Provider>
  );
}

/**
 * Hook to access the IndexerClient from context.
 * Must be used within an IndexerProvider.
 *
 * @returns Object containing the shared indexerClient instance
 * @throws Error if used outside of IndexerProvider
 */
export function useIndexer() {
  const context = useContext(IndexerContext);
  if (context === undefined) {
    throw new Error('useIndexer must be used within an IndexerProvider');
  }
  return context;
}
