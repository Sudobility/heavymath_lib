import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { initHeavymathLib } from '../../config/app';
import { AuthStatus } from '../../types/auth';
import { useWalletConnection } from '../useWalletConnection';

const wagmi = {
  connectors: [
    { id: 'io.metamask', name: 'MetaMask' },
    { id: 'walletConnect', name: 'WalletConnect' },
  ],
  connect: vi.fn(),
  disconnect: vi.fn(),
  connector: undefined as { id: string; name: string } | undefined,
};
vi.mock('wagmi', () => ({
  useConnect: () => ({ connectors: wagmi.connectors, connect: wagmi.connect }),
  useAccount: () => ({ connector: wagmi.connector }),
  useDisconnect: () => ({ disconnect: wagmi.disconnect }),
}));

const auth = {
  address: '0xabc' as string | undefined,
  status: AuthStatus.Connected as AuthStatus,
  signVerificationMessage: vi.fn(),
};
vi.mock('../../context/WalletAuthContext', () => ({
  useAuth: () => auth,
}));

beforeEach(() => {
  wagmi.connect.mockReset();
  wagmi.disconnect.mockReset();
  wagmi.connector = undefined;
  initHeavymathLib({
    name: 'Heavymath',
    indexerUrl: 'http://indexer',
    defaultChainId: 11155111,
  });
});

describe('useWalletConnection', () => {
  it('describes the wallet for the connect dialog', () => {
    wagmi.connector = wagmi.connectors[0];
    const { result } = renderHook(() => useWalletConnection());
    expect(result.current.appName).toBe('Heavymath');
    expect(result.current.address).toBe('0xabc');
    expect(result.current.status).toBe(AuthStatus.Connected);
    expect(result.current.connectors).toBe(wagmi.connectors);
    expect(result.current.activeConnector).toBe(wagmi.connectors[0]);
    expect(result.current.signVerificationMessage).toBe(
      auth.signVerificationMessage
    );
  });

  it('connects with the connector at the index, and disconnects', () => {
    const { result } = renderHook(() => useWalletConnection());
    result.current.connect(1);
    expect(wagmi.connect).toHaveBeenCalledWith({
      connector: wagmi.connectors[1],
    });
    result.current.disconnect();
    expect(wagmi.disconnect).toHaveBeenCalledWith();
  });
});
