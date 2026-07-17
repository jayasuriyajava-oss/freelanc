'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LabelProps
  extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean
  optional?: boolean
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, required, optional, children, ...props }, ref) => {
    return (
      <label
        ref={ref}
        className={cn(
          'inline-flex items-center gap-1',
          'text-sm font-medium leading-none text-[var(--foreground)]',
          'peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
          className
        )}
        {...props}
      >
        {children}
        {required && (
          <span
            aria-label="required"
            className="text-[var(--destructive)]"
          >
            *
          </span>
        )}
        {optional && (
          <span className="text-xs font-normal text-[var(--muted-foreground)]">
            (optional)
          </span>
        )}
      </label>
    )
  }
)

Label.displayName = 'Label'
