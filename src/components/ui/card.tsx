'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'ghost' | 'outlined' | 'elevated'
  isHoverable?: boolean
  isLoading?: boolean
}

export type CardHeaderProps = React.HTMLAttributes<HTMLDivElement>
export type CardBodyProps = React.HTMLAttributes<HTMLDivElement>
export type CardFooterProps = React.HTMLAttributes<HTMLDivElement>
export type CardTitleProps = React.HTMLAttributes<HTMLHeadingElement>
export type CardDescriptionProps = React.HTMLAttributes<HTMLParagraphElement>

// ─── Styles ───────────────────────────────────────────────────────────────────

const variantStyles: Record<NonNullable<CardProps['variant']>, string> = {
  default: 'border border-[var(--border)] bg-[var(--card)] shadow-sm',
  ghost: 'bg-transparent',
  outlined: 'border-2 border-[var(--border)] bg-[var(--card)]',
  elevated: 'bg-[var(--card)] shadow-md border border-[var(--border)]/50',
}

// ─── Sub-components ───────────────────────────────────────────────────────────

export const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex flex-col gap-1.5 p-6', className)} {...props} />
  )
)
CardHeader.displayName = 'CardHeader'

export const CardTitle = React.forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, children, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn(
        'text-xl font-semibold leading-tight tracking-tight text-[var(--card-foreground)]',
        className
      )}
      {...props}
    >
      {children}
    </h3>
  )
)
CardTitle.displayName = 'CardTitle'

export const CardDescription = React.forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  ({ className, ...props }, ref) => (
    <p ref={ref} className={cn('text-sm text-[var(--muted-foreground)]', className)} {...props} />
  )
)
CardDescription.displayName = 'CardDescription'

export const CardBody = React.forwardRef<HTMLDivElement, CardBodyProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('p-6 pt-0', className)} {...props} />
  )
)
CardBody.displayName = 'CardBody'

export const CardFooter = React.forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex items-center p-6 pt-0', className)} {...props} />
  )
)
CardFooter.displayName = 'CardFooter'

// ─── Root Card ────────────────────────────────────────────────────────────────

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      variant = 'default',
      isHoverable = false,
      isLoading = false,
      children,
      // Destructure event handlers that conflict with Framer Motion types
      onClick,
      onMouseEnter,
      onMouseLeave,
      onFocus,
      onBlur,
      ...rest
    },
    ref
  ) => {
    const content = isLoading ? (
      <div
        className="flex flex-col gap-4 p-6"
        aria-busy="true"
        aria-label="Loading content"
      >
        <div className="h-4 w-3/4 animate-pulse rounded-[var(--radius-md)] bg-[var(--muted)]" />
        <div className="h-4 w-1/2 animate-pulse rounded-[var(--radius-md)] bg-[var(--muted)]" />
        <div className="h-20 animate-pulse rounded-[var(--radius-md)] bg-[var(--muted)]" />
      </div>
    ) : (
      children
    )

    return (
      <motion.div
        ref={ref}
        whileHover={isHoverable ? { y: -2 } : undefined}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        onClick={onClick as React.MouseEventHandler}
        onMouseEnter={onMouseEnter as React.MouseEventHandler}
        onMouseLeave={onMouseLeave as React.MouseEventHandler}
        onFocus={onFocus as React.FocusEventHandler}
        onBlur={onBlur as React.FocusEventHandler}
        className={cn(
          'flex flex-col rounded-[var(--radius-xl)] text-[var(--card-foreground)]',
          'overflow-hidden',
          variantStyles[variant],
          isHoverable && 'cursor-pointer transition-shadow hover:shadow-lg',
          className
        )}
        {...(rest as Record<string, unknown>)}
      >
        {content}
      </motion.div>
    )
  }
)

Card.displayName = 'Card'
