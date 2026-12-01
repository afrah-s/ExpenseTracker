import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  Award,
  BarChart3,
  BellRing,
  LayoutDashboard,
  PieChart,
  Receipt,
  Settings,
  Target,
  Wallet,
  X,
} from "lucide-react";
import { cn } from "../../lib/utils";

const navItems = [
  { name: "Dashboard", shortName: "Home", to: "/dashboard", icon: LayoutDashboard },
  { name: "Expenses", shortName: "Expenses", to: "/expenses", icon: Receipt },
  { name: "Wallet & Savings", shortName: "Wallet", to: "/wallet", icon: Wallet },
  { name: "Budgets", shortName: "Budgets", to: "/budgets", icon: Target },
  { name: "Analytics", shortName: "Analytics", to: "/analytics", icon: PieChart },
  { name: "Insights", shortName: "Insights", to: "/insights", icon: BellRing },
  { name: "Rewards", shortName: "Rewards", to: "/rewards", icon: Award },
];

const mobilePrimaryItems = navItems.slice(0, 5);

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

function BrandMark() {
  return (
    <div className="flex items-center gap-3">
      <div className="h-9 w-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-sm">
        <BarChart3 className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
      </div>
      <div className="text-[17px] font-extrabold tracking-tight leading-none">
        <span className="text-foreground">Expense</span>
        <span className="text-primary">Tracker</span>
      </div>
    </div>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <ul className="grid gap-1 px-3">
      {navItems.map((item) => (
        <li key={item.to}>
          <NavLink
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )
            }
          >
            <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.name}</span>
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

export function Sidebar({ mobileOpen = false, onCloseMobile }: SidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        aria-label="Primary navigation"
        className="fixed inset-y-0 left-0 z-40 w-64 hidden flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground sm:flex"
      >
        <div className="flex h-16 items-center px-5 border-b border-sidebar-border">
          <BrandMark />
        </div>

        <nav className="flex-1 overflow-y-auto py-4">
          <NavList />
        </nav>

        <div className="border-t border-sidebar-border p-3">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )
            }
          >
            <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Settings</span>
          </NavLink>
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 sm:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-2xl"
          >
            <div className="flex h-16 items-center justify-between px-5 border-b border-sidebar-border">
              <BrandMark />
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto py-4">
              <NavList onNavigate={onCloseMobile} />
            </nav>
            <div className="border-t border-sidebar-border p-3">
              <NavLink
                to="/settings"
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )
                }
              >
                <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Settings</span>
              </NavLink>
            </div>
          </aside>
        </div>
      )}

      {/* Mobile bottom quick navigation */}
      <nav
        aria-label="Quick navigation"
        className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur-md border-t flex items-center justify-around px-1 py-1.5"
      >
        {mobilePrimaryItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center justify-center gap-1 min-h-11 min-w-14 px-2 py-1 rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground"
              )
            }
          >
            <item.icon className="h-5 w-5" aria-hidden="true" />
            <span className="text-[11px] font-medium leading-none">{item.shortName}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}
