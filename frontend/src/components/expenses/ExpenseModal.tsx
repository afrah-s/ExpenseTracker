import { useEffect, useId, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Repeat, X } from "lucide-react";
import { getCategories } from "../../lib/api/categories";
import type { Category } from "../../lib/api/categories";
import { createExpense, getExpenses, updateExpense } from "../../lib/api/expenses";
import type { Expense } from "../../lib/api/expenses";
import { useToast } from "../shared/Toast";
import { useSelectedMonth } from "../../month/MonthContext";
import { apiErrorCode, apiErrorMessage } from "../../lib/errors";
import { localDateString, localMonthKey, monthDateRange } from "../../lib/month";
import { categoryIconText, formatMoney } from "../../lib/format";
import { CategoryIcon } from "../shared/CategoryIcon";
import { Button } from "../ui/button";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  expense?: Expense;
  repeatFrom?: Expense;
}

export function ExpenseModal({ isOpen, onClose, expense, repeatFrom }: Props) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const isEdit = !!expense;
  const { month } = useSelectedMonth();
  const titleId = useId();
  const amountId = useId();
  const categorySelectId = useId();
  const dateId = useId();
  const methodId = useId();
  const descId = useId();

  const defaultDate = () =>
    month === localMonthKey() ? localDateString() : monthDateRange(month).first;

  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(defaultDate());
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<{ message: string; code?: string } | null>(null);

  useEffect(() => {
    const today = defaultDate();
    setFormError(null);
    if (expense) {
      setAmount((expense.amount / 100).toFixed(2));
      setCategoryId(expense.category?._id ?? "");
      setDate(expense.date.split("T")[0]);
      setPaymentMethod((expense.paymentMethod || "upi").toLowerCase());
      setDescription(expense.description || "");
    } else if (repeatFrom) {
      setAmount((repeatFrom.amount / 100).toFixed(2));
      setCategoryId(repeatFrom.category?._id ?? "");
      setDate(today);
      setPaymentMethod((repeatFrom.paymentMethod || "upi").toLowerCase());
      setDescription(repeatFrom.description || "");
    } else {
      setAmount("");
      setCategoryId("");
      setDate(today);
      setPaymentMethod("upi");
      setDescription("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expense, repeatFrom, isOpen, month]);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    enabled: isOpen,
  });

  const { expenseCategories, incomeCategories } = useMemo(() => {
    const dedup = (list: Category[]) =>
      Array.from(
        new Map(list.map((c) => [`${c.type}:${c.name.trim().toLowerCase()}`, c])).values()
      );
    return {
      expenseCategories: dedup(categories.filter((c) => c.type === "expense")),
      incomeCategories: dedup(categories.filter((c) => c.type === "income")),
    };
  }, [categories]);

  const { data: recentExpenses = [] } = useQuery({
    queryKey: ["expenses", "recent"],
    queryFn: () => getExpenses({ limit: 100 }),
    enabled: isOpen && !isEdit,
  });

  const quickRepeatItems = useMemo(() => {
    const seen = new Set<string>();
    const items: Expense[] = [];
    for (const item of recentExpenses) {
      const key = `${item.category?._id || ""}-${item.amount}-${item.description || ""}`;
      if (!seen.has(key)) {
        seen.add(key);
        items.push(item);
        if (items.length >= 4) break;
      }
    }
    return items;
  }, [recentExpenses]);

  const applyRepeat = (item: Expense) => {
    setFormError(null);
    setAmount((item.amount / 100).toFixed(2));
    setCategoryId(item.category?._id ?? "");
    setPaymentMethod((item.paymentMethod || "upi").toLowerCase());
    setDescription(item.description || "");
    setDate(defaultDate());
  };

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["expenses"] });
    queryClient.invalidateQueries({ queryKey: ["wallet"] });
    queryClient.invalidateQueries({ queryKey: ["budgets"] });
    queryClient.invalidateQueries({ queryKey: ["analytics"] });
    queryClient.invalidateQueries({ queryKey: ["rewards"] });
    queryClient.invalidateQueries({ queryKey: ["insights"] });
  };

  const createMutation = useMutation({
    mutationFn: createExpense,
    onSuccess: () => {
      invalidateAll();
      toast("Transaction added.");
      onClose();
    },
    onError: (e: unknown) => {
      const message = apiErrorMessage(e, "Failed to add transaction.");
      setFormError({ message, code: apiErrorCode(e) });
      toast(message, "error");
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateExpense,
    onSuccess: () => {
      invalidateAll();
      toast("Transaction updated.");
      onClose();
    },
    onError: (e: unknown) => {
      const message = apiErrorMessage(e, "Failed to update transaction.");
      setFormError({ message, code: apiErrorCode(e) });
      toast(message, "error");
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsedPaise = Math.round(parseFloat(amount) * 100);
    if (!Number.isFinite(parsedPaise) || parsedPaise <= 0) {
      setFormError({ message: "Please enter an amount greater than ₹0.00." });
      return;
    }
    if (!categoryId) {
      setFormError({ message: "Please choose a category." });
      return;
    }
    const payload = {
      amount: parsedPaise,
      categoryId,
      date: new Date(date).toISOString(),
      paymentMethod,
      description: description.trim() || undefined,
    };
    if (isEdit && expense) {
      updateMutation.mutate({ id: expense._id, ...payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const inputCls =
    "w-full flex h-10 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  const showWalletShortcut =
    formError?.code === "WALLET_ALLOWANCE_REQUIRED" ||
    formError?.code === "INSUFFICIENT_WALLET_BALANCE" ||
    formError?.code === "WALLET_MONTH_FINALIZED";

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
          {isEdit ? "Edit Transaction" : repeatFrom ? "Repeat Transaction" : "Add Transaction"}
        </h2>
        <p className="text-xs text-muted-foreground mb-4">
          Expense categories subtract from your monthly wallet; income categories add to it.
        </p>

        {!isEdit && quickRepeatItems.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-2">
              <Repeat className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>Quick repeat</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {quickRepeatItems.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => applyRepeat(item)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-xs bg-muted/50 hover:bg-primary/10 hover:border-primary/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <CategoryIcon icon={item.category?.icon} className="h-3.5 w-3.5 text-primary" />
                  <span className="max-w-[110px] truncate">
                    {item.description || item.category?.name || "Expense"}
                  </span>
                  <span className="font-semibold text-primary tabular-nums">
                    {formatMoney(item.amount, { decimals: false })}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {formError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive space-y-1.5"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{formError.message}</span>
            </div>
            {showWalletShortcut && (
              <div>
                <Link
                  to="/wallet"
                  onClick={onClose}
                  className="text-xs font-semibold underline hover:opacity-80"
                >
                  Go to Wallet & Savings →
                </Link>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor={amountId} className="block text-sm font-medium mb-1.5">
              Amount (₹)
            </label>
            <input
              id={amountId}
              type="number"
              min="0.01"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={inputCls}
              placeholder="0.00"
            />
          </div>

          <div>
            <label htmlFor={categorySelectId} className="block text-sm font-medium mb-1.5">
              Category
            </label>
            <select
              id={categorySelectId}
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={inputCls}
            >
              <option value="" disabled>
                Select category
              </option>
              {expenseCategories.length > 0 && (
                <optgroup label="Expenses (subtracts from Wallet)">
                  {expenseCategories.map((cat: Category) => (
                    <option key={cat._id} value={cat._id}>
                      {categoryIconText(cat.icon)} {cat.name}
                    </option>
                  ))}
                </optgroup>
              )}
              {incomeCategories.length > 0 && (
                <optgroup label="Income (adds to Wallet)">
                  {incomeCategories.map((cat: Category) => (
                    <option key={cat._id} value={cat._id}>
                      {categoryIconText(cat.icon)} {cat.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor={dateId} className="block text-sm font-medium mb-1.5">
                Date
              </label>
              <input
                id={dateId}
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor={methodId} className="block text-sm font-medium mb-1.5">
                Payment Method
              </label>
              <select
                id={methodId}
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className={inputCls}
              >
                <option value="upi">UPI</option>
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="bank_transfer">Net Banking</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor={descId} className="block text-sm font-medium mb-1.5">
              Description <span className="text-muted-foreground font-normal">(optional)</span>
            </label>
            <input
              id={descId}
              type="text"
              maxLength={255}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputCls}
              placeholder="e.g. Lunch at canteen"
            />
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
              {isPending ? (isEdit ? "Saving..." : "Adding...") : isEdit ? "Save Changes" : "Add Transaction"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
