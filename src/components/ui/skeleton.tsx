'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular' | 'card'
  width?: string | number
  height?: string | number
  lines?: number
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  (
    {
      className,
      variant = 'rectangular',
      width,
      height,
      lines = 1,
      style,
      ...props
    },
    ref
  ) => {
    const baseClass =
      'animate-pulse bg-[var(--muted)] rounded-[var(--radius-md)]'

    if (variant === 'text') {
      return (
        <div
          ref={ref}
          role="status"
          aria-label="Loading text"
          className={cn('flex flex-col gap-2', className)}
          {...props}
        >
          {Array.from({ length: lines }).map((_, i) => (
            <div
              key={i}
              className={cn(
                baseClass,
                'h-4',
                // Last line is shorter for natural look
                i === lines - 1 && lines > 1 ? 'w-3/4' : 'w-full'
              )}
              style={i === 0 ? { width, ...style } : style}
            />
          ))}
        </div>
      )
    }

    if (variant === 'circular') {
      return (
        <div
          ref={ref}
          role="status"
          aria-label="Loading avatar"
          className={cn(
            baseClass,
            'rounded-[var(--radius-full)] shrink-0',
            className
          )}
          style={{ width: width ?? '2.5rem', height: height ?? '2.5rem', ...style }}
          {...props}
        />
      )
    }

    if (variant === 'card') {
      return (
        <div
          ref={ref}
          role="status"
          aria-label="Loading card"
          className={cn(
            'rounded-[var(--radius-xl)] border border-[var(--border)] p-6',
            'flex flex-col gap-4',
            className
          )}
          {...props}
        >
          <div className={cn(baseClass, 'h-4 w-1/2')} />
          <div className={cn(baseClass, 'h-4 w-full')} />
          <div className={cn(baseClass, 'h-4 w-3/4')} />
          <div className={cn(baseClass, 'h-24 w-full')} />
        </div>
      )
    }

    // Rectangular (default)
    return (
      <div
        ref={ref}
        role="status"
        aria-label="Loading"
        className={cn(baseClass, className)}
        style={{ width: width ?? '100%', height: height ?? '1rem', ...style }}
        {...props}
      />
    )
  }
)

Skeleton.displayName = 'Skeleton'
