/** Month helpers shared by every page so they all talk about the same YYYY-MM. */
const pad = (n: number) => String(n).padStart(2, "0");

export const localMonthKey = (d: Date = new Date()): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;

/** YYYY-MM-DD of the user's local calendar day (NOT toISOString, which is UTC and can be a day off). */
export const localDateString = (d: Date = new Date()): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const isMonthKey = (v: unknown): v is string => typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);

export const monthLabel = (month: string): string => {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
};

/** First and last calendar day of a month as YYYY-MM-DD (used as min/max of date inputs). */
export const monthDateRange = (month: string): { first: string; last: string } => {
  const [y, m] = month.split("-").map(Number);
  return { first: `${y}-${pad(m)}-01`, last: `${y}-${pad(m)}-${pad(new Date(y, m, 0).getDate())}` };
};
