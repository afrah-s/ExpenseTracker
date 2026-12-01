import { client } from "./client";
import type { Category } from "./categories";

export type Expense = {
  _id: string;
  amount: number;
  category: Category;
  date: string;
  paymentMethod: string;
  description: string;
};

export type CreateExpensePayload = {
  amount: number; // Will send integer (minor units)
  categoryId: string;
  date: string;
  paymentMethod: string;
  description?: string;
};

function normalizeExpense(raw: any): Expense {
  const populatedCat =
    raw.category ?? (typeof raw.categoryId === "object" && raw.categoryId !== null ? raw.categoryId : undefined);
  return {
    ...raw,
    category: populatedCat,
  };
}

export type ExpenseQuery = { month?: string; startDate?: string; endDate?: string; limit?: number };
export type ExpenseListResult = { expenses: Expense[]; summary: { totalExpense: number; totalIncome: number } | null };

/** Month-aware list. `summary` is computed by the server over the whole month, so it matches Wallet/Analytics. */
export const getExpensesPage = async (query: ExpenseQuery = {}): Promise<ExpenseListResult> => {
  const { data } = await client.get("/expenses", { params: { limit: 500, ...query } });
  const list = Array.isArray(data.data) ? data.data : data.data.expenses || [];
  return {
    expenses: list.map(normalizeExpense),
    summary: data.summary ? { totalExpense: data.summary.totalExpense ?? 0, totalIncome: data.summary.totalIncome ?? 0 } : null,
  };
};

export const getExpenses = async (query: ExpenseQuery = {}): Promise<Expense[]> => (await getExpensesPage(query)).expenses;

export const createExpense = async (payload: CreateExpensePayload): Promise<Expense> => {
  const { data } = await client.post("/expenses", payload);
  return normalizeExpense(data.data);
};

export const updateExpense = async ({ id, ...payload }: Partial<CreateExpensePayload> & { id: string }): Promise<Expense> => {
  const { data } = await client.patch(`/expenses/${id}`, payload);
  return normalizeExpense(data.data);
};

export const deleteExpense = async (id: string): Promise<void> => {
  await client.delete(`/expenses/${id}`);
};
