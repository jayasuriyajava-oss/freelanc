'use client'

// Root providers — compose all app-level providers here.
// Add new providers in this file only. Never scatter them across layouts.

import * as React from 'react'
import { ThemeProvider, type ThemeProviderProps } from './theme-provider'
import { ToastProvider } from '@/components/ui/toast'
import { AuthProvider } from './auth-provider'
import { AppStoreProvider } from './app-store-provider'

export interface AppProvidersProps extends Pick<ThemeProviderProps, 'defaultTheme'> {
  children: React.ReactNode
}

export function AppProviders({ children, defaultTheme = 'system' }: AppProvidersProps) {
  return (
    <ThemeProvider defaultTheme={defaultTheme}>
      <ToastProvider>
        <AuthProvider>
          <AppStoreProvider>{children}</AppStoreProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
