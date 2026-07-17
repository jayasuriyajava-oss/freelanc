'use client'

import * as React from 'react'
import { motion, AnimatePresence, type TargetAndTransition } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Placement } from '@/types/ui'

// ─── Types ────────────────────────────────────────────────────────────────────

export type DrawerPlacement = Extract<Placement, 'top' | 'bottom' | 'left' | 'right'>

export interface DrawerProps {
  open: boolean
  onClose: () => void
  placement?: DrawerPlacement
  title?: string
  description?: string
  size?: 'sm' | 'md' | 'lg' | 'full'
  children: React.ReactNode
  className?: string
  disableBackdropClose?: boolean
}

// ─── Animation Variants ───────────────────────────────────────────────────────

interface DrawerAnim {
  hidden: TargetAndTransition
  visible: TargetAndTransition
}

const drawerVariants: Record<DrawerPlacement, DrawerAnim> = {
  right: {
    hidden: { x: '100%', opacity: 0 },
    visible: { x: 0, opacity: 1 },
  },
  left: {
    hidden: { x: '-100%', opacity: 0 },
    visible: { x: 0, opacity: 1 },
  },
  top: {
    hidden: { y: '-100%', opacity: 0 },
    visible: { y: 0, opacity: 1 },
  },
  bottom: {
    hidden: { y: '100%', opacity: 0 },
    visible: { y: 0, opacity: 1 },
  },
}

const placementStyles: Record<DrawerPlacement, string> = {
  right: 'inset-y-0 right-0',
  left: 'inset-y-0 left-0',
  top: 'inset-x-0 top-0',
  bottom: 'inset-x-0 bottom-0',
}

const sizeStyles: Record<string, Record<DrawerPlacement, string>> = {
  sm: { right: 'w-72', left: 'w-72', top: 'h-48', bottom: 'h-48' },
  md: { right: 'w-80', left: 'w-80', top: 'h-64', bottom: 'h-64' },
  lg: { right: 'w-96', left: 'w-96', top: 'h-96', bottom: 'h-96' },
  full: { right: 'w-full max-w-lg', left: 'w-full max-w-lg', top: 'h-full', bottom: 'h-full' },
}

// ─── Component ───────────────────────────────────────────────────────────────

export function Drawer({
  open,
  onClose,
  placement = 'right',
  title,
  description,
  size = 'md',
  children,
  className,
  disableBackdropClose = false,
}: DrawerProps) {
  const titleId = React.useId()

  React.useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    if (open) document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  const { hidden, visible } = drawerVariants[placement]

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[var(--z-modal)]"
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
        >
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={disableBackdropClose ? undefined : onClose}
            aria-hidden="true"
          />

          {/* Panel */}
          <motion.div
            key="drawer"
            initial={hidden}
            animate={visible}
            exit={hidden}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className={cn(
              'absolute flex flex-col',
              'bg-[var(--popover)] text-[var(--popover-foreground)]',
              'shadow-xl border border-[var(--border)]',
              placementStyles[placement],
              sizeStyles[size][placement],
              className
            )}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 p-6 border-b border-[var(--border)]">
              <div className="flex flex-col gap-1">
                {title && (
                  <h2 id={titleId} className="text-lg font-semibold text-[var(--foreground)]">
                    {title}
                  </h2>
                )}
                {description && (
                  <p className="text-sm text-[var(--muted-foreground)]">{description}</p>
                )}
              </div>
              <button
                onClick={onClose}
                aria-label="Close drawer"
                className={cn(
                  'shrink-0 rounded-[var(--radius-md)] p-1.5',
                  'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
                  'hover:bg-[var(--muted)] transition-colors duration-[var(--duration-fast)]',
                  'focus-visible:outline-2 focus-visible:outline-[var(--ring)]'
                )}
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
