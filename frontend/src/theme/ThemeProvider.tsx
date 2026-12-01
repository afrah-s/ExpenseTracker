import { createContext, useEffect, useState } from "react"

export type Theme = "dark" | "light" | "system"
export type Accent = "brand-orange" | "espresso" | "ocean" | "emerald" | "violet" | "rose" | "teal" | "slate"

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  defaultAccent?: Accent
  storageKey?: string
}

type ThemeProviderState = {
  theme: Theme
  accent: Accent
  setTheme: (theme: Theme) => void
  setAccent: (accent: Accent) => void
}

export const ThemeProviderContext = createContext<ThemeProviderState>({
  theme: "system",
  accent: "brand-orange",
  setTheme: () => null,
  setAccent: () => null,
})

export function ThemeProvider({
  children,
  defaultTheme = "system",
  defaultAccent = "brand-orange",
  storageKey = "spendtracker-ui",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem(storageKey + "-mode") as Theme) || defaultTheme
  )
  const [accent, setAccent] = useState<Accent>(
    () => (localStorage.getItem(storageKey + "-accent") as Accent) || defaultAccent
  )

  useEffect(() => {
    const root = window.document.documentElement

    root.classList.remove("light", "dark")
    
    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light"
      root.classList.add(systemTheme)
    } else {
      root.classList.add(theme)
    }
  }, [theme])

  useEffect(() => {
    const root = window.document.documentElement
    root.setAttribute("data-accent", accent)
  }, [accent])

  const value = {
    theme,
    accent,
    setTheme: (theme: Theme) => {
      localStorage.setItem(storageKey + "-mode", theme)
      setTheme(theme)
    },
    setAccent: (accent: Accent) => {
      localStorage.setItem(storageKey + "-accent", accent)
      setAccent(accent)
    }
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}
