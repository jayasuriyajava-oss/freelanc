'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import type { Size, Variant } from '@/types/ui'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: Extract<Size, 'sm' | 'md' | 'lg'>
  variant?: Extract<Variant, 'default' | 'destructive'>
  leadingIcon?: React.ReactNode
  trailingIcon?: React.ReactNode
  isLoading?: boolean
  error?: string
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const sizeStyles: Record<string, string> = {
  sm: 'h-8 px-3 text-xs rounded-[var(--radius-sm)]',
  md: 'h-10 px-3 text-sm rounded-[var(--radius-md)]',
  lg: 'h-12 px-4 text-base rounded-[var(--radius-lg)]',
}

const variantStyles: Record<string, string> = {
  default:
    'border-[var(--input)] focus-visible:border-[var(--ring)] focus-visible:ring-[var(--ring)]/20',
  destructive:
    'border-[var(--destructive)] focus-visible:border-[var(--destructive)] focus-visible:ring-[var(--destructive)]/20',
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      size = 'md',
      variant = 'default',
      type = 'text',
      leadingIcon,
      trailingIcon,
      isLoading,
      disabled,
      error,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading
    const finalVariant = error ? 'destructive' : variant

    return (
      <div className="flex flex-col gap-1.5 w-full">
        <div className="relative flex items-center">
          {leadingIcon && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3 text-[var(--muted-foreground)]"
            >
              {leadingIcon}
            </span>
          )}
          <input
            ref={ref}
            type={type}
            disabled={isDisabled}
            aria-disabled={isDisabled}
            aria-invalid={!!error}
            className={cn(
              // Base
              'w-full border bg-[var(--background)] text-[var(--foreground)]',
              'placeholder:text-[var(--muted-foreground)]',
              'transition-all duration-[var(--duration-fast)]',
              'focus-visible:outline-none focus-visible:ring-2',
              // Disabled
              'disabled:cursor-not-allowed disabled:opacity-50',
              // Variant + Size
              variantStyles[finalVariant],
              sizeStyles[size],
              // Icon padding adjustments
              leadingIcon && 'pl-9',
              trailingIcon && 'pr-9',
              className
            )}
            {...props}
          />
          {trailingIcon && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3 text-[var(--muted-foreground)]"
            >
              {trailingIcon}
            </span>
          )}
        </div>
        {error && (
          <span className="text-xs font-medium text-[var(--destructive)]" role="alert">
            {error}
          </span>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
