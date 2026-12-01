import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Pencil, Search, X, Repeat, Receipt } from "lucide-react";
import { getExpensesPage, deleteExpense } from "../lib/api/expenses";
import { useSelectedMonth } from "../month/MonthContext";
import { MonthPicker } from "../month/MonthPicker";
import { apiErrorMessage } from "../lib/errors";
import { monthDateRange, monthLabel } from "../lib/month";
import { formatMoney, formatPaymentMethod } from "../lib/format";
import type { Expense } from "../lib/api/expenses";
import { ExpenseModal } from "../components/expenses/ExpenseModal";
import { useToast } from "../components/shared/Toast";
import { PageHeader } from "../components/shared/PageHeader";
import { CategoryIcon } from "../components/shared/CategoryIcon";
import { ConfirmDialog } from "../components/shared/ConfirmDialog";
import { EmptyState, ErrorState, LoadingState } from "../components/shared/StateFeedback";
import { Button } from "../components/ui/button";

export function ExpensesPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | undefined>(undefined);
  const [repeatingExpense, setRepeatingExpense] = useState<Expense | undefined>(undefined);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "expense" | "income">("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const { month } = useSelectedMonth();
  const { first, last } = monthDateRange(month);

  const expensesQuery = useQuery({
    queryKey: ["expenses", month, dateFrom, dateTo],
    queryFn: () =>
      getExpensesPage({
        month,
        startDate: dateFrom || undefined,
        endDate: dateTo || undefined,
      }),
  });
  const data = expensesQuery.data;
  const expenses = useMemo(() => data?.expenses ?? [], [data]);

  const deleteMutation = useMutation({
    mutationFn: deleteExpense,
    onSuccess: () => {
      setDeletingExpense(null);
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      queryClient.invalidateQueries({ queryKey: ["rewards"] });
      queryClient.invalidateQueries({ queryKey: ["insights"] });
      toast("Transaction deleted.", "info");
    },
    onError: (e: unknown) => {
      setDeletingExpense(null);
      toast(apiErrorMessage(e, "Failed to delete transaction."), "error");
    },
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter((exp: Expense) => {
      const matchesSearch =
        !q ||
        exp.description?.toLowerCase().includes(q) ||
        exp.category?.name?.toLowerCase().includes(q);
      const matchesType =
        typeFilter === "all" || (exp.category?.type ?? "expense") === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [expenses, search, typeFilter]);

  const hasFilters = Boolean(search || dateFrom || dateTo || typeFilter !== "all");
  const clearFilters = () => {
    setSearch("");
    setDateFrom("");
    setDateTo("");
    setTypeFilter("all");
  };

  const openAdd = () => {
    setEditingExpense(undefined);
    setRepeatingExpense(undefined);
    setIsModalOpen(true);
  };
  const openEdit = (exp: Expense) => {
    setRepeatingExpense(undefined);
    setEditingExpense(exp);
    setIsModalOpen(true);
  };
  const openRepeat = (exp: Expense) => {
    setEditingExpense(undefined);
    setRepeatingExpense(exp);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expenses & Income"
        description="Track, search, edit, and repeat your monthly transactions."
        actions={
          <Button
            type="button"
            size="lg"
            onClick={openAdd}
            className="h-10 rounded-xl px-4 font-semibold shadow-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Transaction
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <MonthPicker />

        {data?.summary && !dateFrom && !dateTo && (
          <div className="rounded-xl border bg-card px-4 py-2.5 text-sm flex flex-wrap gap-x-6 gap-y-1 shadow-xs">
            <span>
              Spent in {monthLabel(month)}:{" "}
              <span className="font-semibold text-destructive tabular-nums">
                {formatMoney(data.summary.totalExpense)}
              </span>
            </span>
            <span>
              Income:{" "}
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {formatMoney(data.summary.totalIncome)}
              </span>
            </span>
          </div>
        )}
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="text"
            aria-label="Search transactions"
            placeholder="Search by description or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 h-10 rounded-xl border border-input bg-card text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="inline-flex rounded-xl border bg-card p-1 text-xs" role="group" aria-label="Filter by transaction type">
          {(
            [
              ["all", "All"],
              ["expense", "Expenses"],
              ["income", "Income"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setTypeFilter(value)}
              className={`h-8 px-3 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                typeFilter === value
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="date"
            aria-label="Filter from date"
            value={dateFrom}
            min={first}
            max={last}
            onChange={(e) => setDateFrom(e.target.value)}
            className="h-10 rounded-xl border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <span className="text-muted-foreground text-sm">to</span>
          <input
            type="date"
            aria-label="Filter to date"
            value={dateTo}
            min={first}
            max={last}
            onChange={(e) => setDateTo(e.target.value)}
            className="h-10 rounded-xl border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" /> Clear
          </button>
        )}
      </div>

      {/* Content */}
      {expensesQuery.isError ? (
        <ErrorState
          title="Could not load transactions"
          message={apiErrorMessage(expensesQuery.error, "Unable to fetch transactions right now.")}
          onRetry={() => expensesQuery.refetch()}
        />
      ) : expensesQuery.isLoading ? (
        <LoadingState message={`Loading ${monthLabel(month)} transactions...`} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-6 w-6" aria-hidden="true" />}
          title={hasFilters ? "No matching transactions" : `No transactions in ${monthLabel(month)}`}
          description={
            hasFilters
              ? "Try clearing or adjusting your search and date filters."
              : "Add your first expense or income transaction to track your spending."
          }
          action={
            hasFilters ? (
              <Button type="button" variant="outline" size="lg" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : (
              <Button type="button" size="lg" onClick={openAdd}>
                <Plus className="h-4 w-4" aria-hidden="true" /> Add Transaction
              </Button>
            )
          }
        />
      ) : (
        <div className="rounded-2xl border bg-card shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase tracking-wider text-muted-foreground bg-muted/40 border-b">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Date</th>
                  <th className="px-4 py-3.5 font-semibold">Description</th>
                  <th className="px-4 py-3.5 font-semibold">Category</th>
                  <th className="px-4 py-3.5 font-semibold">Method</th>
                  <th className="px-4 py-3.5 font-semibold text-right">Amount</th>
                  <th className="px-4 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((expense: Expense) => {
                  const isIncome = expense.category?.type === "income";
                  return (
                    <tr
                      key={expense._id}
                      className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap text-muted-foreground">
                        {new Date(expense.date).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-foreground">
                        {expense.description || (
                          <span className="text-muted-foreground italic">No description</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                            <CategoryIcon icon={expense.category?.icon} className="h-3.5 w-3.5" />
                          </span>
                          <span className="text-foreground/90">
                            {expense.category?.name || "Uncategorized"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-muted-foreground whitespace-nowrap">
                        {formatPaymentMethod(expense.paymentMethod)}
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-semibold tabular-nums whitespace-nowrap ${
                          isIncome
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-destructive"
                        }`}
                      >
                        {isIncome ? "+" : "−"}
                        {formatMoney(expense.amount)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openRepeat(expense)}
                            aria-label={`Repeat ${expense.description || expense.category?.name || "transaction"}`}
                            title="Repeat transaction"
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Repeat className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(expense)}
                            aria-label={`Edit ${expense.description || expense.category?.name || "transaction"}`}
                            title="Edit transaction"
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingExpense(expense)}
                            aria-label={`Delete ${expense.description || expense.category?.name || "transaction"}`}
                            title="Delete transaction"
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t text-xs text-muted-foreground bg-muted/20">
            Showing {filtered.length} of {expenses.length} transactions in {monthLabel(month)}
          </div>
        </div>
      )}

      <ExpenseModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingExpense(undefined);
          setRepeatingExpense(undefined);
        }}
        expense={editingExpense}
        repeatFrom={repeatingExpense}
      />

      <ConfirmDialog
        open={!!deletingExpense}
        variant="destructive"
        title="Delete transaction?"
        description={
          deletingExpense
            ? `Remove ${formatMoney(deletingExpense.amount)} (${
                deletingExpense.description || deletingExpense.category?.name || "Transaction"
              })? This will update your monthly spending and wallet balance.`
            : ""
        }
        confirmLabel="Delete"
        isPending={deleteMutation.isPending}
        onCancel={() => setDeletingExpense(null)}
        onConfirm={() => {
          if (deletingExpense) deleteMutation.mutate(deletingExpense._id);
        }}
      />
    </div>
  );
}
