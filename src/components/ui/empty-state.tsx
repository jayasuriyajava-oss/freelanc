'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
  size?: 'sm' | 'md' | 'lg'
}

// ─── Sizes ────────────────────────────────────────────────────────────────────

const sizeConfig: Record<string, { icon: string; title: string; desc: string; wrapper: string }> = {
  sm: { icon: 'size-8', title: 'text-sm font-semibold', desc: 'text-xs', wrapper: 'py-8 gap-3' },
  md: { icon: 'size-12', title: 'text-base font-semibold', desc: 'text-sm', wrapper: 'py-12 gap-4' },
  lg: { icon: 'size-16', title: 'text-xl font-semibold', desc: 'text-base', wrapper: 'py-16 gap-5' },
}

// ─── Component ───────────────────────────────────────────────────────────────

export function EmptyState({
  className,
  icon,
  title,
  description,
  action,
  size = 'md',
  ...props
}: EmptyStateProps) {
  const { icon: iconSize, title: titleSize, desc: descSize, wrapper } = sizeConfig[size]

  return (
    <div
      role="status"
      aria-label={title}
      className={cn(
        'flex flex-col items-center justify-center text-center px-6',
        wrapper,
        className
      )}
      {...props}
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col items-center gap-4"
      >
        {icon && (
          <div
            aria-hidden="true"
            className={cn(
              iconSize,
              'rounded-[var(--radius-xl)] flex items-center justify-center',
              'bg-[var(--muted)] text-[var(--muted-foreground)]'
            )}
          >
            {icon}
          </div>
        )}
        <p className={cn(titleSize, 'text-[var(--foreground)]')}>{title}</p>
        {description && (
          <p className={cn(descSize, 'text-[var(--muted-foreground)] max-w-sm leading-relaxed')}>
            {description}
          </p>
        )}
        {action && <div className="mt-1">{action}</div>}
      </motion.div>
    </div>
  )
}
