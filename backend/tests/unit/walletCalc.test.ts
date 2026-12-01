import { computeLeftover, computeWalletBalance } from '../../src/modules/wallet/wallet.calc';

const base = { allowance: 50000, allowanceConfirmed: true, topUps: 0, incomeAdded: 0, spent: 0, transferredToSavings: 0 };

describe('wallet calculation', () => {
  it('is starting amount + top-ups + income − expenses', () => {
    const i = { ...base, topUps: 5000, incomeAdded: 10000, spent: 30000 };
    expect(computeLeftover(i)).toBe(50000 + 5000 + 10000 - 30000);
    expect(computeWalletBalance(i)).toBe(35000);
  });

  it('matches the reported December case: 500 start, 300 spent => 200 left', () => {
    expect(computeWalletBalance({ ...base, spent: 30000 })).toBe(20000);
  });

  it('ignores the starting amount until it is confirmed', () => {
    expect(computeWalletBalance({ ...base, allowanceConfirmed: false, incomeAdded: 1000 })).toBe(1000);
  });

  it('drops to zero once the leftover has been moved to savings', () => {
    expect(computeWalletBalance({ ...base, spent: 30000, transferredToSavings: 20000 })).toBe(0);
  });
});
