/**
 * Operator IDs map to wallet/launch modes:
 *   0 = fun mode (no username, no game records)
 *   1 = real mode seamless wallet (username required, e.g. aspect_USD)
 *   8 = real mode transfer wallet (token from transfer wallet login required)
 */
export type OperatorMode = 'fun' | 'seamless' | 'transfer';

export interface OperatorProfile {
  id: number;
  mode: OperatorMode;
  description: string;
  /** Whether a `username` query param is required on the launcher URL. */
  requiresUsername: boolean;
}

export const OPERATORS: Record<OperatorMode, OperatorProfile> = {
  fun: {
    id: 0,
    mode: 'fun',
    description: 'Fun mode (no auth, no game records)',
    requiresUsername: false,
  },
  seamless: {
    id: 1,
    mode: 'seamless',
    description: 'Real mode, seamless wallet',
    requiresUsername: true,
  },
  transfer: {
    id: 8,
    mode: 'transfer',
    description: 'Real mode, transfer wallet (token-based login)',
    requiresUsername: true,
  },
};

export function operatorById(id: number): OperatorProfile | undefined {
  return Object.values(OPERATORS).find((o) => o.id === id);
}
