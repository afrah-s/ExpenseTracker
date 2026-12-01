import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Link, useNavigate, useLocation } from "react-router-dom"
import { BarChart3, ArrowLeft, Eye, EyeOff } from "lucide-react"

import { client } from "../lib/api/client"
import { tokenStore } from "../auth/tokenStore"
import { useAuth } from "../auth/AuthProvider"

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
})

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { setUser } = useAuth()

  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const from = location.state?.from?.pathname || "/dashboard"

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    try {
      setIsLoading(true)
      setError("")

      const res = await client.post("/auth/login", values)
      const data = res.data.data

      tokenStore.set(data.accessToken)
      setUser(data.user)

      navigate(from, { replace: true })
    } catch (err: any) {
      setError(err.response?.data?.error?.message || "Login failed")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col text-white"
      style={{
        backgroundColor: "#0d0906",
        backgroundImage: `
          linear-gradient(rgba(249,127,13,0.045) 1px, transparent 1px),
          linear-gradient(90deg, rgba(249,127,13,0.045) 1px, transparent 1px)
        `,
        backgroundSize: "32px 32px",
      }}
    >
      {/* ───────────────────── TOP BAR ───────────────────── */}
      <header
        className="h-16 flex items-center justify-between px-5 sm:px-6 border-b"
        style={{
          borderColor: "rgba(249,127,13,0.10)",
          backgroundColor: "rgba(8,5,3,0.72)",
        }}
      >
        {/* Back link */}
        <Link
          to="/"
          className="group flex items-center gap-2 text-sm transition-colors"
          style={{ color: "rgba(255,255,255,0.62)" }}
        >
          <ArrowLeft
            className="h-4 w-4 transition-transform group-hover:-translate-x-0.5"
            style={{ color: "#F97F0D" }}
          />

          <span className="group-hover:text-white transition-colors">
            Back to Expense Tracker
          </span>
        </Link>

        {/* System status */}
        <div
          className="flex items-center gap-2 text-xs sm:text-sm"
          style={{ color: "rgba(255,255,255,0.55)" }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{
              backgroundColor: "#22c55e",
              boxShadow: "0 0 10px rgba(34,197,94,0.65)",
            }}
          />

          <span>Systems Operational</span>
        </div>
      </header>

      {/* ───────────────────── MAIN ───────────────────── */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-10 sm:py-14">

        {/* Login Card */}
        <div
          className="w-full max-w-[450px] rounded-[26px] border p-7 sm:p-10"
          style={{
            backgroundColor: "rgba(25,16,10,0.94)",
            borderColor: "rgba(249,127,13,0.18)",
            boxShadow: `
              0 25px 80px rgba(0,0,0,0.45),
              0 0 45px rgba(249,127,13,0.045)
            `,
          }}
        >
          {/* ───────────────── BRAND ───────────────── */}
          <div className="flex flex-col items-center text-center">

            <div
              className="h-12 w-12 rounded-xl flex items-center justify-center mb-4"
              style={{
                background: "linear-gradient(135deg, #ff7a00 0%, #f59a3b 100%)",
                boxShadow: "0 5px 25px rgba(249,127,13,0.28)",
              }}
            >
              <BarChart3
                className="h-6 w-6"
                strokeWidth={3}
                style={{ color: "#140b03" }}
              />
            </div>

            <div className="text-[23px] font-extrabold tracking-tight">
              <span className="text-white">Expense</span>
              <span style={{ color: "#F97F0D" }}>Tracker</span>
            </div>

            <h1 className="mt-8 text-[28px] sm:text-[30px] font-extrabold tracking-tight">
              Welcome Back
            </h1>

            <p
              className="mt-2 text-sm sm:text-[15px]"
              style={{ color: "rgba(255,255,255,0.48)" }}
            >
              Enter your credentials to access your account
            </p>
          </div>

          {/* ───────────────── FORM ───────────────── */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mt-8 space-y-5"
          >
            {/* Error */}
            {error && (
              <div
                className="rounded-xl px-4 py-3 text-sm"
                style={{
                  color: "#ff8b8b",
                  backgroundColor: "rgba(255,75,75,0.08)",
                  border: "1px solid rgba(255,75,75,0.16)",
                }}
              >
                {error}
              </div>
            )}

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold mb-2"
                style={{ color: "rgba(255,255,255,0.78)" }}
              >
                Email
              </label>

              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                {...register("email")}
                className="w-full h-12 rounded-xl px-4 text-sm outline-none transition-all placeholder:text-white/20"
                style={{
                  backgroundColor: "#100b07",
                  border: errors.email
                    ? "1px solid rgba(239,68,68,0.55)"
                    : "1px solid rgba(255,255,255,0.09)",
                  color: "white",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "#F97F0D"
                  e.currentTarget.style.boxShadow =
                    "0 0 0 3px rgba(249,127,13,0.10)"
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = errors.email
                    ? "rgba(239,68,68,0.55)"
                    : "rgba(255,255,255,0.09)"
                  e.currentTarget.style.boxShadow = "none"
                }}
              />

              {errors.email && (
                <p className="mt-1.5 text-xs text-red-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="password"
                  className="text-sm font-semibold"
                  style={{ color: "rgba(255,255,255,0.78)" }}
                >
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-sm font-medium transition-colors hover:text-orange-300"
                  style={{ color: "#F97F0D" }}
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  {...register("password")}
                  className="w-full h-12 rounded-xl px-4 pr-12 text-sm outline-none transition-all placeholder:text-white/20"
                  style={{
                    backgroundColor: "#100b07",
                    border: errors.password
                      ? "1px solid rgba(239,68,68,0.55)"
                      : "1px solid rgba(255,255,255,0.09)",
                    color: "white",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = "#F97F0D"
                    e.currentTarget.style.boxShadow =
                      "0 0 0 3px rgba(249,127,13,0.10)"
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = errors.password
                      ? "rgba(239,68,68,0.55)"
                      : "rgba(255,255,255,0.09)"
                    e.currentTarget.style.boxShadow = "none"
                  }}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
                  style={{ color: "rgba(255,255,255,0.35)" }}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              {errors.password && (
                <p className="mt-1.5 text-xs text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Sign In */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-xl font-bold text-sm transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
              style={{
                backgroundColor: "#f5f5f5",
                color: "#17120e",
                boxShadow: "0 5px 20px rgba(0,0,0,0.18)",
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.backgroundColor = "#ffffff"
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#f5f5f5"
              }}
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3 py-1">
              <div
                className="h-px flex-1"
                style={{ backgroundColor: "rgba(255,255,255,0.07)" }}
              />

              <span
                className="text-xs font-medium"
                style={{ color: "rgba(255,255,255,0.30)" }}
              >
                OR
              </span>

              <div
                className="h-px flex-1"
                style={{ backgroundColor: "rgba(255,255,255,0.07)" }}
              />
            </div>

            {/* Google-style button */}
            <button
              type="button"
              className="w-full h-11 rounded-xl flex items-center justify-center gap-3 text-sm font-semibold transition-all hover:bg-white/[0.04]"
              style={{
                border: "1px solid rgba(255,255,255,0.08)",
                color: "rgba(255,255,255,0.68)",
                backgroundColor: "rgba(255,255,255,0.015)",
              }}
            >
              <span className="text-base font-bold">
                <span style={{ color: "#4285F4" }}>G</span>
              </span>

              Continue with Google
            </button>
          </form>

          {/* ───────────────── SIGN UP ───────────────── */}
          <div
            className="mt-7 pt-6 text-center border-t"
            style={{ borderColor: "rgba(255,255,255,0.06)" }}
          >
            <p
              className="text-sm"
              style={{ color: "rgba(255,255,255,0.48)" }}
            >
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold hover:text-orange-300 transition-colors"
                style={{ color: "#F97F0D" }}
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>

        {/* ───────────────── FOOTER LINKS ───────────────── */}
        <div className="mt-8 flex flex-wrap justify-center items-center gap-4 text-xs">
          <a
            href="#"
            className="hover:text-white transition-colors"
            style={{ color: "rgba(255,255,255,0.34)" }}
          >
            Privacy Policy
          </a>

          <span style={{ color: "rgba(255,255,255,0.18)" }}>•</span>

          <a
            href="#"
            className="hover:text-white transition-colors"
            style={{ color: "rgba(255,255,255,0.34)" }}
          >
            Terms of Service
          </a>

          <span style={{ color: "rgba(255,255,255,0.18)" }}>•</span>

          <a
            href="#"
            className="hover:text-white transition-colors"
            style={{ color: "rgba(255,255,255,0.34)" }}
          >
            Help Center
          </a>
        </div>
      </main>

      {/* ───────────────────── COPYRIGHT ───────────────────── */}
      <footer className="pb-5 text-center">
        <p
          className="text-xs"
          style={{ color: "rgba(255,255,255,0.25)" }}
        >
          © {new Date().getFullYear()} Expense Tracker Inc. All rights reserved.
        </p>
      </footer>
    </div>
  )
}
