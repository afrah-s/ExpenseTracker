import { useQuery } from "@tanstack/react-query";
import { CalendarCheck, CheckCircle2, Flame, Trophy } from "lucide-react";
import { getStreak } from "../lib/api/rewards";
import { apiErrorMessage } from "../lib/errors";
import { PageHeader } from "../components/shared/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../components/shared/StateFeedback";

export function RewardsPage() {
  const streakQuery = useQuery({
    queryKey: ["rewards", "streak"],
    queryFn: getStreak,
  });
  const streak = streakQuery.data;

  const current = streak?.currentStreak || 0;
  const longest = streak?.longestStreak || 0;
  const todayLogged = streak?.todayLogged || false;
  const recentEvents = streak?.recentEvents || [];

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Save Streak & Rewards"
        description="Log a transaction every day to build and maintain your financial tracking streak."
      />

      {streakQuery.isError ? (
        <ErrorState
          title="Could not load streak data"
          message={apiErrorMessage(streakQuery.error, "Unable to fetch your streak details right now.")}
          onRetry={() => streakQuery.refetch()}
        />
      ) : streakQuery.isLoading ? (
        <LoadingState message="Loading streak data..." />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2">
            {/* Current Streak */}
            <div className="rounded-2xl border bg-card p-7 text-center shadow-sm relative overflow-hidden flex flex-col justify-between gap-4">
              <div className="absolute top-0 left-0 w-full h-1 bg-primary" aria-hidden="true" />
              <div className="space-y-2 pt-1">
                <div
                  className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
                    current > 0 ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                  }`}
                >
                  <Flame className="h-8 w-8" aria-hidden="true" />
                </div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Current Streak
                </h2>
                <div className="text-5xl font-bold tracking-tight tabular-nums text-foreground">
                  {current}{" "}
                  <span className="text-xl font-medium text-muted-foreground">
                    {current === 1 ? "Day" : "Days"}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t flex items-center justify-center">
                {todayLogged ? (
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 px-3.5 py-1.5 rounded-full">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Logged today
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-amber-600 dark:text-amber-400 bg-amber-500/15 px-3.5 py-1.5 rounded-full">
                    <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                    Log a transaction today to keep your streak
                  </span>
                )}
              </div>
            </div>

            {/* Longest Streak */}
            <div className="rounded-2xl border bg-card p-7 text-center shadow-sm flex flex-col justify-center gap-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
                <Trophy className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Longest Streak
              </h2>
              <div className="text-5xl font-bold tracking-tight tabular-nums text-foreground">
                {longest}{" "}
                <span className="text-xl font-medium text-muted-foreground">
                  {longest === 1 ? "Day" : "Days"}
                </span>
              </div>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                Your personal best record. Keep logging daily to beat it.
              </p>
            </div>
          </div>

          <section className="rounded-2xl border bg-card p-6 shadow-sm space-y-3">
            <h2 className="text-base font-semibold">Recent Streak Activity</h2>
            {recentEvents.length === 0 ? (
              <EmptyState
                icon={<Flame className="h-6 w-6" aria-hidden="true" />}
                title="No streak milestones yet"
                description="Your daily streak milestones will appear here as you log transactions."
              />
            ) : (
              <div className="divide-y">
                {recentEvents.map((ev) => (
                  <div
                    key={ev._id}
                    className="py-3 flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Flame className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                      <span className="truncate">{ev.message}</span>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0 tabular-nums">
                      {new Date(ev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
