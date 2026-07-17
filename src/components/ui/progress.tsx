'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number
  max?: number
  size?: 'xs' | 'sm' | 'md' | 'lg'
  variant?: 'default' | 'success' | 'warning' | 'destructive'
  label?: string
  showValue?: boolean
  indeterminate?: boolean
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const sizeStyles: Record<string, string> = {
  xs: 'h-1',
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
}

const variantStyles: Record<string, string> = {
  default: 'bg-[var(--primary)]',
  success: 'bg-[var(--success)]',
  warning: 'bg-[var(--warning)]',
  destructive: 'bg-[var(--destructive)]',
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      className,
      value,
      max = 100,
      size = 'md',
      variant = 'default',
      label,
      showValue = false,
      indeterminate = false,
      ...props
    },
    ref
  ) => {
    const pct = Math.min(Math.max((value / max) * 100, 0), 100)
    const labelId = React.useId()

    return (
      <div className={cn('flex flex-col gap-1.5 w-full', className)} ref={ref}>
        {(label || showValue) && (
          <div className="flex items-center justify-between">
            {label && (
              <span
                id={labelId}
                className="text-xs font-medium text-[var(--muted-foreground)]"
              >
                {label}
              </span>
            )}
            {showValue && !indeterminate && (
              <span className="text-xs font-medium text-[var(--foreground)] tabular-nums">
                {Math.round(pct)}%
              </span>
            )}
          </div>
        )}
        <div
          role="progressbar"
          aria-valuenow={indeterminate ? undefined : value}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-label={label}
          aria-labelledby={label ? labelId : undefined}
          aria-valuetext={indeterminate ? 'Loading...' : `${Math.round(pct)}%`}
          className={cn(
            'relative w-full overflow-hidden rounded-[var(--radius-full)]',
            'bg-[var(--muted)]',
            sizeStyles[size]
          )}
          {...props}
        >
          {indeterminate ? (
            <motion.div
              className={cn(
                'absolute inset-y-0 w-1/3 rounded-[var(--radius-full)]',
                variantStyles[variant]
              )}
              animate={{ x: ['-100%', '400%'] }}
              transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
            />
          ) : (
            <motion.div
              className={cn(
                'h-full rounded-[var(--radius-full)]',
                variantStyles[variant]
              )}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          )}
        </div>
      </div>
    )
  }
)

Progress.displayName = 'Progress'
