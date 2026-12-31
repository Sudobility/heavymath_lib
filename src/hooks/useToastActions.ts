import { InfoType } from '@sudobility/types';
import { useLibTexts, useNotify } from '../host';

/**
 * Extract user-friendly message from verbose viem/wagmi errors.
 * Viem errors include full request args, contract call details, and docs URLs.
 * We extract just the "Details:" line or the first meaningful line.
 */
function shortenErrorMessage(message: string): string {
  // Extract "Details: ..." line (viem puts the user-friendly reason here)
  const detailsMatch = message.match(/Details:\s*(.+)/);
  if (detailsMatch) return detailsMatch[1].trim();

  // Extract "reason: ..." from contract revert
  const reasonMatch = message.match(/reason:\s*(.+)/);
  if (reasonMatch) return reasonMatch[1].trim();

  // Take just the first line if multi-line
  const firstLine = message.split('\n')[0].trim();
  if (firstLine.length <= 200) return firstLine;

  return `${firstLine.slice(0, 200)}…`;
}

/**
 * Transaction-specific toast helpers on the host's `notify`
 * (`HeavymathUiProvider`). Each toast is a title with an optional message; a
 * duration of 0 keeps it until dismissed.
 */
export function useToastActions() {
  const texts = useLibTexts();
  const notify = useNotify();

  return {
    success: (title: string, message?: string) =>
      notify(title, message ?? '', InfoType.SUCCESS, 5000),
    error: (title: string, message?: string) =>
      notify(
        title,
        message ? shortenErrorMessage(message) : '',
        InfoType.ERROR,
        0
      ),
    warning: (title: string, message?: string) =>
      notify(title, message ?? '', InfoType.WARNING, 10000),
    info: (title: string, message?: string) =>
      notify(title, message ?? '', InfoType.INFO, 5000),
    txPending: (message?: string) =>
      notify(
        texts.toast.txPending,
        message || texts.toast.confirmInWallet,
        InfoType.INFO,
        5000
      ),
    txSuccess: (message?: string) =>
      notify(
        texts.toast.txConfirmed,
        message || texts.toast.txSuccessDefault,
        InfoType.SUCCESS,
        5000
      ),
    txError: (message?: string) =>
      notify(
        texts.toast.txFailed,
        message ? shortenErrorMessage(message) : texts.toast.txErrorDefault,
        InfoType.ERROR,
        0
      ),
  };
}
