import { AppError } from './appError';

/**
 * Single source of truth for "which month does a date belong to".
 *
 * All month boundaries are UTC. The frontend stores expense dates as
 * `new Date('YYYY-MM-DD').toISOString()` (UTC midnight), so a UTC month window
 * is the only one that always agrees with the calendar day the user picked,
 * regardless of the server's timezone.
 */
export const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Format a date as a UTC calendar day (YYYY-MM-DD). */
export const dateKey = (d: Date = new Date()): string =>
  `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;

/** Parse a date-only value as UTC midnight; never rely on server-local timezone. */
export const parseDateKey = (value: string): Date => {
  if (!DATE_ONLY_RE.test(value)) throw new AppError('Date must be in YYYY-MM-DD format', 400, 'INVALID_DATE');
  const date = new Date(`${value}T00:00:00.000Z`);
  if (dateKey(date) !== value) throw new AppError('Invalid calendar date', 400, 'INVALID_DATE');
  return date;
};

export const addUtcDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
};

export const monthKey = (d: Date = new Date()): string =>
  `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;

export function assertMonth(month: string): string {
  if (typeof month !== 'string' || !MONTH_RE.test(month)) {
    throw new AppError('Month must be in YYYY-MM format', 400, 'INVALID_MONTH');
  }
  return month;
}

/** [start, end) — end is the first instant of the following month. */
export function monthBounds(month: string): { start: Date; end: Date } {
  assertMonth(month);
  const [y, m] = month.split('-').map(Number);
  return { start: new Date(Date.UTC(y, m - 1, 1)), end: new Date(Date.UTC(y, m, 1)) };
}

export const daysInMonth = (month: string): number => {
  const { start, end } = monthBounds(month);
  return Math.round((end.getTime() - start.getTime()) / 86_400_000);
};

export type DateFilter = { $gte?: Date; $lt?: Date; $lte?: Date };

/**
 * Build a Mongo date filter from an optional month plus optional start/end.
 * A date-only `endDate` (YYYY-MM-DD) is inclusive of that whole day.
 * When several constraints are given they are intersected.
 */
export function buildDateFilter(opts: { month?: string; startDate?: string; endDate?: string }): DateFilter | undefined {
  let gte: Date | undefined;
  let lt: Date | undefined;
  let lte: Date | undefined;

  if (opts.month) {
    const b = monthBounds(opts.month);
    gte = b.start;
    lt = b.end;
  }
  if (opts.startDate) {
    const s = DATE_ONLY_RE.test(opts.startDate) ? parseDateKey(opts.startDate) : new Date(opts.startDate);
    if (!gte || s > gte) gte = s;
  }
  if (opts.endDate) {
    if (DATE_ONLY_RE.test(opts.endDate)) {
      const e = parseDateKey(opts.endDate);
      const next = new Date(Date.UTC(e.getUTCFullYear(), e.getUTCMonth(), e.getUTCDate() + 1));
      if (!lt || next < lt) lt = next;
    } else {
      const e = new Date(opts.endDate);
      if (lt && e >= lt) {
        /* month bound is tighter */
      } else {
        lte = e;
        lt = undefined;
      }
    }
  }

  if (!gte && !lt && !lte) return undefined;
  const f: DateFilter = {};
  if (gte) f.$gte = gte;
  if (lt) f.$lt = lt;
  if (lte) f.$lte = lte;
  return f;
}
