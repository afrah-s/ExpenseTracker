import { withWalletMonthLock } from '../../src/modules/wallet/walletMonthLock';

describe('withWalletMonthLock', () => {
  it('serializes operations for the same user and month', async () => {
    const order: string[] = [];
    const first = withWalletMonthLock('user-1', '2026-12', async () => {
      order.push('first-start');
      await new Promise((resolve) => setTimeout(resolve, 20));
      order.push('first-end');
    });
    const second = withWalletMonthLock('user-1', '2026-12', async () => {
      order.push('second-start');
      order.push('second-end');
    });

    await Promise.all([first, second]);
    expect(order).toEqual(['first-start', 'first-end', 'second-start', 'second-end']);
  });

  it('allows different months to proceed independently', async () => {
    let secondStarted = false;
    const first = withWalletMonthLock('user-1', '2026-12', async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
    const second = withWalletMonthLock('user-1', '2027-01', async () => {
      secondStarted = true;
    });

    await second;
    expect(secondStarted).toBe(true);
    await first;
  });
});
