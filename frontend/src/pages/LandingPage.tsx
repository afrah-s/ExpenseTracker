import { Link } from "react-router-dom"
import {
  Receipt,
  WalletCards,
  PieChart,
  Lightbulb,
  Flame,
  TrendingUp,
  ShieldCheck,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CalendarDays,
  Zap,
  Star,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  Code2,
  MessageCircle,
  Camera,
} from "lucide-react"

// ─── Brand tokens ──────────────────────────────────────────────────────────────
const OR = "#F97F0D"
const DARK = "#140b03"
const CARD = "#1f1005"
const CARD2 = "#261408"
const ESPRESSO = "#2F1C07"
const BORDER = "rgba(249,127,13,0.18)"

// ─── Nav links (hash anchors for single-page scroll) ─────────────────────────
const NAV = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Dashboard Preview", href: "#preview" },
  { label: "Reviews", href: "#reviews" },
]

// ─── Features ─────────────────────────────────────────────────────────────────
const features = [
  {
    icon: Zap,
    title: "Lightning Expense Logging",
    desc: "Log every receipt in under five taps. Snap, categorise, done. 24-hours quick-log widget included.",
    tag: "24-hr quick-log widget",
  },
  {
    icon: WalletCards,
    title: "Smart Budget Guard Rails",
    desc: "Set rollover, category-specific limits. Get alerted at 70% and 90% so you never overshoot.",
    tag: "Compatible with 99%+ banks",
  },
  {
    icon: PieChart,
    title: "Spending Analytics",
    desc: "Interactive pie and bar charts reveal where every rupee lands. Category drilldowns included.",
    tag: "Category & merchant drilldowns",
  },
  {
    icon: Lightbulb,
    title: "Tailored Student Insights",
    desc: "Smart suggestions tuned to semester cycles, exam seasons, and hostel budgets. Not generic advice.",
    tag: "Find savings suggestions",
  },
  {
    icon: Flame,
    title: "Gamified Saving Streaks",
    desc: "Stay on track with daily streaks, level badges, and saving milestones that keep you motivated.",
    tag: "Local level badges & milestones",
  },
  {
    icon: TrendingUp,
    title: "Semester Trend Reports",
    desc: "Compare your last three semesters side by side. Spot patterns early and course-correct fast.",
    tag: "Semester-level forecasting",
  },
]

// ─── How-it-works steps ───────────────────────────────────────────────────────
const steps = [
  {
    num: "01",
    title: "Create your free account",
    desc: "Sign up in 30 seconds. No credit card, no commitments.",
  },
  {
    num: "02",
    title: "Log your first expense",
    desc: "Type, snap a receipt, or bulk import — your choice.",
  },
  {
    num: "03",
    title: "Set a budget",
    desc: "Pick a monthly limit per category. We'll do the rest.",
  },
  {
    num: "04",
    title: "Watch insights grow",
    desc: "After a week your dashboard starts predicting trends.",
  },
]

// ─── Testimonials ─────────────────────────────────────────────────────────────
const testimonials = [
  {
    name: "Rohan Tiwari",
    meta: "IIT Delhi · 3rd Year",
    avatar: "RT",
    stars: 5,
    quote:
      "I used to wonder how my ₹5,000 allowance vanished by the 20th of every month. Expense Tracker showed me I was burning ₹800+ on midnight deliveries and vending machines.",
  },
  {
    name: "Ameena Shareef",
    meta: "Delhi University · 2nd Year",
    avatar: "AS",
    stars: 5,
    quote:
      "The saving streak feature is addictive in the best way. I went a full 30 days without impulse buying just to keep the flame alive. Saved ₹2,400 that month.",
  },
  {
    name: "Kartik Menon",
    meta: "IIT Madras · 4th Year",
    avatar: "KM",
    stars: 5,
    quote:
      "Every other finance app felt aimed at salaried adults. Expense Tracker actually understands semester cycles, pocket money, and erratic hostel expenses.",
  },
]

