'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { AlertCircle, RefreshCcw } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ErrorStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string
  description?: string
  onRetry?: () => void
  retryLabel?: string
  icon?: React.ReactNode
  size?: 'sm' | 'md' | 'lg'
  /** Compact variant for inline errors */
  inline?: boolean
}

// ─── Component ───────────────────────────────────────────────────────────────

const sizeConfig: Record<string, { wrapper: string; title: string; desc: string }> = {
  sm: { wrapper: 'py-8 gap-3', title: 'text-sm font-semibold', desc: 'text-xs' },
  md: { wrapper: 'py-12 gap-4', title: 'text-base font-semibold', desc: 'text-sm' },
  lg: { wrapper: 'py-16 gap-5', title: 'text-xl font-semibold', desc: 'text-base' },
}

export function ErrorState({
  className,
  title = 'Something went wrong',
  description = 'An unexpected error occurred. Please try again.',
  onRetry,
  retryLabel = 'Try again',
  icon,
  size = 'md',
  inline = false,
  ...props
}: ErrorStateProps) {
  const { wrapper, title: titleSize, desc: descSize } = sizeConfig[size]

  if (inline) {
    return (
      <div
        role="alert"
        className={cn(
          'flex items-start gap-3 rounded-[var(--radius-lg)] p-4',
          'border border-[var(--destructive)]/30 bg-[var(--destructive)]/5',
          className
        )}
        {...props}
      >
        <AlertCircle
          className="size-4 shrink-0 mt-0.5 text-[var(--destructive)]"
          aria-hidden="true"
        />
        <div className="flex flex-col gap-1 flex-1">
          <p className="text-sm font-semibold text-[var(--destructive)]">{title}</p>
          {description && (
            <p className="text-xs text-[var(--muted-foreground)]">{description}</p>
          )}
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            aria-label={retryLabel}
            className={cn(
              'shrink-0 p-1.5 rounded-[var(--radius-sm)]',
              'text-[var(--destructive)] hover:bg-[var(--destructive)]/10',
              'transition-colors duration-[var(--duration-fast)]',
              'focus-visible:outline-2 focus-visible:outline-[var(--ring)]'
            )}
          >
            <RefreshCcw className="size-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    )
  }

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center text-center px-6',
        wrapper,
        className
      )}
      {...props}
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col items-center gap-4"
      >
        <div
          aria-hidden="true"
          className="size-14 rounded-[var(--radius-xl)] flex items-center justify-center bg-[var(--destructive)]/10 text-[var(--destructive)]"
        >
          {icon ?? <AlertCircle className="size-7" />}
        </div>
        <p className={cn(titleSize, 'text-[var(--foreground)]')}>{title}</p>
        <p className={cn(descSize, 'text-[var(--muted-foreground)] max-w-sm leading-relaxed')}>
          {description}
        </p>
        {onRetry && (
          <button
            onClick={onRetry}
            className={cn(
              'inline-flex items-center gap-2 h-9 px-4 text-sm font-medium',
              'rounded-[var(--radius-md)] border border-[var(--border)]',
              'hover:bg-[var(--muted)] transition-colors duration-[var(--duration-fast)]',
              'focus-visible:outline-2 focus-visible:outline-[var(--ring)]'
            )}
          >
            <RefreshCcw className="size-4" aria-hidden="true" />
            {retryLabel}
          </button>
        )}
      </motion.div>
    </div>
  )
}
