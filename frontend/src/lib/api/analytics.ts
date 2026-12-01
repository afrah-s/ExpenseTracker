import { client } from "./client";

export type AnalyticsSummary = {
  totalSpend: number;
  totalIncome: number;
  netSavings: number;
  budgetUtilization: {
    target: number;
    spend: number;
    percentage: number;
  };
};

export type TrendData = {
  date: string;
  amount: number;
};

export type CategoryBreakdown = {
  category: string;
  amount: number;
  color: string;
};

export type AnalyticsPrediction = {
  currentSpend: number;
  runRateLimit: number;
  isOverProjected: boolean;
  projectedOverage: number;
};

export const getAnalyticsSummary = async (month?: string): Promise<AnalyticsSummary> => {
  const { data } = await client.get("/analytics/summary", { params: month ? { month } : undefined });
  const d = data.data || {};
  const totalSpend = d.totalSpend ?? d.totalExpense ?? 0;
  return {
    totalSpend,
    totalIncome: d.totalIncome ?? 0,
    netSavings: d.netSavings ?? 0,
    budgetUtilization: d.budgetUtilization ?? {
      target: d.activeBudget?.amount ?? 0,
      spend: totalSpend,
      percentage: d.budgetUtilizationPercentage ?? 0,
    },
  };
};

export const getAnalyticsTrends = async (period: "daily" | "monthly" = "daily", month?: string): Promise<{ trends: TrendData[], breakdown: CategoryBreakdown[] }> => {
  const { data } = await client.get("/analytics/trends", { params: { period, ...(month ? { month } : {}) } });
  const d = data.data;
  if (Array.isArray(d)) {
    return {
      trends: d
        .filter((item: any) => !item.type || item.type === "expense")
        .map((item: any) => ({ date: item.date, amount: item.amount ?? item.total ?? 0 })),
      breakdown: [],
    };
  }
  return {
    trends: (d?.trends || []).map((item: any) => ({
      date: item.date,
      amount: item.amount ?? item.total ?? 0,
    })),
    breakdown: d?.breakdown || [],
  };
};

export const getAnalyticsPrediction = async (month?: string): Promise<AnalyticsPrediction> => {
  const { data } = await client.get("/analytics/prediction", { params: month ? { month } : undefined });
  const d = data.data || {};
  return {
    currentSpend: d.currentSpend ?? d.spentSoFar ?? 0,
    runRateLimit: d.runRateLimit ?? d.monthlyBudget ?? 0,
    isOverProjected: d.isOverProjected ?? d.isProjectedToExceedBudget ?? false,
    projectedOverage: d.projectedOverage ?? d.projectedExceedAmount ?? 0,
  };
};
