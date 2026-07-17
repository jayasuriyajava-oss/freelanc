'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import type { Size } from '@/types/ui'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string
  alt?: string
  fallback?: string
  size?: Size
  shape?: 'circle' | 'square'
}

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  max?: number
  size?: Size
  children: React.ReactNode
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const sizeStyles: Record<Size, string> = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-12 text-base',
  xl: 'size-16 text-xl',
}

// ─── Root ─────────────────────────────────────────────────────────────────────

export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      className,
      src,
      alt = '',
      fallback,
      size = 'md',
      shape = 'circle',
      ...props
    },
    ref
  ) => {
    const [imgError, setImgError] = React.useState(false)
    const showFallback = !src || imgError

    const initials = React.useMemo(() => {
      if (fallback) return fallback.slice(0, 2).toUpperCase()
      if (alt) {
        return alt
          .split(' ')
          .map((w) => w[0])
          .slice(0, 2)
          .join('')
          .toUpperCase()
      }
      return '?'
    }, [fallback, alt])

    return (
      <div
        ref={ref}
        role="img"
        aria-label={alt || 'Avatar'}
        className={cn(
          'relative inline-flex shrink-0 items-center justify-center overflow-hidden',
          'bg-[var(--muted)] text-[var(--muted-foreground)] font-medium',
          'select-none',
          shape === 'circle'
            ? 'rounded-[var(--radius-full)]'
            : 'rounded-[var(--radius-md)]',
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {!showFallback ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            className="size-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <span aria-hidden="true">{initials}</span>
        )}
      </div>
    )
  }
)
Avatar.displayName = 'Avatar'

// ─── Avatar Group ─────────────────────────────────────────────────────────────

export const AvatarGroup = React.forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ className, max = 4, size = 'md', children, ...props }, ref) => {
    const childArray = React.Children.toArray(children)
    const visible = childArray.slice(0, max)
    const remaining = childArray.length - max

    return (
      <div
        ref={ref}
        className={cn('flex items-center -space-x-2', className)}
        {...props}
      >
        {visible.map((child, i) => (
          <div
            key={i}
            className="ring-2 ring-[var(--background)] rounded-[var(--radius-full)]"
          >
            {child}
          </div>
        ))}
        {remaining > 0 && (
          <Avatar
            size={size}
            fallback={`+${remaining}`}
            aria-label={`${remaining} more`}
            className="bg-[var(--secondary)] text-[var(--secondary-foreground)] ring-2 ring-[var(--background)]"
          />
        )}
      </div>
    )
  }
)
AvatarGroup.displayName = 'AvatarGroup'
