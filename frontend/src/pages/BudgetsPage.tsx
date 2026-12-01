import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Target, Trash2, TrendingUp, Pencil } from "lucide-react";
import { getBudgets, deleteBudget } from "../lib/api/budgets";
import type { Budget } from "../lib/api/budgets";
import { BudgetModal } from "../components/budgets/BudgetModal";
import { useToast } from "../components/shared/Toast";
import { useSelectedMonth } from "../month/MonthContext";
import { MonthPicker } from "../month/MonthPicker";
import { monthLabel } from "../lib/month";
import { formatMoney } from "../lib/format";
import { apiErrorMessage } from "../lib/errors";
import { PageHeader } from "../components/shared/PageHeader";
import { CategoryIcon } from "../components/shared/CategoryIcon";
import { ConfirmDialog } from "../components/shared/ConfirmDialog";
import { EmptyState, ErrorState, LoadingState } from "../components/shared/StateFeedback";
import { Button } from "../components/ui/button";

export function BudgetsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | undefined>(undefined);
  const [deletingBudget, setDeletingBudget] = useState<Budget | null>(null);

  const { month } = useSelectedMonth();
  const budgetsQuery = useQuery({
    queryKey: ["budgets", month],
    queryFn: () => getBudgets(month),
  });
  const budgets = budgetsQuery.data ?? [];

  const deleteMutation = useMutation({
    mutationFn: deleteBudget,
    onSuccess: () => {
      setDeletingBudget(null);
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      toast("Budget deleted.", "info");
    },
    onError: (e: unknown) => {
      setDeletingBudget(null);
      toast(apiErrorMessage(e, "Failed to delete budget."), "error");
    },
  });

  const openAdd = () => {
    setEditingBudget(undefined);
    setIsModalOpen(true);
  };
  const openEdit = (b: Budget) => {
    setEditingBudget(b);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Budgets"
        description="Set spending limits and monitor how much room you have left."
        actions={
          <Button
            type="button"
            size="lg"
            onClick={openAdd}
            className="h-10 rounded-xl px-4 font-semibold shadow-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Budget
          </Button>
        }
      />

      <MonthPicker />

      {budgetsQuery.isError ? (
        <ErrorState
          title="Could not load budgets"
          message={apiErrorMessage(budgetsQuery.error, "Unable to fetch budgets right now.")}
          onRetry={() => budgetsQuery.refetch()}
        />
      ) : budgetsQuery.isLoading ? (
        <LoadingState message={`Loading ${monthLabel(month)} budgets...`} />
      ) : budgets.length === 0 ? (
        <EmptyState
          icon={<Target className="h-6 w-6" aria-hidden="true" />}
          title={`No budgets for ${monthLabel(month)}`}
          description="Create an overall budget or category spending limit to track your progress."
          action={
            <Button type="button" size="lg" onClick={openAdd}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Create Budget
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {budgets.map((budget: Budget) => {
            const spend = budget.currentSpend || 0;
            const rawPct = budget.targetAmount > 0 ? (spend / budget.targetAmount) * 100 : 0;
            const barWidth = Math.min(rawPct, 100);
            const remaining = budget.targetAmount - spend;
            const isOverBudget = spend > budget.targetAmount;
            const isWarning = rawPct >= 75 && !isOverBudget;
            const title = budget.category ? budget.category.name : "Overall Budget";

            return (
              <div key={budget._id} className="bg-card border rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-start gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      {budget.category ? (
                        <CategoryIcon icon={budget.category.icon} className="h-5 w-5" />
                      ) : (
                        <Target className="h-5 w-5" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-base truncate">{title}</h3>
                      <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                        <span className="px-2 py-0.5 bg-muted rounded-md capitalize font-medium">
                          {budget.period}
                        </span>
                        <span>
                          {new Date(budget.startDate).toLocaleDateString()} –{" "}
                          {new Date(budget.endDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(budget)}
                      aria-label={`Edit ${title}`}
                      title="Edit budget"
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingBudget(budget)}
                      aria-label={`Delete ${title}`}
                      title="Delete budget"
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-baseline text-sm font-medium gap-2">
                    <span className="tabular-nums">
                      {formatMoney(spend)} spent in {monthLabel(month)}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      of {formatMoney(budget.targetAmount)}
                    </span>
                  </div>
                  <div
                    className="w-full bg-secondary h-2.5 rounded-full overflow-hidden"
                    role="progressbar"
                    aria-valuenow={Math.min(Math.round(rawPct), 100)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${title} usage`}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${barWidth}%`,
                        backgroundColor: isOverBudget
                          ? "var(--destructive)"
                          : isWarning
                            ? "#f59e0b"
                            : "var(--primary)",
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs pt-0.5">
                    <span className="inline-flex items-center gap-1 text-muted-foreground tabular-nums">
                      <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                      {rawPct.toFixed(0)}% used
                    </span>
                    {isOverBudget ? (
                      <span className="text-destructive font-semibold tabular-nums">
                        Over by {formatMoney(Math.abs(remaining))}
                      </span>
                    ) : (
                      <span
                        className={`font-medium tabular-nums ${
                          isWarning ? "text-amber-500" : "text-muted-foreground"
                        }`}
                      >
                        {formatMoney(remaining)} left
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <BudgetModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBudget(undefined);
        }}
        budget={editingBudget}
      />

      <ConfirmDialog
        open={!!deletingBudget}
        variant="destructive"
        title="Delete budget?"
        description={
          deletingBudget
            ? `Delete the ${
                deletingBudget.category ? deletingBudget.category.name : "Overall"
              } budget (${formatMoney(deletingBudget.targetAmount)})? Your recorded transactions will not be affected.`
            : ""
        }
        confirmLabel="Delete"
        isPending={deleteMutation.isPending}
        onCancel={() => setDeletingBudget(null)}
        onConfirm={() => {
          if (deletingBudget) deleteMutation.mutate(deletingBudget._id);
        }}
      />
    </div>
  );
}
