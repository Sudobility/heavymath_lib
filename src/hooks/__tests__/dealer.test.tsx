/**
 * The dealer hooks behind the UI library's dealer components and
 * create-market forms.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import type { IndexerClient } from '@sudobility/heavymath_indexer_client';
import { setContractAddresses } from '../../config/contracts';
import { encodeOracleId } from '../../utils/oracleId';
import { useDealerMarketCountsBySport } from '../useDealerMarketCounts';
import { useDealerMarketForm } from '../useDealerMarketForm';
import { useDealerNFTPermissions } from '../useDealerNFTPermissions';

const reads = { data: undefined as unknown };
const readContract = vi.fn();
vi.mock('wagmi', () => ({
  useChainId: () => 11155111,
  useReadContracts: () => reads,
  useReadContract: (args: unknown) => readContract(args),
}));

const auth = { isDealer: true, dealerTokenIds: [5n] as bigint[] };
vi.mock('../../context/WalletAuthContext', () => ({
  useAuth: () => auth,
}));

const createMarket = { mutateAsync: vi.fn(), isPending: false };
vi.mock('../useContractWithToast', () => ({
  useCreateMarketWithToast: () => createMarket,
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);

beforeEach(() => {
  auth.isDealer = true;
  auth.dealerTokenIds = [5n];
  reads.data = undefined;
  readContract.mockReset().mockReturnValue({ data: true, isLoading: false });
  createMarket.mutateAsync.mockReset().mockResolvedValue('receipt');
  createMarket.isPending = false;
  setContractAddresses(11155111, {
    dealerNFT: '0x00000000000000000000000000000000000000aa',
  });
});

describe('useDealerNFTPermissions', () => {
  it('is undefined until the chain has answered', () => {
    const tokenIds = [5n, 6n];
    const { result } = renderHook(() => useDealerNFTPermissions(tokenIds));
    expect(result.current).toBeUndefined();
  });

  it('gives one answer per NFT, false for a failed read', () => {
    reads.data = [
      { status: 'success', result: true },
      { status: 'success', result: false },
      { status: 'failure', error: new Error('x') },
    ];
    const tokenIds = [5n, 6n, 7n];
    const { result } = renderHook(() => useDealerNFTPermissions(tokenIds));
    expect(result.current).toEqual([true, false, false]);
  });
});

describe('useDealerMarketCountsBySport', () => {
  function counts(markets: { oracleId: string | null }[]) {
    const getMarkets = vi.fn().mockResolvedValue({ data: markets });
    const indexerClient = { getMarkets } as unknown as IndexerClient;
    const hook = renderHook(
      () => useDealerMarketCountsBySport(indexerClient, '0xd'),
      { wrapper }
    );
    return { ...hook, getMarkets };
  }

  it('counts the markets per sport, most first', async () => {
    const { result, getMarkets } = counts([
      { oracleId: encodeOracleId(2, 1) },
      { oracleId: encodeOracleId(1, 1) },
      { oracleId: encodeOracleId(1, 2) },
      { oracleId: null },
      { oracleId: '0x1234' },
    ]);
    await waitFor(() => expect(result.current.data).toBeDefined());
    expect(result.current.data).toEqual([
      { sportCode: 1, slug: 'soccer', count: 2 },
      { sportCode: 2, slug: 'basketball', count: 1 },
    ]);
    expect(getMarkets).toHaveBeenCalledWith({
      dealer: '0xd',
      category: '1',
      limit: 500,
    });
  });

  it('is empty without sports markets', async () => {
    const { result } = counts([]);
    await waitFor(() => expect(result.current.data).toEqual([]));
  });
});

describe('useDealerMarketForm', () => {
  it('starts with the first Dealer NFT and checks its permission', () => {
    auth.dealerTokenIds = [5n, 6n];
    const { result } = renderHook(() => useDealerMarketForm(1));
    expect(result.current.isDealer).toBe(true);
    expect(result.current.selectedTokenId).toBe(5n);
    expect(result.current.hasPermission).toBe(true);
    expect(readContract).toHaveBeenLastCalledWith(
      expect.objectContaining({
        functionName: 'validatePermission',
        args: [5n, 1n, 1n],
      })
    );

    act(() => result.current.onSelectTokenId(6n));
    expect(result.current.selectedTokenId).toBe(6n);
    expect(readContract).toHaveBeenLastCalledWith(
      expect.objectContaining({ args: [6n, 1n, 1n] })
    );
  });

  it('picks the first NFT once they have loaded', () => {
    auth.dealerTokenIds = [];
    const { result, rerender } = renderHook(() => useDealerMarketForm(1));
    expect(result.current.selectedTokenId).toBeUndefined();
    auth.dealerTokenIds = [8n];
    rerender();
    expect(result.current.selectedTokenId).toBe(8n);
  });

  it('reports a missing permission and its loading', () => {
    readContract.mockReturnValue({ data: false, isLoading: true });
    const { result } = renderHook(() => useDealerMarketForm(2));
    expect(result.current.hasPermission).toBe(false);
    expect(result.current.isPermissionLoading).toBe(true);
  });

  it('creates the market through the toast hook', async () => {
    const { result } = renderHook(() => useDealerMarketForm(1));
    const params = {
      tokenId: 5n,
      category: 1n,
      subCategory: 1n,
      deadline: 1n,
      description: 'x',
    };
    await expect(result.current.createMarket(params)).resolves.toBe('receipt');
    expect(createMarket.mutateAsync).toHaveBeenCalledWith(params);

    createMarket.mutateAsync.mockRejectedValueOnce(new Error('reverted'));
    await expect(result.current.createMarket(params)).rejects.toThrow(
      'reverted'
    );
  });
});
