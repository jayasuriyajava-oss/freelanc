// AuthLayout — centered card layout for sign-in, sign-up, reset password pages.
// Server Component safe — no client-only APIs used here.

import * as React from 'react'
import Link from 'next/link'
import { PanelLeft } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AuthLayoutProps {
  children: React.ReactNode
  title?: string
  description?: string
  showLogo?: boolean
  logoHref?: string
  appName?: string
  footer?: React.ReactNode
  className?: string
}

// ─── Component ───────────────────────────────────────────────────────────────

export function AuthLayout({
  children,
  title,
  description,
  showLogo = true,
  logoHref = '/',
  appName = 'LifeQuest AI',
  footer,
  className,
}: AuthLayoutProps) {
  return (
    <div
      className={cn(
        'min-h-screen flex flex-col items-center justify-center',
        'bg-[var(--muted)] px-4 py-12',
        className
      )}
    >
      {/* Logo */}
      {showLogo && (
        <Link
          href={logoHref}
          aria-label={`${appName} home`}
          className="flex items-center gap-2 mb-8 focus-visible:outline-2 focus-visible:outline-[var(--ring)] rounded-[var(--radius-md)]"
        >
          <div className="size-8 rounded-[var(--radius-md)] bg-[var(--primary)] flex items-center justify-center">
            <PanelLeft className="size-4 text-[var(--primary-foreground)]" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold text-[var(--foreground)]">{appName}</span>
        </Link>
      )}

      {/* Card */}
      <div
        className={cn(
          'w-full max-w-sm',
          'bg-[var(--card)] text-[var(--card-foreground)]',
          'rounded-[var(--radius-2xl)] border border-[var(--border)] shadow-sm',
          'p-8 flex flex-col gap-6'
        )}
      >
        {/* Header */}
        {(title || description) && (
          <div className="flex flex-col gap-2 text-center">
            {title && (
              <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
                {title}
              </h1>
            )}
            {description && (
              <p className="text-sm text-[var(--muted-foreground)]">{description}</p>
            )}
          </div>
        )}

        {/* Slot */}
        <div>{children}</div>
      </div>

      {/* Footer */}
      {footer && (
        <div className="mt-6 text-center text-sm text-[var(--muted-foreground)]">
          {footer}
        </div>
      )}
    </div>
  )
}
