import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Link, useNavigate } from "react-router-dom"
import { client } from "../lib/api/client"
import {
  BarChart3,
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react"

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
})

const ORANGE = "#F97F0D"
const DARK = "#0d0906"
const CARD = "#17100b"
const INPUT = "#ffffff"
const TEXT = "#f5eee7"
const MUTED = "#9a8f86"
const BORDER = "rgba(249, 127, 13, 0.16)"

export function RegisterPage() {
  const navigate = useNavigate()

  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  })

  async function onSubmit(values: z.infer<typeof registerSchema>) {
    try {
      setIsLoading(true)
      setError("")

      await client.post("/auth/signup", values)

      setSuccess(true)

      setTimeout(() => navigate("/login"), 2000)
    } catch (err: any) {
      setError(
        err.response?.data?.error?.message || "Registration failed"
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col relative overflow-hidden"
      style={{
        backgroundColor: DARK,
        color: TEXT,
      }}
    >
      {/* ============================================================
          BACKGROUND GRID
      ============================================================ */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)
          `,
          backgroundSize: "32px 32px",
          maskImage:
            "linear-gradient(to bottom, black 0%, black 80%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, black 0%, black 80%, transparent 100%)",
        }}
      />

      {/* subtle orange glow */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: "420px",
          height: "420px",
          left: "50%",
          top: "90px",
          transform: "translateX(-50%)",
          background: ORANGE,
          opacity: 0.045,
          filter: "blur(120px)",
          borderRadius: "50%",
        }}
      />

      {/* ============================================================
          TOP BAR
      ============================================================ */}
      <header
        className="relative z-10 flex items-center justify-between px-5 sm:px-7 py-4 border-b"
        style={{
          borderColor: "rgba(255,255,255,0.04)",
          backgroundColor: "rgba(13,9,6,0.72)",
        }}
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm transition-colors hover:text-white"
          style={{ color: "#b8aaa0" }}
        >
          <ArrowLeft
            className="h-4 w-4"
            style={{ color: ORANGE }}
          />
          <span>Back to Expense Tracker</span>
        </Link>

        <div
          className="flex items-center gap-2 text-xs"
          style={{ color: "#a69a91" }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{
              backgroundColor: "#18b879",
              boxShadow: "0 0 10px rgba(24,184,121,0.6)",
            }}
          />
          Systems Operational
        </div>
      </header>

      {/* ============================================================
          MAIN
      ============================================================ */}
      <main className="relative z-10 flex-1 flex items-start justify-center px-4 pt-8 sm:pt-10 pb-6">
        <div className="w-full max-w-[354px]">

          {/* ========================================================
              REGISTER CARD
          ======================================================== */}
          <div
            className="rounded-[22px] border px-7 py-7 sm:px-7 sm:py-7"
            style={{
              backgroundColor: CARD,
              borderColor: BORDER,
              boxShadow: `
                0 0 0 1px rgba(249,127,13,0.025),
                0 20px 60px rgba(0,0,0,0.38)
              `,
            }}
          >
            {/* ======================================================
                LOGO
            ====================================================== */}
            <div className="flex justify-center mb-5">
              <Link
                to="/"
                className="inline-flex items-center gap-2.5"
              >
                <div
                  className="h-11 w-11 rounded-[12px] flex items-center justify-center"
                  style={{
                    background:
                      "linear-gradient(135deg, #ff7900 0%, #ff951f 100%)",
                    boxShadow: `0 5px 22px ${ORANGE}40`,
                  }}
                >
                  <BarChart3
                    className="h-6 w-6"
                    strokeWidth={3}
                    style={{ color: "#201005" }}
                  />
                </div>

                <div className="text-[21px] font-extrabold tracking-tight">
                  <span style={{ color: "#f5f0eb" }}>
                    Expense
                  </span>
                  <span style={{ color: ORANGE }}>
                    Tracker
                  </span>
                </div>
              </Link>
            </div>

            {/* ======================================================
                HEADING
            ====================================================== */}
            <div className="text-center mb-6">
              <h1
                className="text-[22px] sm:text-[23px] font-extrabold tracking-tight"
                style={{ color: "#faf7f4" }}
              >
                Create an Account
              </h1>

              <p
                className="mt-2 text-[12px] leading-[1.45] max-w-[280px] mx-auto"
                style={{ color: MUTED }}
              >
                Join ExpenseTracker to start managing your daily
                campus finances
              </p>
            </div>

            {/* ======================================================
                FORM
            ====================================================== */}
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-3.5"
            >
              {/* ERROR */}
              {error && (
                <div
                  className="rounded-lg px-3 py-2.5 text-xs"
                  style={{
                    color: "#ff8f8f",
                    backgroundColor: "rgba(239,68,68,0.09)",
                    border:
                      "1px solid rgba(239,68,68,0.18)",
                  }}
                >
                  {error}
                </div>
              )}

              {/* SUCCESS */}
              {success && (
                <div
                  className="rounded-lg px-3 py-2.5 text-xs flex items-start gap-2"
                  style={{
                    color: "#4ade80",
                    backgroundColor:
                      "rgba(74,222,128,0.08)",
                    border:
                      "1px solid rgba(74,222,128,0.16)",
                  }}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />

                  <span>
                    Registration successful! Redirecting to
                    login...
                  </span>
                </div>
              )}

              {/* ====================================================
                  NAME
              ==================================================== */}
              <div>
                <label
                  htmlFor="name"
                  className="block mb-1.5 text-[12px] font-semibold"
                  style={{ color: "#ded5ce" }}
                >
                  Full Name
                </label>

                <input
                  id="name"
                  type="text"
                  placeholder="Alex Johnson"
                  {...register("name")}
                  className="w-full h-[36px] rounded-[9px] px-3 text-[12px] outline-none transition-all placeholder:text-gray-400"
                  style={{
                    backgroundColor: INPUT,
                    color: "#25201c",
                    border: "1px solid rgba(255,255,255,0.35)",
                  }}
                />

                {errors.name && (
                  <p
                    className="mt-1 text-[10px]"
                    style={{ color: "#ff7373" }}
                  >
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* ====================================================
                  EMAIL
              ==================================================== */}
              <div>
                <label
                  htmlFor="email"
                  className="block mb-1.5 text-[12px] font-semibold"
                  style={{ color: "#ded5ce" }}
                >
                  Email
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  {...register("email")}
                  className="w-full h-[36px] rounded-[9px] px-3 text-[12px] outline-none transition-all placeholder:text-gray-400"
                  style={{
                    backgroundColor: INPUT,
                    color: "#25201c",
                    border: "1px solid rgba(255,255,255,0.35)",
                  }}
                />

                {errors.email && (
                  <p
                    className="mt-1 text-[10px]"
                    style={{ color: "#ff7373" }}
                  >
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* ====================================================
                  PASSWORD
              ==================================================== */}
              <div>
                <label
                  htmlFor="password"
                  className="block mb-1.5 text-[12px] font-semibold"
                  style={{ color: "#ded5ce" }}
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    {...register("password")}
                    className="w-full h-[36px] rounded-[9px] pl-3 pr-10 text-[12px] outline-none transition-all placeholder:text-gray-400"
                    style={{
                      backgroundColor: INPUT,
                      color: "#25201c",
                      border:
                        "1px solid rgba(255,255,255,0.35)",
                    }}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((prev) => !prev)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: "#8b817b" }}
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                {/* PASSWORD REQUIREMENT */}
                {!errors.password && (
                  <div
                    className="mt-1 flex items-center gap-1 text-[9px]"
                    style={{ color: "#756b64" }}
                  >
                    <span className="text-[10px]">ⓘ</span>
                    Must be at least 8 characters with letters & numbers
                  </div>
                )}

                {errors.password && (
                  <p
                    className="mt-1 text-[10px]"
                    style={{ color: "#ff7373" }}
                  >
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* ====================================================
                  SIGN UP BUTTON
              ==================================================== */}
              <button
                type="submit"
                disabled={isLoading || success}
                className="w-full h-[36px] rounded-[9px] text-[12px] font-bold transition-all hover:brightness-105 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: "#f5f5f5",
                  color: "#29231f",
                  boxShadow:
                    "0 2px 10px rgba(0,0,0,0.18)",
                }}
              >
                {isLoading
                  ? "Creating account..."
                  : "Sign Up"}
              </button>

              {/* ====================================================
                  OR
              ==================================================== */}
              <div className="flex items-center gap-3 py-0.5">
                <div
                  className="h-px flex-1"
                  style={{
                    backgroundColor:
                      "rgba(255,255,255,0.055)",
                  }}
                />

                <span
                  className="text-[10px] font-medium"
                  style={{ color: "#675d56" }}
                >
                  OR
                </span>

                <div
                  className="h-px flex-1"
                  style={{
                    backgroundColor:
                      "rgba(255,255,255,0.055)",
                  }}
                />
              </div>

              {/* ====================================================
                  GOOGLE BUTTON
              ==================================================== */}
              <button
                type="button"
                className="w-full h-[34px] rounded-[9px] flex items-center justify-center gap-2 text-[11px] font-semibold transition-all hover:bg-white/[0.025]"
                style={{
                  backgroundColor: "transparent",
                  color: "#c1b8b1",
                  border:
                    "1px solid rgba(255,255,255,0.07)",
                }}
              >
                {/* Google G */}
                <span
                  className="text-[14px] font-bold"
                  style={{
                    background:
                      "linear-gradient(135deg,#4285F4 0%,#EA4335 35%,#FBBC05 65%,#34A853 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  G
                </span>

                Continue with Google
              </button>

              {/* ====================================================
                  DIVIDER
              ==================================================== */}
              <div
                className="h-px w-full mt-4"
                style={{
                  backgroundColor:
                    "rgba(255,255,255,0.045)",
                }}
              />

              {/* ====================================================
                  LOGIN LINK
              ==================================================== */}
              <div className="text-center pt-1">
                <span
                  className="text-[11px]"
                  style={{ color: "#8e847d" }}
                >
                  Already have an account?{" "}
                </span>

                <Link
                  to="/login"
                  className="text-[11px] font-semibold hover:underline"
                  style={{ color: ORANGE }}
                >
                  Sign in
                </Link>
              </div>
            </form>
          </div>

          {/* ========================================================
              FOOTER LINKS
          ======================================================== */}
          <div className="flex items-center justify-center gap-4 mt-8 flex-wrap">
            <a
              href="#"
              className="text-[10px] hover:text-white transition-colors"
              style={{ color: "#766c65" }}
            >
              Privacy Policy
            </a>

            <span
              className="text-[9px]"
              style={{ color: "#554c46" }}
            >
              •
            </span>

            <a
              href="#"
              className="text-[10px] hover:text-white transition-colors"
              style={{ color: "#766c65" }}
            >
              Terms of Service
            </a>

            <span
              className="text-[9px]"
              style={{ color: "#554c46" }}
            >
              •
            </span>

            <a
              href="#"
              className="text-[10px] hover:text-white transition-colors"
              style={{ color: "#766c65" }}
            >
              Help Center
            </a>

            <span
              className="text-[9px]"
              style={{ color: "#554c46" }}
            >
              •
            </span>

            <span
              className="text-[10px]"
              style={{ color: "#a69a91" }}
            >
              Free forever for students
            </span>
          </div>
        </div>
      </main>

      {/* ============================================================
          COPYRIGHT
      ============================================================ */}
      <footer className="relative z-10 pb-3 text-center">
        <p
          className="text-[10px]"
          style={{ color: "#625952" }}
        >
          © {new Date().getFullYear()} Expense Tracker Inc. All
          rights reserved.
        </p>
      </footer>
    </div>
  )
}