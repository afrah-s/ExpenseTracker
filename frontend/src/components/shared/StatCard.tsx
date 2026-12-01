import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  helper?: ReactNode;
  icon?: ReactNode;
  tone?: "default" | "primary" | "success" | "danger";
  className?: string;
}

const VALUE_TONES = {
  default: "text-foreground",
  primary: "text-primary",
  success: "text-emerald-600 dark:text-emerald-400",
  danger: "text-destructive",
};

export function StatCard({
  label,
  value,
  helper,
  icon,
  tone = "default",
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border bg-card p-5 shadow-sm flex flex-col justify-between gap-2.5",
        tone === "primary" && "border-primary/40 bg-primary/[0.04]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        {icon && (
          <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
      </div>
      <div className={cn("text-2xl font-bold tracking-tight tabular-nums", VALUE_TONES[tone])}>
        {value}
      </div>
      {helper && <div className="text-xs text-muted-foreground">{helper}</div>}
    </div>
  );
}
