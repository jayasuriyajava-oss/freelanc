'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import type { Size, Variant } from '@/types/ui'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SpinnerProps extends React.SVGAttributes<SVGElement> {
  size?: Size
  variant?: Extract<Variant, 'default' | 'primary' | 'secondary' | 'destructive'>
  label?: string
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const sizeStyles: Record<Size, string> = {
  xs: 'size-3',
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-8',
  xl: 'size-12',
}

const variantStyles: Record<string, string> = {
  default: 'text-[var(--foreground)]',
  primary: 'text-[var(--primary)]',
  secondary: 'text-[var(--muted-foreground)]',
  destructive: 'text-[var(--destructive)]',
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Spinner = React.forwardRef<SVGSVGElement, SpinnerProps>(
  (
    {
      className,
      size = 'md',
      variant = 'primary',
      label = 'Loading…',
      ...props
    },
    ref
  ) => {
    return (
      <svg
        ref={ref}
        role="status"
        aria-label={label}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        className={cn(
          'animate-spin shrink-0',
          sizeStyles[size],
          variantStyles[variant],
          className
        )}
        {...props}
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
        />
      </svg>
    )
  }
)

Spinner.displayName = 'Spinner'
