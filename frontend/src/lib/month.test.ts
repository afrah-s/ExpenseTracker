import { describe, expect, it } from 'vitest';
import { isMonthKey, localDateString, monthDateRange, monthLabel } from './month';

describe('month helpers', () => {
  it('validates YYYY-MM keys', () => {
    expect(isMonthKey('2026-12')).toBe(true);
    expect(isMonthKey('2026-13')).toBe(false);
  });
  it('returns inclusive calendar bounds', () => {
    expect(monthDateRange('2024-02')).toEqual({ first: '2024-02-01', last: '2024-02-29' });
  });
  it('formats a local date without UTC day shifting', () => {
    expect(localDateString(new Date(2026, 11, 1, 0, 5))).toBe('2026-12-01');
  });
  it('labels a month', () => expect(monthLabel('2026-12')).toMatch(/December.*2026/));
});
