import { client } from "./client";
import type { Category } from "./categories";

export type Budget = {
  _id: string;
  targetAmount: number;
  period: "monthly" | "semester";
  startDate: string;
  endDate: string;
  category: Category | null; // null means overall budget
  currentSpend: number; // This might be computed on the backend, or we get it from Analytics
};

export type CreateBudgetPayload = {
  targetAmount: number;
  period: "monthly" | "semester";
  startDate: string;
  endDate: string;
  categoryId?: string;
};

function normalizeBudget(raw: any): Budget {
  const populatedCat =
    raw.category ??
    (typeof raw.categoryId === "object" && raw.categoryId !== null ? raw.categoryId : null);
  return {
    ...raw,
    targetAmount: raw.targetAmount ?? raw.amount ?? 0,
    currentSpend: raw.currentSpend ?? raw.spent ?? 0,
    category: populatedCat,
  };
}

export const getBudgets = async (month?: string): Promise<Budget[]> => {
  const { data } = await client.get("/budgets", { params: month ? { month } : undefined });
  const list = Array.isArray(data.data) ? data.data : data.data.budgets || [];
  return list.map(normalizeBudget);
};

export const createBudget = async (payload: CreateBudgetPayload): Promise<Budget> => {
  const { targetAmount, ...rest } = payload;
  const { data } = await client.post("/budgets", {
    ...rest,
    amount: targetAmount,
  });
  return normalizeBudget(data.data);
};

export const updateBudget = async ({ id, ...payload }: Partial<CreateBudgetPayload> & { id: string }): Promise<Budget> => {
  const { targetAmount, ...rest } = payload;
  const body: Record<string, unknown> = { ...rest };
  if (targetAmount !== undefined) {
    body.amount = targetAmount;
  }
  const { data } = await client.patch(`/budgets/${id}`, body);
  return normalizeBudget(data.data);
};

export const deleteBudget = async (id: string): Promise<void> => {
  await client.delete(`/budgets/${id}`);
};
