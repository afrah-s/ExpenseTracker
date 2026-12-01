import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { isMonthKey, localMonthKey } from "../lib/month";

const KEY = "spendtracker.selectedMonth";
type Ctx = { month: string; setMonth: (m: string) => void };
const MonthContext = createContext<Ctx | null>(null);

const initial = (): string => {
  try {
    const saved = window.sessionStorage.getItem(KEY);
    if (isMonthKey(saved)) return saved;
  } catch { /* storage unavailable — fall back to the current month */ }
  return localMonthKey();
};

/** One selected month for Wallet, Expenses, Budgets, Dashboard and Analytics, so they can never disagree. */
export function MonthProvider({ children }: { children: React.ReactNode }) {
  const [month, setMonthState] = useState(initial);
  const setMonth = useCallback((m: string) => {
    if (!isMonthKey(m)) return;
    setMonthState(m);
    try { window.sessionStorage.setItem(KEY, m); } catch { /* ignore */ }
  }, []);
  const value = useMemo(() => ({ month, setMonth }), [month, setMonth]);
  return <MonthContext.Provider value={value}>{children}</MonthContext.Provider>;
}

export function useSelectedMonth(): Ctx {
  const ctx = useContext(MonthContext);
  if (!ctx) throw new Error("useSelectedMonth must be used inside <MonthProvider>");
  return ctx;
}