// ─── Live Ledger mock entries ─────────────────────────────────────────────────
const ledger = [
  {
    label: "Lunch Express",
    sub: "Fasoos · Cafeteria Sw...",
    amount: "−₹128",
    color: "#ff6b6b",
    dir: "out",
  },
  {
    label: "Weekly Metro Top-up",
    sub: "Delhi Metro · Card to...",
    amount: "−₹200",
    color: "#ff6b6b",
    dir: "out",
  },
  {
    label: "Weekly Meds Pickup",
    sub: "MedPlus · Medicine &...",
    amount: "−₹144",
    color: "#ff6b6b",
    dir: "out",
  },
  {
    label: "Tutoring (Shams)",
    sub: "Peer Income · Education",
    amount: "+₹300",
    color: "#4ade80",
    dir: "in",
  },
]

// ─── Dashboard spend breakdown ────────────────────────────────────────────────
const breakdown = [
  {
    label: "Food & Campus Cafeteria",
    amount: "₹2,340",
    pct: 68,
    color: OR,
  },
  {
    label: "Local Transport & Metro",
    amount: "₹780",
    pct: 35,
    color: "#f5a623",
  },
  {
    label: "Entertainment & outings",
    amount: "₹420",
    pct: 22,
    color: "#f7c06e",
  },
  {
    label: "Grocery & cleaning Supply",
    amount: "₹310",
    pct: 15,
    color: "#f9d9a3",
  },
]

// ─── Brand logo ───────────────────────────────────────────────────────────────
function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div
        className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0"
        style={{
          background: `linear-gradient(135deg, #ff7a00 0%, #f59a3b 100%)`,
          boxShadow: `0 4px 16px ${OR}35`,
        }}
        aria-hidden="true"
      >
        <BarChart3
          className="h-5 w-5"
          strokeWidth={3}
          style={{ color: DARK }}
        />
      </div>

      <span className="text-[19px] leading-none font-extrabold tracking-tight whitespace-nowrap">
        <span className="text-white">Expense</span>
        <span style={{ color: OR }}>Tracker</span>
      </span>
    </div>
  )
}

// ─── Small helpers ────────────────────────────────────────────────────────────
function StarRow({ n = 5 }: { n?: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: n }).map((_, i) => (
        <Star
          key={i}
          className="h-3.5 w-3.5 fill-current"
          style={{ color: OR }}
        />
      ))}
    </div>
  )
}

