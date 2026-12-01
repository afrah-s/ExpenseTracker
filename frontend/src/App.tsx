import { BrowserRouter, Routes, Route } from "react-router-dom"
import { LoginPage } from "./pages/LoginPage"
import { RegisterPage } from "./pages/RegisterPage"
import { LandingPage } from "./pages/LandingPage"
import { RequireAuth } from "./components/shared/RequireAuth"
import { AuthProvider } from "./auth/AuthProvider"
import { ThemeProvider } from "./theme/ThemeProvider"
import { AppLayout } from "./components/layout/AppLayout"
import { DashboardPage } from "./pages/DashboardPage"
import { ExpensesPage } from "./pages/ExpensesPage"
import { BudgetsPage } from "./pages/BudgetsPage"
import { AnalyticsPage } from "./pages/AnalyticsPage"
import { InsightsPage } from "./pages/InsightsPage"
import { RewardsPage } from "./pages/RewardsPage"
import { SettingsPage } from "./pages/SettingsPage"
import { WalletPage } from "./pages/WalletPage"
import { MonthProvider } from "./month/MonthContext"

export function App() {
  return (
    <ThemeProvider defaultTheme="system" defaultAccent="brand-orange">
      <AuthProvider>
        <BrowserRouter>
          <MonthProvider>
          <Routes>
            {/* Public landing page */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected app routes */}
            <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/expenses" element={<ExpensesPage />} />
              <Route path="/budgets" element={<BudgetsPage />} />
              <Route path="/wallet" element={<WalletPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/insights" element={<InsightsPage />} />
              <Route path="/rewards" element={<RewardsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Routes>
          </MonthProvider>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
