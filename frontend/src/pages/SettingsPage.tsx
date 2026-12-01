import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, Download, File, FileSpreadsheet, FileText, Tag, User } from "lucide-react";
import { downloadExport } from "../lib/api/export";
import { getCategories } from "../lib/api/categories";
import type { Category } from "../lib/api/categories";
import { useTheme } from "../theme/useTheme";
import type { Accent } from "../theme/ThemeProvider";
import { useAuth } from "../auth/AuthProvider";
import { apiErrorMessage } from "../lib/errors";
import { useToast } from "../components/shared/Toast";
import { PageHeader } from "../components/shared/PageHeader";
import { CategoryIcon } from "../components/shared/CategoryIcon";
import { ErrorState, LoadingState } from "../components/shared/StateFeedback";

const ACCENT_OPTIONS: Array<{ id: Accent; label: string; color: string }> = [
  { id: "brand-orange", label: "Brand Orange", color: "#F97F0D" },
  { id: "espresso", label: "Espresso", color: "#2F1C07" },
  { id: "ocean", label: "Ocean Blue", color: "#2563EB" },
  { id: "emerald", label: "Emerald", color: "#059669" },
  { id: "violet", label: "Violet", color: "#7C3AED" },
];

export function SettingsPage() {
  const { theme, accent, setTheme, setAccent } = useTheme();
  const { user } = useAuth();
  const { toast } = useToast();
  const [exportingFormat, setExportingFormat] = useState<"csv" | "xlsx" | "pdf" | null>(null);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });
  const categories = categoriesQuery.data ?? [];

  const handleExport = async (format: "csv" | "xlsx" | "pdf") => {
    try {
      setExportingFormat(format);
      await downloadExport(format);
      toast(`Exported as ${format.toUpperCase()} successfully.`);
    } catch (error) {
      toast(apiErrorMessage(error, "Failed to export data. Please try again."), "error");
    } finally {
      setExportingFormat(null);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title="Settings"
        description="Manage your account details, appearance, categories, and data exports."
      />

      {user && (
        <section className="rounded-2xl border bg-card p-5 shadow-sm flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary shrink-0">
            <User className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-foreground truncate">{user.name}</div>
            <div className="text-xs text-muted-foreground truncate">{user.email}</div>
          </div>
        </section>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Appearance Settings */}
        <section className="rounded-2xl border bg-card p-6 shadow-sm space-y-6">
          <h2 className="text-base font-semibold">Appearance</h2>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-foreground">Theme</span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Theme mode">
              {(["light", "dark", "system"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={theme === mode}
                  onClick={() => setTheme(mode)}
                  className={`h-10 px-4 border rounded-xl text-sm font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    theme === mode
                      ? "bg-primary text-primary-foreground border-primary"
                      : "hover:bg-muted text-foreground"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-foreground">Accent Color</span>
            <div className="flex flex-wrap gap-3" role="group" aria-label="Accent color">
              {ACCENT_OPTIONS.map((opt) => {
                const selected = accent === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-label={opt.label}
                    aria-pressed={selected}
                    title={opt.label}
                    onClick={() => setAccent(opt.id)}
                    className={`flex h-9 w-9 items-center justify-center rounded-full transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card ${
                      selected ? "ring-2 ring-foreground ring-offset-2 ring-offset-card scale-105" : "hover:scale-105"
                    }`}
                    style={{ backgroundColor: opt.color }}
                  >
                    {selected && <Check className="h-4 w-4 text-white" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Data Export */}
        <section className="rounded-2xl border bg-card p-6 shadow-sm space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold">Data & Export</h2>
            <p className="text-sm text-muted-foreground">
              Download a copy of your recorded transactions.
            </p>
          </div>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => handleExport("csv")}
              disabled={exportingFormat !== null}
              className="flex items-center gap-3 w-full px-4 py-3 border rounded-xl hover:bg-muted text-sm font-medium transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <FileText className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              <span>{exportingFormat === "csv" ? "Exporting CSV..." : "Export as CSV"}</span>
              <Download className="h-4 w-4 ml-auto text-muted-foreground" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => handleExport("xlsx")}
              disabled={exportingFormat !== null}
              className="flex items-center gap-3 w-full px-4 py-3 border rounded-xl hover:bg-muted text-sm font-medium transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <FileSpreadsheet className="h-5 w-5 text-emerald-500" aria-hidden="true" />
              <span>
                {exportingFormat === "xlsx" ? "Exporting Excel..." : "Export as Excel (.xlsx)"}
              </span>
              <Download className="h-4 w-4 ml-auto text-muted-foreground" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => handleExport("pdf")}
              disabled={exportingFormat !== null}
              className="flex items-center gap-3 w-full px-4 py-3 border rounded-xl hover:bg-muted text-sm font-medium transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <File className="h-5 w-5 text-destructive" aria-hidden="true" />
              <span>
                {exportingFormat === "pdf" ? "Exporting PDF..." : "Export as PDF Report"}
              </span>
              <Download className="h-4 w-4 ml-auto text-muted-foreground" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Categories List */}
        <section className="rounded-2xl border bg-card p-6 shadow-sm md:col-span-2 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold flex items-center gap-2">
                <Tag className="h-4 w-4 text-primary" aria-hidden="true" />
                Categories
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Preset and custom categories available for tagging transactions.
              </p>
            </div>
          </div>

          {categoriesQuery.isError ? (
            <ErrorState
              title="Could not load categories"
              message={apiErrorMessage(categoriesQuery.error, "Unable to fetch categories.")}
              onRetry={() => categoriesQuery.refetch()}
            />
          ) : categoriesQuery.isLoading ? (
            <LoadingState message="Loading categories..." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {categories.map((cat: Category) => (
                <div
                  key={cat._id}
                  className="flex items-center gap-3 p-3 border rounded-xl bg-muted/25"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                    <CategoryIcon icon={cat.icon} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{cat.name}</div>
                    <div className="text-[11px] text-muted-foreground capitalize">
                      {cat.type}
                      {cat.isCollegePreset ? " · Preset" : ""}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