function Avatar({
  initials,
  size = "md",
}: {
  initials: string
  size?: "sm" | "md"
}) {
  const sz =
    size === "sm" ? "h-7 w-7 text-xs" : "h-9 w-9 text-sm"

  return (
    <div
      className={`${sz} rounded-full flex items-center justify-center font-bold shrink-0`}
      style={{
        backgroundColor: `${OR}30`,
        color: OR,
      }}
    >
      {initials}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export function LandingPage() {
  return (
    <div
      className="min-h-screen flex flex-col font-sans antialiased"
      style={{
        backgroundColor: DARK,
        color: "#f0e6d9",
      }}
    >
      {/* ══════════════════ HEADER ══════════════════ */}
      <header
        className="sticky top-0 z-50 flex items-center justify-between px-5 py-2.5 backdrop-blur-lg border-b"
        style={{
          backgroundColor: `${DARK}ee`,
          borderColor: BORDER,
        }}
      >
        <Link to="/" className="shrink-0">
          <BrandLogo />
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {NAV.map((n) => (
            <a
              key={n.label}
              href={n.href}
              className="px-3 py-1.5 text-sm text-white/55 hover:text-white/90 transition-colors rounded-lg hover:bg-white/6"
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className="hidden sm:inline-flex text-sm font-medium text-white/60 hover:text-white transition-colors px-3 py-1.5 rounded-lg"
          >
            Login
          </Link>

          <Link
            to="/register"
            id="header-signup"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-white rounded-lg px-4 py-2 transition-all hover:brightness-110 active:scale-95"
            style={{ backgroundColor: OR }}
          >
            Get Started Free
          </Link>
        </div>
      </header>

      {/* ══════════════════ HERO ══════════════════ */}
      <section className="relative flex flex-col items-center text-center px-6 pt-20 pb-16 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
        >
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full opacity-15 blur-3xl"
            style={{ backgroundColor: OR }}
          />
        </div>

        <div
          className="relative mb-5 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em]"
          style={{
            borderColor: `${OR}45`,
            color: OR,
            backgroundColor: `${OR}14`,
          }}
        >
          <ShieldCheck className="h-3 w-3" />
          Built for University Students
        </div>

        <h1 className="relative max-w-3xl text-[2.6rem] sm:text-5xl md:text-[3.5rem] font-extrabold leading-[1.12] mb-5 tracking-tight">
          Take control of your{" "}
          <span
            className="bg-clip-text text-transparent"
            style={{
              backgroundImage:
                "linear-gradient(90deg, #ff7a00 0%, #ff9a4a 48%, #ffc078 100%)",
            }}
          >
            money
          </span>
          ,
          <br className="hidden sm:block" />
          one expense at a time.
        </h1>

        <p className="relative max-w-lg text-base text-white/55 mb-9 leading-relaxed">
          Expense Tracker helps university students log daily spending,
          manage individual budgets, decode impulse habits, and build savings
          streaks — all in one place.
        </p>

        <div className="relative flex flex-wrap justify-center gap-3 mb-7">
          <Link
            to="/register"
            id="hero-get-started"
            className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-white transition-all hover:brightness-110 active:scale-95"
            style={{
              backgroundColor: OR,
              boxShadow: `0 6px 28px ${OR}50`,
            }}
          >
            Get Started Free
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            to="/login"
            id="hero-login"
            className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium text-white/70 border transition-all hover:bg-white/8 hover:text-white active:scale-95"
            style={{
              borderColor: "rgba(249,127,13,0.28)",
            }}
          >
            Login, I'm Already Logged In
          </Link>
        </div>

        <div className="relative flex flex-wrap justify-center gap-5 text-xs text-white/38">
          {[
            "No credit card needed",
            "Free forever for students",
            "Syncs across all devices",
          ].map((t) => (
            <span key={t} className="flex items-center gap-1.5">
              <CheckCircle2
                className="h-3 w-3"
                style={{ color: OR }}
              />
              {t}
            </span>
          ))}
        </div>
      </section>

      {/* ══════════════════ DASHBOARD PREVIEW ══════════════════ */}
      <section id="preview" className="px-4 sm:px-6 pb-20">
        <div
          className="relative mx-auto max-w-4xl rounded-2xl overflow-hidden border"
          style={{
            backgroundColor: CARD,
            borderColor: BORDER,
            boxShadow: `0 0 100px ${OR}14`,
          }}
        >
          <div
            className="flex items-center gap-1.5 px-5 py-3 border-b"
            style={{ borderColor: BORDER }}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-green-500/70" />

            <div
              className="ml-3 flex-1 max-w-xs rounded-md px-3 py-1 text-[11px] text-white/28 font-mono"
              style={{ backgroundColor: DARK }}
            >
              expensetracker.app/dashboard
            </div>

            <div className="ml-auto flex items-center gap-2">
              <span className="text-[11px] text-white/30 hidden sm:block">
                🔒 Secure
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <div className="flex items-start justify-between mb-5">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-base font-bold">
                    Hey, Afrah!
                  </span>

                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-bold rounded-full px-2.5 py-0.5"
                    style={{
                      backgroundColor: `${OR}25`,
                      color: OR,
                    }}
                  >
                    <Flame className="h-3 w-3" />
                    12 DAYS
                  </span>
                </div>

                <p className="text-xs text-white/40">
                  This is your student spend overview for October.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div
                  className="hidden sm:flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-white/50 border"
                  style={{
                    borderColor: BORDER,
                    backgroundColor: DARK,
                  }}
                >
                  <CalendarDays className="h-3.5 w-3.5" />
                  5 October 2026
                </div>

                <Link
                  to="/register"
                  className="inline-flex items-center gap-1 text-xs font-semibold rounded-lg px-3 py-1.5 text-white"
                  style={{ backgroundColor: OR }}
                >
                  + Add Expense
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-5">
              {[
                {
                  label: "TOTAL SPEND",
                  val: "₹3,850",
                  sub: "this month",
                  icon: Receipt,
                },
                {
                  label: "BUDGET LEFT",
                  val: "₹2,150",
                  sub: "of ₹6,000 remaining",
                  icon: WalletCards,
                },
                {
                  label: "SAVE STREAK",
                  val: "12 Days",
                  sub: "Personal best 🔥",
                  icon: Flame,
                },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl p-3 sm:p-4 border flex flex-col gap-1"
                  style={{
                    backgroundColor: DARK,
                    borderColor: BORDER,
                  }}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-white/40">
                      {s.label}
                    </span>

                    <s.icon
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: OR }}
                    />
                  </div>

                  <div className="text-lg sm:text-2xl font-extrabold leading-tight">
                    {s.val}
                  </div>

                  <div className="text-[10px] text-white/35">
                    {s.sub}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {/* Spending breakdown */}
              <div
                className="rounded-xl p-4 border"
                style={{
                  backgroundColor: DARK,
                  borderColor: BORDER,
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5">
                    <BarChart3
                      className="h-3.5 w-3.5"
                      style={{ color: OR }}
                    />
                    <span className="text-xs font-semibold text-white/75">
                      Spending Breakdown — October
                    </span>
                  </div>

                  <span className="text-[10px] text-white/35">
                    Amt left: ₹2,150
                  </span>
                </div>

                <div className="space-y-2.5">
                  {breakdown.map((b) => (
                    <div key={b.label}>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-white/55">
                          {b.label}
                        </span>

                        <span style={{ color: b.color }}>
                          {b.amount}
                        </span>
                      </div>

                      <div
                        className="h-1.5 w-full rounded-full overflow-hidden"
                        style={{
                          backgroundColor:
                            "rgba(255,255,255,0.07)",
                        }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${b.pct}%`,
                            backgroundColor: b.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div
                  className="mt-3 rounded-lg px-3 py-2 text-[10px] text-white/45"
                  style={{ backgroundColor: `${OR}12` }}
                >
                  💡 Tip: You're spending 43% more on Dining out on
                  Tuesdays. Keep the momentum.
                </div>
              </div>

              {/* Live Ledger */}
              <div
                className="rounded-xl p-4 border"
                style={{
                  backgroundColor: DARK,
                  borderColor: BORDER,
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5">
                    <Clock
                      className="h-3.5 w-3.5"
                      style={{ color: OR }}
                    />
                    <span className="text-xs font-semibold text-white/75">
                      Live Ledger
                    </span>
                  </div>

                  <span
                    className="text-[10px] font-bold rounded-full px-2 py-0.5"
                    style={{
                      backgroundColor: `${OR}20`,
                      color: OR,
                    }}
                  >
                    LIVE
                  </span>
                </div>

                <div className="space-y-2">
                  {ledger.map((l) => (
                    <div
                      key={l.label}
                      className="flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor:
                              l.dir === "in"
                                ? "#4ade8020"
                                : "#ff6b6b18",
                          }}
                        >
                          {l.dir === "in" ? (
                            <ArrowDownLeft
                              className="h-3.5 w-3.5"
                              style={{ color: "#4ade80" }}
                            />
                          ) : (
                            <ArrowUpRight
                              className="h-3.5 w-3.5"
                              style={{ color: "#ff6b6b" }}
                            />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-white/80 truncate">
                            {l.label}
                          </div>

                          <div className="text-[10px] text-white/35 truncate">
                            {l.sub}
                          </div>
                        </div>
                      </div>

                      <span
                        className="text-[11px] font-bold shrink-0"
                        style={{ color: l.color }}
                      >
                        {l.amount}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  className="mt-3 w-full text-center text-[10px] font-semibold py-1.5 rounded-lg transition-colors"
                  style={{
                    color: OR,
                    backgroundColor: `${OR}12`,
                  }}
                >
                  View all 42 transactions →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════ FEATURES ══════════════════ */}
      <section
        id="features"
        className="px-6 py-20 border-t"
        style={{
          borderColor: BORDER,
          backgroundColor: `${ESPRESSO}60`,
        }}
      >
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">

            {/* CHANGED: slightly larger */}
            <p
              className="text-xs font-bold uppercase tracking-[0.18em] mb-3"
              style={{ color: OR }}
            >
              Everything you need
            </p>

            {/* BIG FONT UNCHANGED */}
            <h2 className="text-3xl sm:text-4xl font-extrabold">
              Smart tools for student finances
            </h2>

            {/* CHANGED: slightly larger */}
            <p className="mt-3 max-w-md mx-auto text-sm text-white/48 leading-relaxed">
              Built from the ground up for students who want financial
              clarity without the complexity of traditional banking
              applications.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-2xl p-5 border transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-500/30 group"
                style={{
                  backgroundColor: CARD2,
                  borderColor: BORDER,
                }}
              >
                <div
                  className="h-10 w-10 rounded-xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${OR}1f` }}
                >
                  <f.icon
                    className="h-5 w-5"
                    style={{ color: OR }}
                  />
                </div>

                {/* BIG FONT UNCHANGED */}
                <h3 className="font-bold text-sm mb-2 text-white/88">
                  {f.title}
                </h3>

                {/* CHANGED: text-xs → text-sm */}
                <p className="text-sm leading-relaxed text-white/55 mb-3">
                  {f.desc}
                </p>

                {/* CHANGED: text-[10px] → text-xs */}
                <div
                  className="inline-flex items-center gap-1.5 text-xs font-semibold rounded-full px-2.5 py-1"
                  style={{
                    backgroundColor: `${OR}15`,
                    color: OR,
                  }}
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {f.tag}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ HOW IT WORKS ══════════════════ */}
      <section id="how-it-works" className="px-6 py-20">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <p
              className="text-[11px] font-bold uppercase tracking-[0.18em] mb-3"
              style={{ color: OR }}
            >
              Simple as 1-2-3-4
            </p>

            <h2 className="text-3xl sm:text-4xl font-extrabold">
              Up and running in minutes
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <div
                key={s.num}
                className="relative rounded-2xl p-5 border"
                style={{
                  backgroundColor: CARD2,
                  borderColor: BORDER,
                }}
              >
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 -right-3 z-10">
                    <ArrowRight className="h-4 w-4 text-white/20" />
                  </div>
                )}

                <div
                  className="text-2xl font-extrabold mb-3"
                  style={{ color: `${OR}60` }}
                >
                  {s.num}
                </div>

                <h3 className="font-bold text-sm mb-2 text-white/85">
                  {s.title}
                </h3>

                <p className="text-xs text-white/42 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ TESTIMONIALS ══════════════════ */}
      <section
        id="reviews"
        className="px-6 py-20 border-t"
        style={{
          borderColor: BORDER,
          backgroundColor: `${ESPRESSO}55`,
        }}
      >
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-12">
            <div>
              <p
                className="text-[11px] font-bold uppercase tracking-[0.18em] mb-2"
                style={{ color: OR }}
              >
                Loved by 4.7K+ Students
              </p>

              <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">
                Designed for actual
                <br className="hidden sm:block" /> student realities.
              </h2>

              <p className="mt-3 text-sm text-white/45 max-w-sm leading-relaxed">
                No complex portfolio jargon, zero stock tickers — just
                pure, effortless control.
              </p>
            </div>

            <div
              className="shrink-0 rounded-2xl p-5 border text-center min-w-[140px]"
              style={{
                backgroundColor: CARD2,
                borderColor: BORDER,
              }}
            >
              <div className="text-4xl font-extrabold mb-1">
                4.7
              </div>

              <StarRow />

              <div className="text-[10px] text-white/40 mt-2">
                2.4K+ Student Reviews
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="rounded-2xl p-5 border flex flex-col gap-4"
                style={{
                  backgroundColor: CARD2,
                  borderColor: BORDER,
                }}
              >
                <StarRow n={t.stars} />

                <p className="text-xs text-white/60 leading-relaxed flex-1">
                  "{t.quote}"
                </p>

                <div
                  className="flex items-center gap-3 pt-1 border-t"
                  style={{ borderColor: BORDER }}
                >
                  <Avatar initials={t.avatar} size="sm" />

                  <div>
                    <div className="text-xs font-semibold text-white/85">
                      {t.name}
                    </div>

                    <div className="text-[10px] text-white/40">
                      {t.meta}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ CTA STRIP ══════════════════ */}
      <section className="px-6 py-16">
        <div
          className="mx-auto max-w-2xl rounded-2xl py-12 px-8 text-center relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${OR} 0%, #f5a623 100%)`,
            boxShadow: `0 24px 64px ${OR}40`,
          }}
        >
          <div
            className="absolute -top-16 -right-16 w-52 h-52 rounded-full bg-white/10 blur-2xl"
            aria-hidden="true"
          />

          <div
            className="absolute -bottom-16 -left-16 w-52 h-52 rounded-full bg-white/10 blur-2xl"
            aria-hidden="true"
          />

          <div
            className="relative h-12 w-12 mx-auto rounded-2xl flex items-center justify-center mb-5"
            style={{ backgroundColor: `${DARK}50` }}
          >
            <WalletCards className="h-6 w-6 text-white" />
          </div>

          <h2 className="relative text-2xl sm:text-3xl font-extrabold text-white mb-3">
            Ready to own your finances?
          </h2>

          <p className="relative text-white/78 text-sm mb-8 max-w-sm mx-auto">
            Save tracks under 45 seconds — 100% Free forever.
          </p>

          <div className="relative flex flex-wrap justify-center gap-3">
            <Link
              to="/register"
              id="cta-get-started"
              className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold transition-all hover:brightness-105 active:scale-95"
              style={{
                backgroundColor: DARK,
                color: OR,
              }}
            >
              Create Free Account
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/login"
              id="cta-login"
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium text-white border border-white/35 hover:bg-white/10 transition-all active:scale-95"
            >
              Login If Interested
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════ FOOTER ══════════════════ */}
      <footer
        className="border-t px-6 py-10"
        style={{
          borderColor: BORDER,
          backgroundColor: ESPRESSO,
        }}
      >
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-8 mb-8">
            <Link to="/">
              <BrandLogo className="opacity-80 hover:opacity-100 transition-opacity" />
            </Link>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-white/40">
              {NAV.map((n) => (
                <a
                  key={n.label}
                  href={n.href}
                  className="hover:text-white/70 transition-colors"
                >
                  {n.label}
                </a>
              ))}

              <a
                href="#"
                className="hover:text-white/70 transition-colors"
              >
                Privacy Policy
              </a>

              <a
                href="#"
                className="hover:text-white/70 transition-colors"
              >
                Terms
              </a>
            </div>

            <div className="flex items-center gap-3">
              {[MessageCircle, Code2, Camera].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="h-8 w-8 rounded-lg flex items-center justify-center text-white/35 hover:text-white/70 transition-colors"
                  style={{
                    backgroundColor: "rgba(255,255,255,0.06)",
                  }}
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div
            className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t text-[11px] text-white/28"
            style={{ borderColor: BORDER }}
          >
            <p>
              © {new Date().getFullYear()} Expense Tracker. Made with
              ❤️ for students.
            </p>

            <p>Security · Support</p>
          </div>
        </div>
      </footer>
    </div>
  )
}