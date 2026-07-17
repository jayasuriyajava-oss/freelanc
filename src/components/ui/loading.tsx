'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Spinner } from '@/components/ui/spinner'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LoadingProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'spinner' | 'dots' | 'pulse' | 'fullscreen'
  size?: 'sm' | 'md' | 'lg'
  label?: string
  overlay?: boolean
}

// ─── Dots ─────────────────────────────────────────────────────────────────────

function LoadingDots({ size }: { size: LoadingProps['size'] }) {
  const dotSize = size === 'sm' ? 'size-1.5' : size === 'lg' ? 'size-3' : 'size-2'
  return (
    <div className="flex items-center gap-1.5" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className={cn(dotSize, 'rounded-[var(--radius-full)] bg-[var(--primary)]')}
          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
        />
      ))}
    </div>
  )
}

// ─── Component ───────────────────────────────────────────────────────────────

export function Loading({
  className,
  variant = 'spinner',
  size = 'md',
  label = 'Loading…',
  overlay = false,
  ...props
}: LoadingProps) {
  const content = (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3',
        overlay &&
          'fixed inset-0 z-[var(--z-overlay)] bg-[var(--background)]/80 backdrop-blur-sm',
        className
      )}
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
      {...props}
    >
      {variant === 'spinner' && <Spinner size={size} label={label} />}
      {variant === 'dots' && <LoadingDots size={size} />}
      {variant === 'pulse' && (
        <motion.div
          className={cn(
            'rounded-[var(--radius-full)] bg-[var(--primary)]',
            size === 'sm' ? 'size-6' : size === 'lg' ? 'size-12' : 'size-8'
          )}
          animate={{ scale: [1, 1.4, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
        />
      )}
      {label && variant !== 'spinner' && (
        <p className="text-sm text-[var(--muted-foreground)]">{label}</p>
      )}
    </div>
  )

  if (overlay) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {content}
      </motion.div>
    )
  }

  return content
}
