import { describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { InfoType } from '@sudobility/types';
import {
  DEFAULT_HEAVYMATH_LIB_TEXTS,
  HeavymathLibProvider,
  mergeLibTexts,
  useLibTexts,
  useToastActions,
  type HeavymathLibHost,
} from '../index';

const wrap =
  (host: HeavymathLibHost) =>
  ({ children }: { children: ReactNode }) => (
    <HeavymathLibProvider {...host}>{children}</HeavymathLibProvider>
  );

describe('texts', () => {
  it('merges a host override with the English defaults', () => {
    const texts = mergeLibTexts({ toast: { txPending: 'En attente' } });
    expect(texts.toast.txPending).toBe('En attente');
    expect(texts.toast.txFailed).toBe(
      DEFAULT_HEAVYMATH_LIB_TEXTS.toast.txFailed
    );
    expect(texts.errors).toEqual(DEFAULT_HEAVYMATH_LIB_TEXTS.errors);
    expect(mergeLibTexts(undefined)).toBe(DEFAULT_HEAVYMATH_LIB_TEXTS);
  });

  it('ignores the groups of other libraries in an override', () => {
    const texts = mergeLibTexts({
      markets: { create: 'Create' },
      auth: { siweStatement: 'Sign in' },
    } as never);
    expect(Object.keys(texts).sort()).toEqual(['auth', 'errors', 'toast']);
    expect(texts.auth.siweStatement).toBe('Sign in');
  });

  it('reaches hooks through the provider', () => {
    const { result } = renderHook(() => useLibTexts(), {
      wrapper: wrap({ texts: { errors: { walletNotConnected: 'No wallet' } } }),
    });
    expect(result.current.errors.walletNotConnected).toBe('No wallet');
  });
});

describe('useToastActions', () => {
  it('sends titled toasts to the host notify', () => {
    const notify = vi.fn();
    const { result } = renderHook(() => useToastActions(), {
      wrapper: wrap({ notify }),
    });

    result.current.success('Saved', 'All good');
    expect(notify).toHaveBeenLastCalledWith(
      'Saved',
      'All good',
      InfoType.SUCCESS,
      5000
    );

    result.current.warning('Careful');
    expect(notify).toHaveBeenLastCalledWith(
      'Careful',
      '',
      InfoType.WARNING,
      10000
    );

    result.current.txPending();
    expect(notify).toHaveBeenLastCalledWith(
      DEFAULT_HEAVYMATH_LIB_TEXTS.toast.txPending,
      DEFAULT_HEAVYMATH_LIB_TEXTS.toast.confirmInWallet,
      InfoType.INFO,
      5000
    );

    result.current.txSuccess('Done');
    expect(notify).toHaveBeenLastCalledWith(
      DEFAULT_HEAVYMATH_LIB_TEXTS.toast.txConfirmed,
      'Done',
      InfoType.SUCCESS,
      5000
    );
  });

  it('shortens a viem error and keeps the toast until dismissed', () => {
    const notify = vi.fn();
    const { result } = renderHook(() => useToastActions(), {
      wrapper: wrap({ notify }),
    });

    result.current.txError(
      'The contract function reverted.\nDetails: insufficient funds\nDocs: https://viem.sh'
    );
    expect(notify).toHaveBeenLastCalledWith(
      DEFAULT_HEAVYMATH_LIB_TEXTS.toast.txFailed,
      'insufficient funds',
      InfoType.ERROR,
      0
    );

    result.current.error('Failed', 'x'.repeat(300));
    const message = notify.mock.calls[
      notify.mock.calls.length - 1
    ][1] as string;
    expect(message).toHaveLength(201);
    expect(message.endsWith('…')).toBe(true);

    result.current.txError();
    expect(notify).toHaveBeenLastCalledWith(
      DEFAULT_HEAVYMATH_LIB_TEXTS.toast.txFailed,
      DEFAULT_HEAVYMATH_LIB_TEXTS.toast.txErrorDefault,
      InfoType.ERROR,
      0
    );
  });

  it('does nothing without a host', () => {
    const { result } = renderHook(() => useToastActions());
    expect(() => result.current.txPending()).not.toThrow();
  });
});
