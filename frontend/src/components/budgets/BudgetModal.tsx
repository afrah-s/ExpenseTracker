import { useEffect, useId, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, X } from "lucide-react";
import { getCategories } from "../../lib/api/categories";
import type { Category } from "../../lib/api/categories";
import { createBudget, updateBudget } from "../../lib/api/budgets";
import type { Budget } from "../../lib/api/budgets";
import { useToast } from "../shared/Toast";
import { useSelectedMonth } from "../../month/MonthContext";
import { localDateString, monthDateRange } from "../../lib/month";
import { categoryIconText } from "../../lib/format";
import { apiErrorMessage } from "../../lib/errors";
import { Button } from "../ui/button";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  budget?: Budget;
}

export function BudgetModal({ isOpen, onClose, budget }: Props) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { month } = useSelectedMonth();
  const isEdit = !!budget;

  const titleId = useId();
  const targetId = useId();
  const catId = useId();
  const periodId = useId();
  const startId = useId();
  const endId = useId();

  const getDates = (p: "monthly" | "semester") => {
    if (p === "monthly") {
      const { first, last } = monthDateRange(month);
      return { start: first, end: last };
    }
    const [y, m] = month.split("-").map(Number);
    const start = new Date(y, m - 1, 1);
    const end = new Date(y, m + 4, 0);
    return {
      start: localDateString(start),
      end: localDateString(end),
    };
  };

  const initDates = getDates("monthly");
  const [targetAmount, setTargetAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [period, setPeriod] = useState<"monthly" | "semester">("monthly");
  const [startDate, setStartDate] = useState(initDates.start);
  const [endDate, setEndDate] = useState(initDates.end);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setFormError(null);
    if (budget) {
      setTargetAmount((budget.targetAmount / 100).toFixed(2));
      setCategoryId(budget.category?._id ?? "");
      setPeriod(budget.period);
      setStartDate(budget.startDate.split("T")[0]);
      setEndDate(budget.endDate.split("T")[0]);
    } else {
      setTargetAmount("");
      setCategoryId("");
      setPeriod("monthly");
      const dates = getDates("monthly");
      setStartDate(dates.start);
      setEndDate(dates.end);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [budget, isOpen, month]);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    enabled: isOpen,
  });

  const budgetCategories = [
    ...new Map(
      categories
        .filter((cat: Category) => cat.type === "expense")
        .map((cat: Category) => [cat.name.trim().toLowerCase(), cat])
    ).values(),
  ];

  const createMutation = useMutation({
    mutationFn: createBudget,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      toast("Budget created.");
      onClose();
    },
    onError: (e: unknown) => {
      const msg = apiErrorMessage(e, "Failed to create budget.");
      setFormError(msg);
      toast(msg, "error");
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateBudget,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      toast("Budget updated.");
      onClose();
    },
    onError: (e: unknown) => {
      const msg = apiErrorMessage(e, "Failed to update budget.");
      setFormError(msg);
      toast(msg, "error");
    },
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isPending) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isPending, onClose]);

  if (!isOpen) return null;

  const handlePeriodChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedPeriod = e.target.value as "monthly" | "semester";
    setPeriod(selectedPeriod);
    const dates = getDates(selectedPeriod);
    setStartDate(dates.start);
    setEndDate(dates.end);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsedPaise = Math.round(parseFloat(targetAmount) * 100);
    if (!Number.isFinite(parsedPaise) || parsedPaise <= 0) {
      setFormError("Target amount must be greater than ₹0.00.");
      return;
    }
    if (new Date(endDate) <= new Date(startDate)) {
      setFormError("End date must be after start date.");
      return;
    }

    const payload = {
      targetAmount: parsedPaise,
      period,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      categoryId: categoryId === "" ? undefined : categoryId,
    };

    if (isEdit && budget) {
      updateMutation.mutate({ id: budget._id, ...payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const inputCls =
    "w-full flex h-10 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      onClick={() => {
        if (!isPending) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="bg-card w-full max-w-md p-6 rounded-2xl shadow-2xl relative border max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          aria-label="Close dialog"
          className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <h2 id={titleId} className="text-xl font-bold mb-1">
          {isEdit ? "Edit Budget" : "Create Budget"}
        </h2>
        <p className="text-xs text-muted-foreground mb-5">
          Set a spending limit for a category or across all categories.
        </p>

        {formError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive flex items-start gap-2"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor={targetId} className="block text-sm font-medium mb-1.5">
              Target Limit (₹)
            </label>
            <input
              id={targetId}
              type="number"
              min="0.01"
              step="0.01"
              required
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              className={inputCls}
              placeholder="0.00"
            />
          </div>

          <div>
            <label htmlFor={catId} className="block text-sm font-medium mb-1.5">
              Category
            </label>
            <select
              id={catId}
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={inputCls}
            >
              <option value="">Overall Budget (All Categories)</option>
              {budgetCategories.map((cat: Category) => (
                <option key={cat._id} value={cat._id}>
                  {categoryIconText(cat.icon)} {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={periodId} className="block text-sm font-medium mb-1.5">
              Period
            </label>
            <select
              id={periodId}
              value={period}
              onChange={handlePeriodChange}
              className={inputCls}
            >
              <option value="monthly">Monthly</option>
              <option value="semester">Semester</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor={startId} className="block text-sm font-medium mb-1.5">
                Start Date
              </label>
              <input
                id={startId}
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor={endId} className="block text-sm font-medium mb-1.5">
                End Date
              </label>
              <input
                id={endId}
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={isPending}
              onClick={onClose}
              className="h-10 px-4"
            >
              Cancel
            </Button>
            <Button type="submit" size="lg" disabled={isPending} className="h-10 px-4 font-semibold">
              {isPending ? "Saving..." : isEdit ? "Save Changes" : "Save Budget"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
