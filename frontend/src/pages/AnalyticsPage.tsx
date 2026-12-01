import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ComposedChart,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  AlertCircle,
  ArrowDownLeft,
  PieChart as PieChartIcon,
  Receipt,
  Target,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  getAnalyticsPrediction,
  getAnalyticsSummary,
  getAnalyticsTrends,
} from "../lib/api/analytics";
import { useSelectedMonth } from "../month/MonthContext";
import { MonthPicker } from "../month/MonthPicker";
import { monthLabel } from "../lib/month";
import { formatMoney } from "../lib/format";
import { apiErrorMessage } from "../lib/errors";
import { PageHeader } from "../components/shared/PageHeader";
import { StatCard } from "../components/shared/StatCard";
import { EmptyState, ErrorState, LoadingState } from "../components/shared/StateFeedback";
import { Button } from "../components/ui/button";

const OR = "#F97F0D";

const TOOLTIP_STYLE = {
  backgroundColor: "var(--popover)",
  color: "var(--popover-foreground)",
  border: "1px solid var(--border)",
  borderRadius: "10px",
  boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
};

export function AnalyticsPage() {
  const [period, setPeriod] = useState<"daily" | "monthly">("daily");
  const { month } = useSelectedMonth();

  const summaryQuery = useQuery({
    queryKey: ["analytics", "summary", month],
    queryFn: () => getAnalyticsSummary(month),
  });

  const trendsQuery = useQuery({
    queryKey: ["analytics", "trends", period, month],
    queryFn: () => getAnalyticsTrends(period, month),
  });

  const predictionQuery = useQuery({
    queryKey: ["analytics", "prediction", month],
    queryFn: () => getAnalyticsPrediction(month),
  });

  const summary = summaryQuery.data;
  const trendsData = trendsQuery.data;
  const prediction = predictionQuery.data;

  const { chartTrends, avgAmount, peakAmount } = useMemo(() => {
    const raw = trendsData?.trends || [];
    const byKey = new Map<string, number>();
    for (const item of raw) {
      byKey.set(String(item.date), (byKey.get(String(item.date)) || 0) + (item.amount || 0));
    }

    const [y, m] = month.split("-").map(Number);
    const series: Array<{ date: string; label: string; amount: number }> = [];

    if (period === "daily") {
      const daysInMonth = new Date(y, m, 0).getDate();
      for (let day = 1; day <= daysInMonth; day++) {
        const iso = `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        series.push({ date: iso, label: `${day}`, amount: byKey.get(iso) || 0 });
      }
    } else {
      for (let mi = 0; mi < 12; mi++) {
        const d = new Date(y, mi, 1);
        const ym = `${y}-${String(mi + 1).padStart(2, "0")}`;
        series.push({
          date: ym,
          label: d.toLocaleDateString("en-IN", { month: "short" }),
          amount: byKey.get(ym) || 0,
        });
      }
    }

    const total = series.reduce((s, p) => s + p.amount, 0);
    const nonZero = series.filter((p) => p.amount > 0);
    const avg = nonZero.length > 0 ? Math.round(total / series.length) : 0;
    const peak = series.reduce((max, p) => Math.max(max, p.amount), 0);
    return { chartTrends: series, avgAmount: avg, peakAmount: peak };
  }, [trendsData, period, month]);

  const isLoading =
    summaryQuery.isLoading || trendsQuery.isLoading || predictionQuery.isLoading;
  const isError = summaryQuery.isError || trendsQuery.isError || predictionQuery.isError;
  const retryAll = () => {
    summaryQuery.refetch();
    trendsQuery.refetch();
    predictionQuery.refetch();
  };

  const breakdown = trendsData?.breakdown || [];
  const hasTrendSpend = chartTrends.some((t) => t.amount > 0);
  const netSavings = summary?.netSavings ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description={`Visualize spending patterns and category breakdowns for ${monthLabel(month)}.`}
      />

      <MonthPicker />

      {isError ? (
        <ErrorState
          title="Could not load analytics"
          message={apiErrorMessage(
            summaryQuery.error || trendsQuery.error || predictionQuery.error,
            "Unable to fetch analytics right now."
          )}
          onRetry={retryAll}
        />
      ) : isLoading ? (
        <LoadingState message={`Loading ${monthLabel(month)} analytics...`} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Spend"
              value={formatMoney(summary?.totalSpend || 0)}
              tone={(summary?.totalSpend || 0) > 0 ? "danger" : "default"}
              icon={<Receipt className="h-4 w-4" aria-hidden="true" />}
              helper={monthLabel(month)}
            />
            <StatCard
              label="Total Income"
              value={`+${formatMoney(summary?.totalIncome || 0)}`}
              tone="success"
              icon={<ArrowDownLeft className="h-4 w-4" aria-hidden="true" />}
              helper="Income transactions"
            />
            <StatCard
              label="Net Cashflow"
              value={`${netSavings < 0 ? "−" : ""}${formatMoney(Math.abs(netSavings))}`}
              tone={netSavings >= 0 ? "success" : "danger"}
              icon={
                netSavings >= 0 ? (
                  <TrendingUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <TrendingDown className="h-4 w-4" aria-hidden="true" />
                )
              }
              helper="Income minus expenses"
            />
            <StatCard
              label="Budget Utilized"
              value={
                (summary?.budgetUtilization?.target ?? 0) > 0
                  ? `${summary?.budgetUtilization?.percentage.toFixed(0) || 0}%`
                  : "—"
              }
              icon={<Target className="h-4 w-4" aria-hidden="true" />}
              helper={
                (summary?.budgetUtilization?.target ?? 0) > 0
                  ? `Target: ${formatMoney(summary?.budgetUtilization?.target || 0)}`
                  : "No budget set"
              }
            />
          </div>

          {prediction?.isOverProjected && (
            <div
              role="status"
              className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 flex items-start gap-3"
            >
              <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-sm">
                <h2 className="font-semibold text-destructive">Spending Pace Warning</h2>
                <p className="text-foreground/90 mt-0.5">
                  At your current daily rate, spending is projected to exceed your monthly budget by{" "}
                  <span className="font-bold tabular-nums">
                    {formatMoney(prediction.projectedOverage)}
                  </span>
                  .
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border bg-card p-6 shadow-sm flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-base font-semibold">
                    {period === "daily" ? "Daily Spending Trend" : "Monthly Spending Trend"}
                  </h2>
                  {hasTrendSpend && (
                    <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                      Avg:{" "}
                      <span className="font-semibold text-primary">
                        {formatMoney(avgAmount, { decimals: false })}
                      </span>{" "}
                      · Peak:{" "}
                      <span className="font-semibold text-foreground">
                        {formatMoney(peakAmount, { decimals: false })}
                      </span>
                    </p>
                  )}
                </div>

                <div
                  className="inline-flex rounded-xl border p-1 bg-muted/40 text-xs"
                  role="group"
                  aria-label="Trend granularity"
                >
                  <button
                    type="button"
                    onClick={() => setPeriod("daily")}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      period === "daily"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Daily
                  </button>
                  <button
                    type="button"
                    onClick={() => setPeriod("monthly")}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      period === "monthly"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Monthly
                  </button>
                </div>
              </div>

              <div className="h-[300px] w-full">
                {hasTrendSpend ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={chartTrends}
                      margin={{ top: 10, right: 10, left: -12, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="analyticsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={OR} stopOpacity={0.35} />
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
                      />
                      <YAxis
                        tickFormatter={(val) => `₹${Math.round(val / 100)}`}
                        stroke="currentColor"
                        opacity={0.55}
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        formatter={(value: unknown) => [formatMoney(Number(value)), "Spent"]}
                        labelFormatter={(_label: unknown, payload: any) =>
                          payload?.[0]?.payload?.date || ""
                        }
                        contentStyle={TOOLTIP_STYLE}
                      />
                      {avgAmount > 0 && (
                        <ReferenceLine
                          y={avgAmount}
                          stroke={OR}
                          strokeDasharray="4 4"
                          strokeOpacity={0.5}
                        />
                      )}
                      <Area
                        type="monotone"
                        dataKey="amount"
                        fill="url(#analyticsAreaGrad)"
                        stroke={OR}
                        strokeWidth={2.5}
                        activeDot={{ r: 5, fill: OR }}
                      />
                      <Bar
                        dataKey="amount"
                        fill={OR}
                        fillOpacity={0.28}
                        radius={[4, 4, 0, 0]}
                        barSize={14}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyState
                    icon={<Receipt className="h-6 w-6" aria-hidden="true" />}
                    title="No trend data yet"
                    description={`Record expenses in ${monthLabel(month)} to see spending trends.`}
                    action={
                      <Link to="/expenses">
                        <Button type="button" variant="outline" size="sm">
                          Go to Expenses
                        </Button>
                      </Link>
                    }
                  />
                )}
              </div>
            </div>

            <div className="rounded-2xl border bg-card p-6 shadow-sm flex flex-col">
              <h2 className="text-base font-semibold mb-5">Spend by Category</h2>
              <div className="h-[300px] w-full">
                {breakdown.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={breakdown}
                        cx="50%"
                        cy="46%"
                        innerRadius={58}
                        outerRadius={96}
                        paddingAngle={4}
                        dataKey="amount"
                        nameKey="category"
                      >
                        {breakdown.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={entry.color || `hsl(${index * 45}, 70%, 50%)`}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: unknown) => formatMoney(Number(value))}
                        contentStyle={TOOLTIP_STYLE}
                      />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyState
                    icon={<PieChartIcon className="h-6 w-6" aria-hidden="true" />}
                    title="No category breakdown yet"
                    description={`Once you record expenses in ${monthLabel(month)}, category shares appear here.`}
                  />
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
