'use client'

import * as React from 'react'
import { motion, AnimatePresence, type TargetAndTransition } from 'framer-motion'
import { cn } from '@/lib/utils'
import type { Placement } from '@/types/ui'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TooltipProps {
  content: React.ReactNode
  placement?: Extract<Placement, 'top' | 'bottom' | 'left' | 'right'>
  delay?: number
  disabled?: boolean
  children: React.ReactNode
  className?: string
}

// ─── Placement styles ─────────────────────────────────────────────────────────

interface PlacementConfig {
  wrapper: string
  initial: TargetAndTransition
}

const placementConfig: Record<
  Extract<Placement, 'top' | 'bottom' | 'left' | 'right'>,
  PlacementConfig
> = {
  top: {
    wrapper: 'bottom-full mb-2 left-1/2 -translate-x-1/2',
    initial: { opacity: 0, y: 4 },
  },
  bottom: {
    wrapper: 'top-full mt-2 left-1/2 -translate-x-1/2',
    initial: { opacity: 0, y: -4 },
  },
  left: {
    wrapper: 'right-full mr-2 top-1/2 -translate-y-1/2',
    initial: { opacity: 0, x: 4 },
  },
  right: {
    wrapper: 'left-full ml-2 top-1/2 -translate-y-1/2',
    initial: { opacity: 0, x: -4 },
  },
}

// ─── Component ───────────────────────────────────────────────────────────────

export function Tooltip({
  content,
  placement = 'top',
  delay = 300,
  disabled = false,
  children,
  className,
}: TooltipProps) {
  const [visible, setVisible] = React.useState(false)
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const id = React.useId()

  const show = () => {
    if (disabled) return
    timerRef.current = setTimeout(() => setVisible(true), delay)
  }

  const hide = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setVisible(false)
  }

  React.useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    },
    []
  )

  const { wrapper, initial } = placementConfig[placement]

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      aria-describedby={visible ? id : undefined}
    >
      {children}
      <AnimatePresence>
        {visible && (
          <motion.div
            id={id}
            role="tooltip"
            initial={initial}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={initial}
            transition={{ duration: 0.15 }}
            className={cn(
              'absolute z-[var(--z-tooltip)] pointer-events-none whitespace-nowrap',
              'rounded-[var(--radius-md)] px-2.5 py-1.5',
              'bg-[var(--foreground)] text-[var(--background)] text-xs font-medium shadow-md',
              wrapper,
              className
            )}
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  )
}
