import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useGameMarketCreated } from '../useGameMarketsSection';

const setMarketOracleConfig = vi.fn();
vi.mock('../../context/IndexerContext', () => ({
  useIndexer: () => ({ indexerClient: { setMarketOracleConfig } }),
}));

const CONFIG = {
  positiveTeamId: '42',
  positiveTeamName: 'Arsenal',
  negativeTeamName: 'Chelsea',
};
const KEY = ['gameMarkets', 1, 991];

function setup() {
  const client = new QueryClient();
  client.setQueryData(KEY, [{ id: 'a' }]);
  const onPollingChange = vi.fn();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const hook = renderHook(() => useGameMarketCreated(1, 991, onPollingChange), {
    wrapper,
  });
  return { client, onPollingChange, ...hook };
}

beforeEach(() => {
  vi.useFakeTimers();
  setMarketOracleConfig.mockReset().mockResolvedValue(undefined);
});
afterEach(() => {
  vi.useRealTimers();
});

describe('useGameMarketCreated', () => {
  it('waits for the new market and saves its oracle config', async () => {
    const { client, onPollingChange, result } = setup();
    act(() => result.current(CONFIG));
    expect(onPollingChange).toHaveBeenLastCalledWith(true);

    await act(() => vi.advanceTimersByTimeAsync(3000));
    expect(setMarketOracleConfig).not.toHaveBeenCalled();

    client.setQueryData(KEY, [{ id: 'a' }, { id: 'b' }]);
    await act(() => vi.advanceTimersByTimeAsync(3000));
    expect(setMarketOracleConfig).toHaveBeenCalledWith('b', CONFIG);
    expect(onPollingChange).toHaveBeenLastCalledWith(false);

    await act(() => vi.advanceTimersByTimeAsync(9000));
    expect(setMarketOracleConfig).toHaveBeenCalledTimes(1);
  });

  it('gives up after twenty tries', async () => {
    const { onPollingChange, result } = setup();
    act(() => result.current(CONFIG));
    await act(() => vi.advanceTimersByTimeAsync(19 * 3000));
    expect(onPollingChange).toHaveBeenLastCalledWith(true);
    await act(() => vi.advanceTimersByTimeAsync(3000));
    expect(onPollingChange).toHaveBeenLastCalledWith(false);
    expect(setMarketOracleConfig).not.toHaveBeenCalled();
  });

  it('stops when the section goes away', () => {
    const { onPollingChange, result, unmount } = setup();
    act(() => result.current(CONFIG));
    unmount();
    expect(onPollingChange).toHaveBeenLastCalledWith(false);
  });
});
