/**
 * What the connect dialog needs from the wallet layer: the wallets on offer,
 * the one connected, and the connect / sign / disconnect actions.
 */

import { useCallback, useEffect, useRef } from 'react';
import { type Connector, useAccount, useConnect, useDisconnect } from 'wagmi';
import { getAppConfig } from '../config/app';
import { useAuth } from '../context/WalletAuthContext';
import type { AuthStatus } from '../types/auth';

export interface WalletConnection {
  /** The app's name, shown beside the logo. */
  appName: string;
  address: string | undefined;
  status: AuthStatus;
  /** The wallets the app is configured with (wagmi connectors). */
  connectors: readonly Connector[];
  /** The connector of the connected wallet. */
  activeConnector: Connector | undefined;
  /** Connects with `connectors[index]`. */
  connect: (index: number) => void | Promise<void>;
  disconnect: () => void | Promise<void>;
  /** Asks for the ownership signature; false when refused or failed. */
  signVerificationMessage: () => Promise<boolean>;
}

export function useWalletConnection(): WalletConnection {
  const { address, status, signVerificationMessage } = useAuth();
  const { connectors, connect } = useConnect();
  const { connector: activeConnector } = useAccount();
  const { disconnect } = useDisconnect();

  // Store connectors in a ref to avoid dependency issues
  const connectorsRef = useRef(connectors);
  useEffect(() => {
    connectorsRef.current = connectors;
  });

  const connectAt = useCallback(
    (index: number) => connect({ connector: connectorsRef.current[index] }),
    [connect]
  );
  const disconnectWallet = useCallback(() => disconnect(), [disconnect]);

  return {
    appName: getAppConfig().name,
    address,
    status,
    connectors,
    activeConnector,
    connect: connectAt,
    disconnect: disconnectWallet,
    signVerificationMessage,
  };
}
