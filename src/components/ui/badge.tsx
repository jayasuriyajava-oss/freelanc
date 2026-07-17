'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import type { Variant, Size } from '@/types/ui'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: Variant
  size?: Extract<Size, 'sm' | 'md' | 'lg'>
  dot?: boolean
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const variantStyles: Record<string, string> = {
  default:
    'bg-[var(--primary)] text-[var(--primary-foreground)]',
  primary:
    'bg-[var(--primary)] text-[var(--primary-foreground)]',
  secondary:
    'bg-[var(--secondary)] text-[var(--secondary-foreground)]',
  destructive:
    'bg-[var(--destructive)] text-[var(--destructive-foreground)]',
  ghost:
    'bg-[var(--muted)] text-[var(--muted-foreground)]',
  outline:
    'border border-[var(--border)] text-[var(--foreground)] bg-transparent',
  link: 'text-[var(--primary)] underline bg-transparent',
  success:
    'bg-[var(--success)] text-[var(--success-foreground)]',
  warning:
    'bg-[var(--warning)] text-[var(--warning-foreground)]',
}

const sizeStyles: Record<string, string> = {
  sm: 'h-5 px-2 text-xs',
  md: 'h-6 px-2.5 text-xs',
  lg: 'h-7 px-3 text-sm',
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  (
    { className, variant = 'default', size = 'md', dot = false, children, ...props },
    ref
  ) => {
    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center gap-1.5 font-medium',
          'rounded-[var(--radius-full)] whitespace-nowrap select-none',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {dot && (
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-current opacity-75 shrink-0"
          />
        )}
        {children}
      </span>
    )
  }
)

Badge.displayName = 'Badge'
