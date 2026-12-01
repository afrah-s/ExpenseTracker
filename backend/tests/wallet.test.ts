import request from 'supertest';
import app from '../src/app';

const api = () => ({
  get: (u: string) => request(app).get(`/api/v1${u}`).set('Authorization', `Bearer ${(global as any).__jwt__}`),
  post: (u: string, b?: object) => request(app).post(`/api/v1${u}`).set('Authorization', `Bearer ${(global as any).__jwt__}`).send(b),
  put: (u: string, b?: object) => request(app).put(`/api/v1${u}`).set('Authorization', `Bearer ${(global as any).__jwt__}`).send(b),
  patch: (u: string, b?: object) => request(app).patch(`/api/v1${u}`).set('Authorization', `Bearer ${(global as any).__jwt__}`).send(b),
  del: (u: string) => request(app).delete(`/api/v1${u}`).set('Authorization', `Bearer ${(global as any).__jwt__}`),
});
const iso = (d: string) => new Date(d).toISOString();
const R = (rupees: number) => rupees * 100;

describe('Wallet & Savings flow', () => {
  const a = api();
  let expenseCat: string;
  let incomeCat: string;

  const spend = (amount: number, date: string) => a.post('/expenses', { categoryId: expenseCat, amount, date: iso(date) });
  const wallet = async (month: string) => (await a.get(`/wallet?month=${month}`)).body.data;

  beforeAll(async () => {
    expenseCat = (await a.post('/categories', { name: 'WT Food', type: 'expense' })).body.data._id;
    incomeCat = (await a.post('/categories', { name: 'WT Pocket Money', type: 'income' })).body.data._id;
    expect(expenseCat).toBeDefined();
    expect(incomeCat).toBeDefined();
  });

  describe('expense guards', () => {
    const month = '2030-01';
    it('blocks expenses while the allowance is unconfirmed', async () => {
      const res = await spend(R(10), '2030-01-05');
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('WALLET_ALLOWANCE_REQUIRED');
    });

    it('blocks expenses larger than the Wallet balance, allows the exact balance', async () => {
      await a.put('/wallet/allowance', { month, amount: R(500) });
      const tooMuch = await spend(R(501), '2030-01-05');
      expect(tooMuch.status).toBe(400);
      expect(tooMuch.body.error.code).toBe('INSUFFICIENT_WALLET_BALANCE');
      expect((await spend(R(500), '2030-01-05')).status).toBe(201);
      expect((await wallet(month)).walletBalance).toBe(0);
    });

    it('rejects a malformed month instead of computing garbage', async () => {
      const res = await a.get('/wallet?month=2030-13');
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('INVALID_MONTH');
    });
  });

  describe('monthly calculation', () => {
    const month = '2030-02';
    it('is starting amount + top-ups + income − expenses', async () => {
      await a.put('/wallet/allowance', { month, amount: R(500) });
      await a.post('/wallet/top-up', { month, amount: R(50), destination: 'wallet' });
      await a.post('/expenses', { categoryId: incomeCat, amount: R(100), date: iso('2030-02-03') });
      await spend(R(300), '2030-02-04');
      const w = await wallet(month);
      expect(w.walletBalance).toBe(R(500) + R(50) + R(100) - R(300));
      expect(w.spent).toBe(R(300));
      expect(w.incomeAdded).toBe(R(100));
    });
  });

  describe('finalize (the reported December scenario: 500 start, 300 spent)', () => {
    const month = '2030-03';
    let savingsBefore = 0;

    beforeAll(async () => {
      savingsBefore = (await wallet(month)).totalSavings;
      await a.put('/wallet/allowance', { month, amount: R(500) });
      await spend(R(300), '2030-03-10');
    });

    it('shows 200 remaining before finalizing', async () => {
      const w = await wallet(month);
      expect([w.allowance, w.spent, w.walletBalance]).toEqual([R(500), R(300), R(200)]);
      expect(w.totalSavings).toBe(savingsBefore);
    });

    it('moves the 200 into savings, zeroes the wallet and records history', async () => {
      const res = await a.post('/wallet/finalize', { month });
      expect(res.status).toBe(200);
      expect(res.body.data.transferred).toBe(R(200));
      const w = await wallet(month);
      expect(w.finalized).toBe(true);
      expect(w.walletBalance).toBe(0);
      expect(w.rolloverSavings).toBe(R(200));
      expect(w.totalSavings).toBe(savingsBefore + R(200));
      expect(w.savingsByMonth.find((m: any) => m.month === month).total).toBe(R(200));
      const entries = w.savingsHistory.filter((h: any) => h.month === month);
      expect(entries).toHaveLength(1);
      expect(entries[0]).toMatchObject({ type: 'month_end_transfer', amount: R(200) });
    });

    it('cannot transfer twice when repeated or sent in parallel', async () => {
      const repeat = await a.post('/wallet/finalize', { month });
      expect(repeat.status).toBe(200);
      expect(repeat.body.data.alreadyFinalized).toBe(true);
      await Promise.all(Array.from({ length: 6 }, () => a.post('/wallet/finalize', { month })));
      const w = await wallet(month);
      expect(w.rolloverSavings).toBe(R(200));
      expect(w.totalSavings).toBe(savingsBefore + R(200));
      expect(w.savingsHistory.filter((h: any) => h.month === month)).toHaveLength(1);
    });

    it('locks the month: no expenses, income, top-ups, allowance changes, edits or deletes', async () => {
      const exp = await spend(R(1), '2030-03-11');
      expect(exp.status).toBe(409);
      expect(exp.body.error.code).toBe('WALLET_MONTH_FINALIZED');
      expect((await a.post('/expenses', { categoryId: incomeCat, amount: R(5), date: iso('2030-03-12') })).status).toBe(409);
      expect((await a.post('/wallet/top-up', { month, amount: R(5), destination: 'wallet' })).status).toBe(409);
      expect((await a.put('/wallet/allowance', { month, amount: R(900) })).status).toBe(409);

      const list = await a.get(`/expenses?month=${month}`);
      const id = list.body.data[0]._id;
      expect((await a.patch(`/expenses/${id}`, { amount: R(10) })).status).toBe(409);
      expect((await a.del(`/expenses/${id}`)).status).toBe(409);
      expect((await wallet(month)).walletBalance).toBe(0);
    });

    it('requires explicit confirmation to reopen, then reverses the transfer', async () => {
      const noConfirm = await a.post('/wallet/reopen', { month });
      expect(noConfirm.status).toBe(400);
      expect(noConfirm.body.error.code).toBe('CONFIRMATION_REQUIRED');
      expect((await wallet(month)).finalized).toBe(true);

      const ok = await a.post('/wallet/reopen', { month, confirm: true });
      expect(ok.status).toBe(200);
      const w = await wallet(month);
      expect(w.finalized).toBe(false);
      expect(w.walletBalance).toBe(R(200));
      expect(w.totalSavings).toBe(savingsBefore);
      expect(w.savingsHistory.filter((h: any) => h.month === month).map((h: any) => h.type).sort())
        .toEqual(['month_end_transfer', 'reopen_reversal']);

      // reopen is not repeatable on an open month
      expect((await a.post('/wallet/reopen', { month, confirm: true })).status).toBe(409);
    });

    it('after reopening, spending works again and re-finalizing transfers only the new leftover', async () => {
      expect((await spend(R(50), '2030-03-15')).status).toBe(201);
      await a.post('/wallet/finalize', { month });
      const w = await wallet(month);
      expect(w.rolloverSavings).toBe(R(150));
      expect(w.totalSavings).toBe(savingsBefore + R(150));
    });

    it('refuses to finalize before the allowance is confirmed', async () => {
      const res = await a.post('/wallet/finalize', { month: '2030-05' });
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('ALLOWANCE_REQUIRED');
    });
  });

  describe('parallel finalize on a fresh month', () => {
    it('is atomic under a fresh parallel burst on an open month', async () => {
      const m = '2030-04';
      await a.put('/wallet/allowance', { month: m, amount: R(100) });
      const before = (await wallet(m)).totalSavings;
      await Promise.all(Array.from({ length: 8 }, () => a.post('/wallet/finalize', { month: m })));
      const w = await wallet(m);
      expect(w.totalSavings).toBe(before + R(100));
      expect(w.savingsHistory.filter((h: any) => h.month === m)).toHaveLength(1);
    });
  });

  describe('Expenses / Budgets / Analytics / Wallet agree for the same month', () => {
    const month = '2030-06';
    it('counts every day of the month, including days after "today"', async () => {
      await a.put('/wallet/allowance', { month, amount: R(1000) });
      // one early-month expense and two later in the month
      await spend(R(60), '2030-06-01');
      await spend(R(100), '2030-06-15');
      await spend(R(140), '2030-06-30');
      await a.post('/budgets', { amount: R(1000), period: 'monthly', startDate: iso('2030-06-01'), endDate: iso('2030-06-30') });

      const w = await wallet(month);
      const list = await a.get(`/expenses?month=${month}&limit=100`);
      const summary = await a.get(`/analytics/summary?month=${month}`);
      const budgets = await a.get(`/budgets?month=${month}`);
      const trends = await a.get(`/analytics/trends?period=daily&month=${month}`);
      const prediction = await a.get(`/analytics/prediction?month=${month}`);

      expect(w.spent).toBe(R(300));
      expect(list.body.summary.totalExpense).toBe(R(300));
      expect(summary.body.data.totalExpense).toBe(R(300));
      expect(budgets.body.data[0].spent).toBe(R(300));
      expect(trends.body.data.trends.reduce((s: number, t: any) => s + t.amount, 0)).toBe(R(300));
      expect(trends.body.data.breakdown.reduce((s: number, t: any) => s + t.amount, 0)).toBe(R(300));
      expect(prediction.body.data.spentSoFar).toBe(R(300));
    });

    it('does not leak other months into the totals and filters dates inclusively', async () => {
      await a.put('/wallet/allowance', { month: '2030-07', amount: R(500) });
      await spend(R(25), '2030-07-01');
      const june = await a.get(`/analytics/summary?month=${month}`);
      expect(june.body.data.totalExpense).toBe(R(300));
      const range = await a.get(`/expenses?month=${month}&startDate=2030-06-15&endDate=2030-06-30&limit=100`);
      expect(range.body.data.map((e: any) => e.amount).sort()).toEqual([R(100), R(140)]);
      const july = await a.get('/budgets?month=2030-07');
      expect(july.body.data).toHaveLength(0); // the June budget does not overlap July
    });
  });
});
