import { useId, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Lightbulb,
  Plus,
  Trash2,
} from "lucide-react";
import { getInsights } from "../lib/api/insights";
import type { Insight } from "../lib/api/insights";
import { createReminder, deleteReminder, getReminders } from "../lib/api/reminders";
import type { Reminder } from "../lib/api/reminders";
import { localDateString } from "../lib/month";
import { formatMoney } from "../lib/format";
import { apiErrorMessage } from "../lib/errors";
import { useToast } from "../components/shared/Toast";
import { PageHeader } from "../components/shared/PageHeader";
import { ConfirmDialog } from "../components/shared/ConfirmDialog";
import { EmptyState, ErrorState, LoadingState } from "../components/shared/StateFeedback";
import { Button } from "../components/ui/button";

const REMINDER_TYPE_LABEL: Record<Reminder["type"], string> = {
  bill: "Bill",
  custom: "Custom",
  log_nudge: "Log nudge",
};

export function InsightsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showAddReminder, setShowAddReminder] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState(() => localDateString());
  const [type, setType] = useState<"bill" | "custom" | "log_nudge">("bill");
  const [deletingReminder, setDeletingReminder] = useState<Reminder | null>(null);

  const titleId = useId();
  const amountId = useId();
  const dueDateId = useId();
  const typeId = useId();

  const insightsQuery = useQuery({
    queryKey: ["insights"],
    queryFn: getInsights,
  });

  const remindersQuery = useQuery({
    queryKey: ["reminders"],
    queryFn: getReminders,
  });

  const insights = insightsQuery.data ?? [];
  const reminders = remindersQuery.data ?? [];

  const createMutation = useMutation({
    mutationFn: createReminder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
      toast("Reminder added.");
      setTitle("");
      setAmount("");
      setDueDate(localDateString());
      setShowAddReminder(false);
    },
    onError: (e: unknown) => toast(apiErrorMessage(e, "Failed to add reminder."), "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteReminder,
    onSuccess: () => {
      setDeletingReminder(null);
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
      toast("Reminder deleted.", "info");
    },
    onError: (e: unknown) => {
      setDeletingReminder(null);
      toast(apiErrorMessage(e, "Failed to delete reminder."), "error");
    },
  });

  const isLoading = insightsQuery.isLoading || remindersQuery.isLoading;
  const isError = insightsQuery.isError || remindersQuery.isError;

  const renderInsightIcon = (insightType: string, severity?: string) => {
    if (insightType === "warning" || severity === "high") {
      return <AlertTriangle className="h-5 w-5 text-destructive" aria-hidden="true" />;
    }
    if (insightType === "praise" || insightType === "achievement") {
      return <CheckCircle2 className="h-5 w-5 text-emerald-500" aria-hidden="true" />;
    }
    return <Lightbulb className="h-5 w-5 text-primary" aria-hidden="true" />;
  };

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createMutation.mutate({
      title: title.trim(),
      amount: amount ? Math.round(parseFloat(amount) * 100) : undefined,
      dueDate: new Date(dueDate).toISOString(),
      type,
      recurrence: "none",
    });
  };

  const inputCls =
    "w-full h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Insights & Reminders"
        description="Spending nudges and upcoming bill reminders to keep you on track."
      />

      {isError ? (
        <ErrorState
          title="Could not load insights & reminders"
          message={apiErrorMessage(
            insightsQuery.error || remindersQuery.error,
            "Unable to fetch your insights and reminders right now."
          )}
          onRetry={() => {
            insightsQuery.refetch();
            remindersQuery.refetch();
          }}
        />
      ) : isLoading ? (
        <LoadingState message="Loading insights & reminders..." />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Financial Insights */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-primary" aria-hidden="true" />
              Financial Insights
            </h2>

            {insights.length === 0 ? (
              <EmptyState
                icon={<Lightbulb className="h-6 w-6" aria-hidden="true" />}
                title="No insights right now"
                description="Keep logging transactions to unlock personalized spending observations."
              />
            ) : (
              <div className="space-y-3">
                {insights.map((insight: Insight) => (
                  <div
                    key={insight._id}
                    className="p-4 border rounded-2xl bg-card flex gap-3.5 items-start shadow-sm"
                  >
                    <div className="mt-0.5 shrink-0">
                      {renderInsightIcon(insight.type, insight.severity)}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <h3 className="font-semibold text-sm text-foreground">{insight.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {insight.message}
                      </p>
                      <span className="text-xs text-muted-foreground/80 block pt-1">
                        {new Date(insight.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Upcoming Reminders */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <BellRing className="h-5 w-5 text-primary" aria-hidden="true" />
                Upcoming Reminders
              </h2>
              <Button
                type="button"
                size="sm"
                onClick={() => setShowAddReminder((v) => !v)}
                className="h-9 px-3 rounded-xl font-semibold"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {showAddReminder ? "Close" : "Add Reminder"}
              </Button>
            </div>

            {showAddReminder && (
              <form
                onSubmit={handleAddReminder}
                className="p-4 border rounded-2xl bg-card space-y-3 shadow-sm"
              >
                <div>
                  <label htmlFor={titleId} className="block text-xs font-medium text-muted-foreground mb-1">
                    Reminder title
                  </label>
                  <input
                    id={titleId}
                    type="text"
                    required
                    placeholder="e.g. Hostel Mess Bill"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor={amountId} className="block text-xs font-medium text-muted-foreground mb-1">
                      Amount (₹, optional)
                    </label>
                    <input
                      id={amountId}
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor={dueDateId} className="block text-xs font-medium text-muted-foreground mb-1">
                      Due date
                    </label>
                    <input
                      id={dueDateId}
                      type="date"
                      required
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor={typeId} className="block text-xs font-medium text-muted-foreground mb-1">
                      Type
                    </label>
                    <select
                      id={typeId}
                      value={type}
                      onChange={(e) => setType(e.target.value as Reminder["type"])}
                      className={inputCls}
                    >
                      <option value="bill">Bill</option>
                      <option value="custom">Custom</option>
                      <option value="log_nudge">Log nudge</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddReminder(false)}
                    className="h-9 px-3"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={createMutation.isPending}
                    className="h-9 px-3 font-semibold"
                  >
                    {createMutation.isPending ? "Saving..." : "Save Reminder"}
                  </Button>
                </div>
              </form>
            )}

            {reminders.length === 0 ? (
              <EmptyState
                icon={<BellRing className="h-6 w-6" aria-hidden="true" />}
                title="No upcoming reminders"
                description="Add a bill or wallet reminder so you never miss a due date."
              />
            ) : (
              <div className="space-y-3">
                {reminders.map((reminder: Reminder) => {
                  const isOverdue = new Date(reminder.dueDate) < new Date() && !reminder.sent;

                  return (
                    <div
                      key={reminder._id}
                      className="p-4 border rounded-2xl bg-card flex justify-between items-center gap-3 shadow-sm"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-sm text-foreground truncate">
                            {reminder.title}
                          </h3>
                          {isOverdue && (
                            <span className="text-[11px] uppercase font-semibold tracking-wider bg-destructive/15 text-destructive px-2 py-0.5 rounded-full">
                              Overdue
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 flex flex-wrap items-center gap-2 tabular-nums">
                          <span>Due {new Date(reminder.dueDate).toLocaleDateString()}</span>
                          {reminder.amount ? (
                            <>
                              <span>·</span>
                              <span className="font-semibold text-foreground">
                                {formatMoney(reminder.amount)}
                              </span>
                            </>
                          ) : null}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs px-2.5 py-1 bg-muted rounded-lg text-muted-foreground font-medium">
                          {REMINDER_TYPE_LABEL[reminder.type] ?? reminder.type}
                        </span>
                        <button
                          type="button"
                          onClick={() => setDeletingReminder(reminder)}
                          aria-label={`Delete reminder ${reminder.title}`}
                          title="Delete reminder"
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      <ConfirmDialog
        open={!!deletingReminder}
        variant="destructive"
        title="Delete reminder?"
        description={
          deletingReminder
            ? `Remove the reminder "${deletingReminder.title}"?`
            : ""
        }
        confirmLabel="Delete"
        isPending={deleteMutation.isPending}
        onCancel={() => setDeletingReminder(null)}
        onConfirm={() => {
          if (deletingReminder) deleteMutation.mutate(deletingReminder._id);
        }}
      />
    </div>
  );
}
