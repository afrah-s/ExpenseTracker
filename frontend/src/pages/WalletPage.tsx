import { useId, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Coins,
  Lock,
  PiggyBank,
  PlusCircle,
  Receipt,
  Target,
  Unlock,
  Wallet,
} from "lucide-react";
import {
  addWalletMoney,
  finalizeWallet,
  getWallet,
  reopenWallet,
  setAllowance,
  setSavingsGoal,
} from "../lib/api/wallet";
import { createReminder } from "../lib/api/reminders";
import { apiErrorMessage } from "../lib/errors";
import { formatMoney } from "../lib/format";
import { monthLabel } from "../lib/month";
import { useSelectedMonth } from "../month/MonthContext";
import { MonthPicker } from "../month/MonthPicker";
import { PageHeader } from "../components/shared/PageHeader";
import { StatCard } from "../components/shared/StatCard";
import { ConfirmDialog } from "../components/shared/ConfirmDialog";
import { ErrorState, LoadingState } from "../components/shared/StateFeedback";
import { useToast } from "../components/shared/Toast";
import { Button } from "../components/ui/button";

const TYPE_LABEL = {
  month_end_transfer: "Moved from Wallet at month end",
  reopen_reversal: "Returned to Wallet (month reopened)",
  direct_deposit: "Added directly to Savings",
} as const;

