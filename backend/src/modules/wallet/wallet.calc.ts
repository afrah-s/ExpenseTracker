/** Pure wallet arithmetic (paise). Kept free of I/O so it can be unit-tested. */
export interface WalletInputs {
  allowance: number;
  allowanceConfirmed: boolean;
  topUps: number;
  incomeAdded: number;
  spent: number;
  /** Amount already moved to savings by a finalize. */
  transferredToSavings: number;
}

/** starting amount + wallet top-ups + income − expenses (before any savings transfer). */
export const computeLeftover = (i: Omit<WalletInputs, 'transferredToSavings'>): number =>
  (i.allowanceConfirmed ? i.allowance : 0) + i.topUps + i.incomeAdded - i.spent;

/** What the Wallet actually shows: leftover minus whatever was moved into savings. */
export const computeWalletBalance = (i: WalletInputs): number => computeLeftover(i) - i.transferredToSavings;
