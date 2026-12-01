import { ChevronLeft, ChevronRight } from "lucide-react";
import { localMonthKey } from "../lib/month";
import { useSelectedMonth } from "./MonthContext";

function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function MonthPicker({ label = "Month" }: { label?: string }) {
  const { month, setMonth } = useSelectedMonth();
  const currentMonth = localMonthKey();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="text-sm font-medium text-muted-foreground mr-1" htmlFor="month-picker">
        {label}
      </label>
      <div className="inline-flex items-center rounded-xl border bg-card p-1 shadow-xs">
        <button
          type="button"
          onClick={() => setMonth(shiftMonth(month, -1))}
          aria-label="Previous month"
          title="Previous month"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <input
          id="month-picker"
          type="month"
          value={month}
          onChange={(e) => {
            if (e.target.value) setMonth(e.target.value);
          }}
          className="h-8 bg-transparent px-2 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
        />
        <button
          type="button"
          onClick={() => setMonth(shiftMonth(month, 1))}
          aria-label="Next month"
          title="Next month"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {month !== currentMonth && (
        <button
          type="button"
          onClick={() => setMonth(currentMonth)}
          className="h-9 rounded-xl border bg-card px-3 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          This month
        </button>
      )}
    </div>
  );
}