export function WalletPage() {
  const { month } = useSelectedMonth();
  const qc = useQueryClient();
  const { toast } = useToast();

  const [goal, setGoal] = useState("");
  const [allowanceInput, setAllowanceInput] = useState("");
  const [extraAmount, setExtraAmount] = useState("");
  const [extraDestination, setExtraDestination] = useState<"wallet" | "savings">("wallet");
  const [feedback, setFeedback] = useState<{ text: string; tone: "success" | "error" | "info" } | null>(null);
  const [confirmAction, setConfirmAction] = useState<"finalize" | "reopen" | null>(null);

  const allowanceId = useId();
  const extraAmountId = useId();
  const extraDestId = useId();
  const goalId = useId();

  const walletQuery = useQuery({
    queryKey: ["wallet", month],
    queryFn: () => getWallet(month),
  });
  const w = walletQuery.data;

  const refresh = async (msg = "Saved successfully.", tone: "success" | "info" = "success") => {
    await Promise.all([
      qc.invalidateQueries({ queryKey: ["wallet"] }),
      qc.invalidateQueries({ queryKey: ["expenses"] }),
      qc.invalidateQueries({ queryKey: ["analytics"] }),
      qc.invalidateQueries({ queryKey: ["budgets"] }),
    ]);
    setFeedback({ text: msg, tone });
    toast(msg, tone);
  };

  const handleError = (e: unknown, fallback: string) => {
    const msg = apiErrorMessage(e, fallback);
    setFeedback({ text: msg, tone: "error" });
    toast(msg, "error");
  };

  const monthEndReminderMutation = useMutation({
    mutationFn: () => {
      const [y, m] = month.split("-").map(Number);
      const dueDate = new Date(Date.UTC(y, m, 0, 12)).toISOString();
      return createReminder({
        title: `Finalize ${monthLabel(month)} wallet and review savings`,
        dueDate,
        type: "custom",
        recurrence: "none",
      });
    },
    onSuccess: () => {
      const msg = `Month-end reminder created for ${monthLabel(month)}.`;
      setFeedback({ text: msg, tone: "success" });
      toast(msg);
      qc.invalidateQueries({ queryKey: ["reminders"] });
    },
    onError: (e: unknown) => handleError(e, "Could not create reminder."),
  });

  const goalMutation = useMutation({
    mutationFn: () => setSavingsGoal(Math.round(Number(goal) * 100), month),
    onSuccess: () => {
      setGoal("");
      refresh(`Savings goal updated for ${monthLabel(month)}.`);
    },
    onError: (e: unknown) => handleError(e, "Could not save savings goal."),
  });

  const allowanceMutation = useMutation({
    mutationFn: () => setAllowance(Math.round(Number(allowanceInput) * 100), month),
    onSuccess: () => {
      setAllowanceInput("");
      refresh(`Starting allowance saved for ${monthLabel(month)}.`);
    },
    onError: (e: unknown) => handleError(e, "Could not save allowance."),
  });

  const topupMutation = useMutation({
    mutationFn: () =>
      addWalletMoney(Math.round(Number(extraAmount) * 100), extraDestination, month),
    onSuccess: () => {
      const added = formatMoney(Math.round(Number(extraAmount) * 100));
      setExtraAmount("");
      refresh(
        extraDestination === "wallet"
          ? `Added ${added} to ${monthLabel(month)} Wallet.`
          : `Added ${added} directly to Savings.`
      );
    },
    onError: (e: unknown) => handleError(e, "Could not add money."),
  });

  const finishMutation = useMutation({
    mutationFn: () => finalizeWallet(month),
    onSuccess: (res: any) => {
      const d = res?.data?.data;
      setConfirmAction(null);
      if (d?.alreadyFinalized) {
        refresh("This month was already finalized — nothing was transferred again.", "info");
      } else {
        refresh(`Moved ${formatMoney(d?.transferred ?? 0)} to Savings and finalized ${monthLabel(month)}.`);
      }
    },
    onError: (e: unknown) => {
      setConfirmAction(null);
      handleError(e, "Could not finalize month.");
      qc.invalidateQueries({ queryKey: ["wallet"] });
    },
  });

  const reopenMutation = useMutation({
    mutationFn: () => reopenWallet(month),
    onSuccess: () => {
      setConfirmAction(null);
      refresh(`Reopened ${monthLabel(month)}. The savings transfer was returned to your Wallet.`, "info");
    },
    onError: (e: unknown) => {
      setConfirmAction(null);
      handleError(e, "Could not reopen month.");
    },
  });

  const locked = !!w?.finalized;
  const monthSavings = w ? w.directSavings + w.rolloverSavings : 0;
  const goalPct = w && w.savingsGoal > 0 ? Math.min(100, Math.round((monthSavings / w.savingsGoal) * 100)) : 0;
  const totalMoneyIn = w ? w.allowance + w.topUps + w.incomeAdded : 0;

  const inputCls =
    "w-full h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Wallet & Savings"
        description={`Manage your monthly allowance, extra funds, spending balance, and savings for ${monthLabel(month)}.`}
      />

      <MonthPicker />

      {feedback && (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          className={`rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-3 ${
            feedback.tone === "error"
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : feedback.tone === "info"
                ? "border-primary/30 bg-primary/10 text-foreground"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-medium underline shrink-0 hover:opacity-80"
          >
            Dismiss
          </button>
        </div>
      )}

      {walletQuery.isError ? (
        <ErrorState
          title="Could not load wallet"
          message={apiErrorMessage(walletQuery.error, "Unable to fetch your wallet details right now.")}
          onRetry={() => walletQuery.refetch()}
        />
      ) : walletQuery.isLoading ? (
        <LoadingState message={`Loading ${monthLabel(month)} wallet...`} />
      ) : (
        w && (
          <>
            {/* Status Banners */}
            {!w.allowanceConfirmed && !locked && (
              <div
                role="status"
                className="rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3.5 text-sm flex items-start gap-3"
              >
                <Wallet className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-foreground">Confirm your starting allowance</p>
                  <p className="text-muted-foreground mt-0.5">
                    Set and confirm your starting allowance for {monthLabel(month)} before recording expenses.
                  </p>
                </div>
              </div>
            )}

            {locked && (
              <div
                role="status"
                className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3.5 text-sm flex items-start gap-3"
              >
                <Lock className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-foreground">
                    {monthLabel(month)} is finalized
                  </p>
                  <p className="text-muted-foreground mt-0.5">
                    {formatMoney(w.transferredToSavings)} was moved to Savings. Wallet updates and transaction edits are locked unless you reopen the month.
                  </p>
                </div>
              </div>
            )}

            {/* Primary Breakdown: Wallet Balance, Money In, Spent, Total Savings */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <StatCard
                label="Wallet Balance"
                value={formatMoney(w.walletBalance)}
                tone={w.walletBalance > 0 ? "primary" : "default"}
                icon={<Wallet className="h-4 w-4" aria-hidden="true" />}
                helper={
                  locked
                    ? `${formatMoney(w.transferredToSavings)} moved to Savings`
                    : `${formatMoney(totalMoneyIn)} in − ${formatMoney(w.spent)} spent`
                }
              />

              <StatCard
                label="Starting Allowance"
                value={formatMoney(w.allowance)}
                icon={<Coins className="h-4 w-4" aria-hidden="true" />}
                helper={
                  w.allowanceConfirmed ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Confirmed
                    </span>
                  ) : (
                    "Not confirmed yet"
                  )
                }
              />

              <StatCard
                label="Extra Money Added"
                value={formatMoney(w.topUps)}
                icon={<PlusCircle className="h-4 w-4" aria-hidden="true" />}
                helper="Direct wallet top-ups"
              />

              <StatCard
                label="Pocket Money"
                value={formatMoney(w.incomeAdded)}
                icon={<ArrowDownLeft className="h-4 w-4" aria-hidden="true" />}
                helper="Income transactions"
              />

              <StatCard
                label="Spent This Month"
                value={formatMoney(w.spent)}
                tone={w.spent > 0 ? "danger" : "default"}
                icon={<Receipt className="h-4 w-4" aria-hidden="true" />}
                helper={`Total out in ${monthLabel(month)}`}
              />

              <StatCard
                label="Total Savings"
                value={formatMoney(w.totalSavings)}
                tone="success"
                icon={<PiggyBank className="h-4 w-4" aria-hidden="true" />}
                helper="Across all months"
              />
            </div>

            {/* Allowance & Add Money Actions */}
            <div className="grid gap-5 lg:grid-cols-2">
              <section className="rounded-2xl border bg-card p-6 shadow-sm flex flex-col justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold">Monthly Allowance</h2>
                  <p className="text-sm text-muted-foreground">
                    Set the starting amount for {monthLabel(month)}. Current:{" "}
                    <span className="font-semibold text-foreground tabular-nums">
                      {formatMoney(w.allowance)}
                    </span>
                  </p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (allowanceInput.trim() && Number(allowanceInput) >= 0) {
                      allowanceMutation.mutate();
                    }
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label htmlFor={allowanceId} className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Starting amount (₹)
                    </label>
                    <input
                      id={allowanceId}
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Starting amount in ₹"
                      value={allowanceInput}
                      disabled={locked}
                      onChange={(e) => setAllowanceInput(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    disabled={
                      locked ||
                      !allowanceInput.trim() ||
                      Number(allowanceInput) < 0 ||
                      allowanceMutation.isPending
                    }
                    className="h-10 px-4 font-semibold"
                  >
                    {allowanceMutation.isPending
                      ? "Saving..."
                      : w.allowanceConfirmed
                        ? "Update allowance"
                        : "Confirm allowance"}
                  </Button>
                </form>
              </section>

              <section className="rounded-2xl border bg-card p-6 shadow-sm flex flex-col justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold">Add Extra Money</h2>
                  <p className="text-sm text-muted-foreground">
                    Add extra funds to your spendable Wallet or deposit directly into Savings.
                  </p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (extraAmount.trim() && Number(extraAmount) > 0) {
                      topupMutation.mutate();
                    }
                  }}
                  className="space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor={extraAmountId} className="block text-xs font-medium text-muted-foreground mb-1.5">
                        Amount (₹)
                      </label>
                      <input
                        id={extraAmountId}
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="Amount in ₹"
                        value={extraAmount}
                        disabled={locked}
                        onChange={(e) => setExtraAmount(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label htmlFor={extraDestId} className="block text-xs font-medium text-muted-foreground mb-1.5">
                        Destination
                      </label>
                      <select
                        id={extraDestId}
                        value={extraDestination}
                        disabled={locked}
                        onChange={(e) => setExtraDestination(e.target.value as "wallet" | "savings")}
                        className={inputCls}
                      >
                        <option value="wallet">This month&apos;s Wallet</option>
                        <option value="savings">Savings directly</option>
                      </select>
                    </div>
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    disabled={
                      locked ||
                      !extraAmount.trim() ||
                      Number(extraAmount) <= 0 ||
                      topupMutation.isPending
                    }
                    className="h-10 px-4 font-semibold"
                  >
                    {topupMutation.isPending ? "Adding..." : "Add money"}
                  </Button>
                </form>
              </section>
            </div>

            {/* Month-End Finalization & Savings Goal */}
            <div className="grid gap-5 lg:grid-cols-2">
              <section className="rounded-2xl border bg-card p-6 shadow-sm space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="text-base font-semibold">Month-End Finalization</h2>
                    <p className="text-sm text-muted-foreground">
                      Finalizing moves your leftover wallet balance into Savings and locks {monthLabel(month)} from further edits. Savings are tracking-only.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={monthEndReminderMutation.isPending}
                    onClick={() => monthEndReminderMutation.mutate()}
                    className="h-9 px-3 shrink-0 gap-1.5"
                  >
                    <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                    {monthEndReminderMutation.isPending ? "Creating..." : "Remind me at month-end"}
                  </Button>
                </div>

                {!locked && (
                  <div className="rounded-xl bg-muted/50 border px-4 py-3 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Remaining to move to Savings</span>
                    <span className="text-base font-bold tabular-nums text-foreground">
                      {formatMoney(Math.max(0, w.leftover))}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap gap-3 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    disabled={!w.allowanceConfirmed || locked || finishMutation.isPending}
                    onClick={() => setConfirmAction("finalize")}
                    className="h-10 px-4 gap-2"
                  >
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    Move leftover to Savings and finalize month
                  </Button>

                  {locked && (
                    <Button
                      type="button"
                      variant="destructive"
                      size="lg"
                      disabled={reopenMutation.isPending}
                      onClick={() => setConfirmAction("reopen")}
                      className="h-10 px-4 gap-2"
                    >
                      <Unlock className="h-4 w-4" aria-hidden="true" />
                      Edit / reopen month…
                    </Button>
                  )}
                </div>
              </section>

              <section className="rounded-2xl border bg-card p-6 shadow-sm space-y-4">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" aria-hidden="true" />
                    Monthly Savings Goal
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Set a target for {monthLabel(month)}. Progress combines direct savings deposits and finalized wallet rollover.
                  </p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (goal.trim() && Number(goal) >= 0) goalMutation.mutate();
                  }}
                  className="flex flex-wrap gap-2"
                >
                  <input
                    id={goalId}
                    aria-label="Monthly savings goal in rupees"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Goal in ₹"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    className="flex-1 min-w-[160px] h-10 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <Button
                    type="submit"
                    variant="outline"
                    size="lg"
                    disabled={!goal.trim() || Number(goal) < 0 || goalMutation.isPending}
                    className="h-10 px-4"
                  >
                    {goalMutation.isPending ? "Saving..." : "Save goal"}
                  </Button>
                </form>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm font-medium tabular-nums">
                    <span>This month: {formatMoney(monthSavings)}</span>
                    <span className="text-muted-foreground">
                      Goal: {formatMoney(w.savingsGoal)}
                    </span>
                  </div>
                  <div
                    className="h-2.5 overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-valuenow={goalPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Monthly savings goal progress"
                  >
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${w.savingsGoal > 0 ? goalPct : 0}%` }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {w.savingsGoal > 0
                      ? `${goalPct}% of monthly goal reached`
                      : "Set a goal above to track your monthly savings progress."}
                  </div>
                </div>
              </section>
            </div>

            {/* Savings Breakdown & History */}
            <section className="rounded-2xl border bg-card p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold">Savings Breakdown & History</h2>
                  <p className="text-sm text-muted-foreground">
                    Total saved across all months:{" "}
                    <span className="font-semibold text-foreground tabular-nums">
                      {formatMoney(w.totalSavings)}
                    </span>
                  </p>
                </div>
              </div>

              {w.savingsByMonth.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Monthly Savings Trend
                  </h3>
                  <div className="flex h-36 items-end gap-3 border-b border-l p-3 rounded-bl-lg">
                    {[...w.savingsByMonth]
                      .slice()
                      .reverse()
                      .slice(-8)
                      .map((m) => {
                        const maxVal = Math.max(1, ...w.savingsByMonth.map((x) => x.total));
                        const heightPct = Math.max(4, Math.min(100, (m.total / maxVal) * 100));
                        return (
                          <div
                            key={m.month}
                            className="flex h-full min-w-0 flex-1 flex-col justify-end items-center gap-1"
                            title={`${monthLabel(m.month)}: ${formatMoney(m.total)}`}
                          >
                            <div
                              className="w-full max-w-[44px] rounded-t-md bg-primary transition-all"
                              style={{ height: `${heightPct}%` }}
                            />
                            <span className="truncate text-[11px] text-muted-foreground">
                              {m.month.slice(5)}
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {w.savingsByMonth.length === 0 ? (
                <p className="text-sm text-muted-foreground py-2">
                  No savings recorded yet. Add money directly to Savings or finalize a month to move its leftover balance here.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase tracking-wider text-muted-foreground border-b">
                      <tr>
                        <th className="py-2.5 pr-4 font-semibold">Month</th>
                        <th className="py-2.5 pr-4 font-semibold">From Wallet</th>
                        <th className="py-2.5 pr-4 font-semibold">Added Directly</th>
                        <th className="py-2.5 text-right font-semibold">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {w.savingsByMonth.map((m) => (
                        <tr key={m.month} className="border-b last:border-0">
                          <td className="py-3 pr-4 font-medium">
                            {monthLabel(m.month)}
                            {m.finalized && (
                              <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-medium">
                                Finalized
                              </span>
                            )}
                          </td>
                          <td className="py-3 pr-4 tabular-nums">{formatMoney(m.rollover)}</td>
                          <td className="py-3 pr-4 tabular-nums">{formatMoney(m.direct)}</td>
                          <td className="py-3 text-right font-semibold tabular-nums">
                            {formatMoney(m.total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {w.savingsHistory.length > 0 && (
                <div className="pt-2 border-t space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Transfer & Deposit History
                  </h3>
                  <ul className="divide-y text-sm">
                    {w.savingsHistory.map((h, i) => (
                      <li
                        key={`${h.month}-${h.at}-${i}`}
                        className="py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2 text-muted-foreground min-w-0">
                          {h.type === "reopen_reversal" ? (
                            <ArrowUpRight className="h-4 w-4 text-destructive shrink-0" aria-hidden="true" />
                          ) : (
                            <ArrowDownLeft className="h-4 w-4 text-emerald-500 shrink-0" aria-hidden="true" />
                          )}
                          <span className="truncate">
                            {new Date(h.at).toLocaleDateString()} · {monthLabel(h.month)} ·{" "}
                            {TYPE_LABEL[h.type]}
                          </span>
                        </div>
                        <span
                          className={`font-semibold tabular-nums shrink-0 ${
                            h.type === "reopen_reversal"
                              ? "text-destructive"
                              : "text-emerald-600 dark:text-emerald-400"
                          }`}
                        >
                          {h.type === "reopen_reversal" ? "−" : "+"}
                          {formatMoney(h.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </>
        )
      )}

      <ConfirmDialog
        open={confirmAction !== null}
        variant={confirmAction === "reopen" ? "destructive" : "default"}
        title={confirmAction === "finalize" ? "Finalize this month?" : "Reopen this month?"}
        description={
          w
            ? confirmAction === "finalize"
              ? `Move ${formatMoney(Math.max(0, w.leftover))} from your Wallet into Savings and lock ${monthLabel(month)}? While locked, new expenses and wallet changes are disabled until reopened.`
              : `Return ${formatMoney(w.transferredToSavings)} from Savings back to your Wallet and unlock ${monthLabel(month)}? You will need to finalize it again later.`
            : ""
        }
        confirmLabel={confirmAction === "finalize" ? "Finalize month" : "Reopen month"}
        isPending={finishMutation.isPending || reopenMutation.isPending}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          if (confirmAction === "finalize") finishMutation.mutate();
          else if (confirmAction === "reopen") reopenMutation.mutate();
        }}
      />
    </div>
  );
}
