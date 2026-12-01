import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import {
  Receipt,
  Wallet,
  Target,
  Flame,
  Plus,
  ArrowUpRight,
} from "lucide-react";
import { getAnalyticsSummary, getAnalyticsTrends } from "../lib/api/analytics";
import { getStreak } from "../lib/api/rewards";
import { getExpenses } from "../lib/api/expenses";
import { getWallet } from "../lib/api/wallet";
import type { AnalyticsSummary } from "../lib/api/analytics";
import type { StreakData } from "../lib/api/rewards";
import type { Expense } from "../lib/api/expenses";
import { ExpenseModal } from "../components/expenses/ExpenseModal";
import { useSelectedMonth } from "../month/MonthContext";
import { MonthPicker } from "../month/MonthPicker";
import { monthLabel } from "../lib/month";
import { formatMoney } from "../lib/format";
import { PageHeader } from "../components/shared/PageHeader";
import { StatCard } from "../components/shared/StatCard";
import { CategoryIcon } from "../components/shared/CategoryIcon";
import { EmptyState, ErrorState, LoadingState } from "../components/shared/StateFeedback";
import { Button } from "../components/ui/button";

const OR = "#F97F0D";

export function DashboardPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { month } = useSelectedMonth();

  const summaryQuery = useQuery<AnalyticsSummary>({
    queryKey: ["analytics", "summary", month],
    queryFn: () => getAnalyticsSummary(month),
  });
  const walletQuery = useQuery({
    queryKey: ["wallet", month],
    queryFn: () => getWallet(month),
  });
  const streakQuery = useQuery<StreakData>({
    queryKey: ["rewards", "streak"],
    queryFn: getStreak,
  });
  const trendsQuery = useQuery({
    queryKey: ["analytics", "trends", "daily", month],
    queryFn: () => getAnalyticsTrends("daily", month),
  });
  const expensesQuery = useQuery<Expense[]>({
    queryKey: ["expenses", month],
    queryFn: () => getExpenses({ month }),
  });

  const summary = summaryQuery.data;
  const wallet = walletQuery.data;
  const streak = streakQuery.data;
  const trendsData = trendsQuery.data;
  const expenses = expensesQuery.data ?? [];

  const { trends, total14d, avg14d } = useMemo(() => {
    const byDate = new Map<string, number>();
    for (const t of trendsData?.trends || []) {
      const key = String(t.date).slice(0, 10);
      byDate.set(key, (byDate.get(key) || 0) + (t.amount || 0));
    }

    const days: Array<{ date: string; label: string; amount: number }> = [];
    const [y, m] = month.split("-").map(Number);
    const monthEnd = new Date(y, m, 0);
    const now = new Date();
    const today =
      now < monthEnd && now.getFullYear() === y && now.getMonth() === m - 1 ? now : monthEnd;
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      days.push({
        date: iso,
        label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        amount: byDate.get(iso) || 0,
      });
    }

    const sum = days.reduce((acc, d) => acc + d.amount, 0);
    return { trends: days, total14d: sum, avg14d: Math.round(sum / 14) };
  }, [trendsData, month]);

  const recentExpenses = useMemo(
    () =>
      expenses
        .filter((exp) => exp.category?.type === "expense")
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5),
    [expenses]
  );

  const isInitialLoading = summaryQuery.isLoading || walletQuery.isLoading;
  const hasError = summaryQuery.isError || walletQuery.isError || trendsQuery.isError;
  const refetchAll = () => {
    summaryQuery.refetch();
    walletQuery.refetch();
    trendsQuery.refetch();
    expensesQuery.refetch();
    streakQuery.refetch();
  };

  const budgetPct = summary?.budgetUtilization?.percentage ?? 0;
  const budgetTarget = summary?.budgetUtilization?.target ?? 0;
  const currentStreak = streak?.currentStreak ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={`Financial overview for ${monthLabel(month)}.`}
        actions={
          <Button
            type="button"
            size="lg"
            onClick={() => setIsModalOpen(true)}
            className="h-10 rounded-xl px-4 font-semibold shadow-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Expense
          </Button>
        }
      />

      <MonthPicker />

      {hasError ? (
        <ErrorState
          title="Could not load dashboard"
          message="There was a problem fetching your monthly overview. Check your connection and try again."
          onRetry={refetchAll}
        />
      ) : isInitialLoading ? (
        <LoadingState message={`Loading ${monthLabel(month)} overview...`} />
      ) : (
        <>
          {/* Stat Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Spend"
              value={formatMoney(summary?.totalSpend ?? 0)}
              icon={<Receipt className="h-4 w-4" aria-hidden="true" />}
              helper={
                (summary?.totalIncome ?? 0) > 0
                  ? `Income: ${formatMoney(summary?.totalIncome ?? 0)}`
                  : monthLabel(month)
              }
            />

            <StatCard
              label="Wallet Available"
              value={formatMoney(wallet?.walletBalance ?? 0)}
              tone={(wallet?.walletBalance ?? 0) > 0 ? "primary" : "default"}
              icon={<Wallet className="h-4 w-4" aria-hidden="true" />}
              helper={
                <Link
                  to="/wallet"
                  className="inline-flex items-center gap-1 text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                >
                  {wallet?.finalized
                    ? "Month finalized"
                    : wallet?.allowanceConfirmed
                      ? "Manage wallet"
                      : "Confirm allowance"}
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              }
            />

            <div className="rounded-2xl border bg-card p-5 shadow-sm flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Budget Used
                </span>
                <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Target className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <div className="text-2xl font-bold tracking-tight tabular-nums">
                {budgetTarget > 0 ? `${budgetPct.toFixed(0)}%` : "—"}
              </div>
              {budgetTarget > 0 ? (
                <div className="space-y-1.5">
                  <div
                    className="w-full h-1.5 rounded-full bg-muted overflow-hidden"
                    role="progressbar"
                    aria-valuenow={Math.min(Math.round(budgetPct), 100)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Budget utilization"
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(budgetPct, 100)}%`,
                        backgroundColor: budgetPct > 90 ? "var(--destructive)" : "var(--primary)",
                      }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground tabular-nums">
                    Target: {formatMoney(budgetTarget)}
                  </div>
                </div>
              ) : (
                <Link
                  to="/budgets"
                  className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                >
                  Set a monthly budget <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              )}
            </div>

            <StatCard
              label="Save Streak"
              value={`${currentStreak} ${currentStreak === 1 ? "day" : "days"}`}
              icon={<Flame className="h-4 w-4" aria-hidden="true" />}
              helper={
                streak?.todayLogged
                  ? "Logged today — streak active"
                  : "Log a transaction today to keep it going"
              }
            />
          </div>

          {/* Chart + Recent Expenses */}
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3 rounded-2xl border bg-card p-6 shadow-sm flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    Daily Spending — 14-Day Window
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                    Total:{" "}
                    <span className="font-semibold text-foreground">
                      {formatMoney(total14d, { decimals: false })}
                    </span>{" "}
                    · Avg:{" "}
                    <span className="font-semibold text-primary">
                      {formatMoney(avg14d, { decimals: false })}/day
                    </span>
                  </p>
                </div>
                <Link
                  to="/analytics"
                  className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-0.5"
                >
                  Full analytics <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
              <div className="h-[240px] w-full">
                {total14d > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trends} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                      <defs>
                        <linearGradient id="dashSpendGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={OR} stopOpacity={0.38} />
                          <stop offset="95%" stopColor={OR} stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="currentColor"
                        opacity={0.08}
                      />
                      <XAxis
                        dataKey="label"
                        stroke="currentColor"
                        opacity={0.55}
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        interval={2}
                      />
                      <YAxis
                        tickFormatter={(v) => `₹${Math.round(v / 100)}`}
                        stroke="currentColor"
                        opacity={0.55}
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        formatter={(v: unknown) => [formatMoney(Number(v)), "Spent"]}
                        contentStyle={{
                          backgroundColor: "var(--popover)",
                          color: "var(--popover-foreground)",
                          border: "1px solid var(--border)",
                          borderRadius: "10px",
                          boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
                        }}
                      />
                      {avg14d > 0 && (
                        <ReferenceLine
                          y={avg14d}
                          stroke={OR}
                          strokeDasharray="4 4"
                          strokeOpacity={0.55}
                        />
                      )}
                      <Area
                        type="monotone"
                        dataKey="amount"
                        stroke={OR}
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#dashSpendGrad)"
                        activeDot={{ r: 5, fill: OR, strokeWidth: 2, stroke: "#fff" }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyState
                    icon={<Receipt className="h-6 w-6" aria-hidden="true" />}
                    title="No spending in this window"
                    description="Add an expense to see your 14-day daily trend."
                    action={
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsModalOpen(true)}
                      >
                        Add Expense
                      </Button>
                    }
                  />
                )}
              </div>
            </div>

            <div className="lg:col-span-2 rounded-2xl border bg-card p-6 shadow-sm flex flex-col">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-base font-semibold text-foreground">Recent Expenses</h2>
                <Link
                  to="/expenses"
                  className="text-xs font-semibold text-primary inline-flex items-center gap-0.5 hover:underline"
                >
                  View all <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
              <div className="flex-1 space-y-3.5">
                {recentExpenses.length === 0 ? (
                  <EmptyState
                    icon={<Receipt className="h-6 w-6" aria-hidden="true" />}
                    title="No expenses yet"
                    description={`No expenses recorded in ${monthLabel(month)}.`}
                  />
                ) : (
                  recentExpenses.map((exp) => (
                    <div key={exp._id} className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <CategoryIcon icon={exp.category?.icon} className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">
                          {exp.description || exp.category?.name || "Expense"}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {exp.category?.name ? `${exp.category.name} · ` : ""}
                          {new Date(exp.date).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-sm font-semibold shrink-0 tabular-nums text-destructive">
                        −{formatMoney(exp.amount)}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}

      <ExpenseModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
