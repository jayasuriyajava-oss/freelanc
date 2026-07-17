'use client'

import * as React from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '@/lib/utils'
import type { Size, Variant } from '@/types/ui'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: Variant
  size?: Size
  isLoading?: boolean
  leadingIcon?: React.ReactNode
  trailingIcon?: React.ReactNode
  children?: React.ReactNode
}

// ─── Variants ────────────────────────────────────────────────────────────────

const variantStyles: Record<Variant, string> = {
  default:
    'bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary)]/90 shadow-sm',
  primary:
    'bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary)]/90 shadow-sm',
  secondary:
    'bg-[var(--secondary)] text-[var(--secondary-foreground)] hover:bg-[var(--secondary)]/80',
  destructive:
    'bg-[var(--destructive)] text-[var(--destructive-foreground)] hover:bg-[var(--destructive)]/90',
  ghost:
    'hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)] bg-transparent',
  outline:
    'border border-[var(--border)] bg-transparent hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]',
  link: 'text-[var(--primary)] underline-offset-4 hover:underline bg-transparent',
  success:
    'bg-[var(--success)] text-[var(--success-foreground)] hover:bg-[var(--success)]/90',
  warning:
    'bg-[var(--warning)] text-[var(--warning-foreground)] hover:bg-[var(--warning)]/90',
}

const sizeStyles: Record<Size, string> = {
  xs: 'h-7 px-2.5 text-xs gap-1.5 rounded-[var(--radius-sm)]',
  sm: 'h-9 px-3 text-sm gap-2 rounded-[var(--radius-md)]',
  md: 'h-10 px-4 text-sm gap-2 rounded-[var(--radius-md)]',
  lg: 'h-11 px-6 text-base gap-2.5 rounded-[var(--radius-lg)]',
  xl: 'h-14 px-8 text-lg gap-3 rounded-[var(--radius-xl)]',
}

// ─── Component ───────────────────────────────────────────────────────────────

const Spinner = ({ size }: { size: Size }) => {
  const spinnerSize: Record<Size, string> = {
    xs: 'size-3',
    sm: 'size-3.5',
    md: 'size-4',
    lg: 'size-5',
    xl: 'size-6',
  }
  return (
    <svg
      className={cn('animate-spin shrink-0', spinnerSize[size])}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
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

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'default',
      size = 'md',
      isLoading = false,
      disabled,
      leadingIcon,
      trailingIcon,
      children,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading

    return (
      <motion.button
        ref={ref}
        disabled={isDisabled}
        aria-disabled={isDisabled}
        aria-busy={isLoading}
        whileTap={isDisabled ? {} : { scale: 0.97 }}
        whileHover={isDisabled ? {} : { scale: 1.01 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        className={cn(
          // Base
          'inline-flex items-center justify-center font-medium',
          'select-none whitespace-nowrap',
          'transition-colors duration-[var(--duration-fast)]',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]',
          // Disabled
          'disabled:pointer-events-none disabled:opacity-50',
          // Variant + Size
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {isLoading ? (
          <Spinner size={size} />
        ) : (
          leadingIcon && (
            <span aria-hidden="true" className="shrink-0">
              {leadingIcon}
            </span>
          )
        )}
        {children}
        {!isLoading && trailingIcon && (
          <span aria-hidden="true" className="shrink-0">
            {trailingIcon}
          </span>
        )}
      </motion.button>
    )
  }
)

Button.displayName = 'Button'
