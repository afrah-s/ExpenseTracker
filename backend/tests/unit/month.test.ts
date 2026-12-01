import { addUtcDays, assertMonth, buildDateFilter, dateKey, daysInMonth, monthBounds, monthKey, parseDateKey } from '../../src/utils/month';

describe('month utils (UTC)', () => {
  it('builds [start, end) bounds covering the whole month', () => {
    const { start, end } = monthBounds('2026-12');
    expect(start.toISOString()).toBe('2026-12-01T00:00:00.000Z');
    expect(end.toISOString()).toBe('2027-01-01T00:00:00.000Z');
    expect(daysInMonth('2026-12')).toBe(31);
    expect(daysInMonth('2028-02')).toBe(29);
  });

  it('keys a date by its UTC month, including the last instant of the month', () => {
    expect(monthKey(new Date('2026-12-31T23:59:59.999Z'))).toBe('2026-12');
    expect(monthKey(new Date('2027-01-01T00:00:00.000Z'))).toBe('2027-01');
  });


  it('formats and parses UTC calendar dates consistently', () => {
    expect(dateKey(new Date('2026-12-01T00:30:00+05:30'))).toBe('2026-11-30');
    expect(parseDateKey('2026-12-01').toISOString()).toBe('2026-12-01T00:00:00.000Z');
    expect(dateKey(addUtcDays(parseDateKey('2026-12-01'), -1))).toBe('2026-11-30');
    expect(() => parseDateKey('2026-02-30')).toThrow();
  });

  it('rejects malformed months', () => {
    for (const bad of ['2026-13', '2026-00', '26-12', '2026/12', '', 'abc']) {
      expect(() => assertMonth(bad)).toThrow();
    }
  });

  it('includes the whole end day for a date-only endDate and intersects with the month', () => {
    const f = buildDateFilter({ month: '2026-12', startDate: '2026-12-05', endDate: '2026-12-10' })!;
    expect(f.$gte!.toISOString()).toBe('2026-12-05T00:00:00.000Z');
    expect(f.$lt!.toISOString()).toBe('2026-12-11T00:00:00.000Z'); // Dec 10 is included
  });

  it('does not let a date filter escape the selected month', () => {
    const f = buildDateFilter({ month: '2026-12', startDate: '2026-11-01', endDate: '2027-02-01' })!;
    expect(f.$gte!.toISOString()).toBe('2026-12-01T00:00:00.000Z');
    expect(f.$lt!.toISOString()).toBe('2027-01-01T00:00:00.000Z');
  });
});
