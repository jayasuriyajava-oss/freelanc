'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  variant?: 'default' | 'destructive'
  isLoading?: boolean
  resize?: 'none' | 'vertical' | 'horizontal' | 'both'
}

// ─── Component ───────────────────────────────────────────────────────────────

const resizeStyles: Record<NonNullable<TextareaProps['resize']>, string> = {
  none: 'resize-none',
  vertical: 'resize-y',
  horizontal: 'resize-x',
  both: 'resize',
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      variant = 'default',
      isLoading,
      disabled,
      resize = 'vertical',
      rows = 4,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading

    return (
      <textarea
        ref={ref}
        rows={rows}
        disabled={isDisabled}
        aria-disabled={isDisabled}
        className={cn(
          // Base
          'w-full border bg-[var(--background)] text-[var(--foreground)]',
          'px-3 py-2 text-sm rounded-[var(--radius-md)]',
          'placeholder:text-[var(--muted-foreground)]',
          'transition-all duration-[var(--duration-fast)]',
          'focus-visible:outline-none focus-visible:ring-2',
          // Disabled
          'disabled:cursor-not-allowed disabled:opacity-50',
          // Variant
          variant === 'default'
            ? 'border-[var(--input)] focus-visible:border-[var(--ring)] focus-visible:ring-[var(--ring)]/20'
            : 'border-[var(--destructive)] focus-visible:border-[var(--destructive)] focus-visible:ring-[var(--destructive)]/20',
          // Resize
          resizeStyles[resize],
          className
        )}
        {...props}
      />
    )
  }
)

Textarea.displayName = 'Textarea'
