'use client'

import * as React from 'react'
import type { ColorScheme } from '@/types/ui'

// ─── Types ────────────────────────────────────────────────────────────────────

interface ThemeContextValue {
  theme: ColorScheme
  resolvedTheme: 'light' | 'dark'
  setTheme: (theme: ColorScheme) => void
  toggleTheme: () => void
}

// ─── Context ──────────────────────────────────────────────────────────────────

const ThemeContext = React.createContext<ThemeContextValue | null>(null)

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useTheme(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within <ThemeProvider>')
  return ctx
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export interface ThemeProviderProps {
  children: React.ReactNode
  defaultTheme?: ColorScheme
  storageKey?: string
}

export function ThemeProvider({
  children,
  defaultTheme = 'system',
  storageKey = 'lifequest-theme',
}: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState<ColorScheme>(defaultTheme)

  // Restore persisted theme on mount
  React.useEffect(() => {
    const stored = localStorage.getItem(storageKey) as ColorScheme | null
    if (stored && ['light', 'dark', 'system'].includes(stored)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setThemeState(stored)
    }
  }, [storageKey])

  // Derive resolved theme from system preference when theme='system'
  const [systemPrefersDark, setSystemPrefersDark] = React.useState(false)

  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSystemPrefersDark(mq.matches)
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  const resolvedTheme: 'light' | 'dark' =
    theme === 'system' ? (systemPrefersDark ? 'dark' : 'light') : theme

  // Apply class to <html>
  React.useEffect(() => {
    const root = document.documentElement
    root.classList.remove('light', 'dark')
    root.classList.add(resolvedTheme)
    root.setAttribute('data-theme', resolvedTheme)
    root.style.colorScheme = resolvedTheme
  }, [resolvedTheme])

  const setTheme = React.useCallback(
    (next: ColorScheme) => {
      setThemeState(next)
      localStorage.setItem(storageKey, next)
    },
    [storageKey]
  )

  const toggleTheme = React.useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }, [resolvedTheme, setTheme])

  const value = React.useMemo(
    () => ({ theme, resolvedTheme, setTheme, toggleTheme }),
    [theme, resolvedTheme, setTheme, toggleTheme]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
