'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, AlertCircle, Info, CheckCircle, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export type DialogVariant = 'default' | 'destructive' | 'success' | 'warning' | 'info'

export interface DialogProps {
  open: boolean
  onClose: () => void
  onConfirm?: () => void
  title?: string
  description?: string
  variant?: DialogVariant
  confirmLabel?: string
  cancelLabel?: string
  isConfirmLoading?: boolean
  children?: React.ReactNode
  className?: string
}

// ─── Variant Config ───────────────────────────────────────────────────────────

const variantConfig: Record<
  DialogVariant,
  { icon: React.ElementType; iconClass: string; confirmClass: string }
> = {
  default: {
    icon: Info,
    iconClass: 'text-[var(--primary)]',
    confirmClass:
      'bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary)]/90',
  },
  destructive: {
    icon: AlertCircle,
    iconClass: 'text-[var(--destructive)]',
    confirmClass:
      'bg-[var(--destructive)] text-[var(--destructive-foreground)] hover:bg-[var(--destructive)]/90',
  },
  success: {
    icon: CheckCircle,
    iconClass: 'text-[var(--success)]',
    confirmClass:
      'bg-[var(--success)] text-[var(--success-foreground)] hover:bg-[var(--success)]/90',
  },
  warning: {
    icon: AlertTriangle,
    iconClass: 'text-[var(--warning)]',
    confirmClass:
      'bg-[var(--warning)] text-[var(--warning-foreground)] hover:bg-[var(--warning)]/90',
  },
  info: {
    icon: Info,
    iconClass: 'text-blue-500',
    confirmClass: 'bg-blue-500 text-white hover:bg-blue-600',
  },
}

// ─── Component ───────────────────────────────────────────────────────────────

export function Dialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  variant = 'default',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  isConfirmLoading = false,
  children,
  className,
}: DialogProps) {
  const { icon: Icon, iconClass, confirmClass } = variantConfig[variant]
  const titleId = React.useId()
  const descId = React.useId()

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (open) document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          aria-describedby={description ? descId : undefined}
        >
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            key="dialog"
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.2 }}
            className={cn(
              'relative z-10 w-full max-w-md',
              'bg-[var(--popover)] text-[var(--popover-foreground)]',
              'rounded-[var(--radius-xl)] shadow-xl border border-[var(--border)]',
              'p-6 flex flex-col gap-4',
              className
            )}
          >
            {/* Close */}
            <button
              onClick={onClose}
              aria-label="Close"
              className={cn(
                'absolute top-4 right-4',
                'rounded-[var(--radius-md)] p-1.5',
                'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
                'hover:bg-[var(--muted)] transition-colors duration-[var(--duration-fast)]',
                'focus-visible:outline-2 focus-visible:outline-[var(--ring)]'
              )}
            >
              <X className="size-4" aria-hidden="true" />
            </button>

            {/* Header */}
            <div className="flex items-start gap-4 pr-6">
              <span
                aria-hidden="true"
                className={cn(
                  'shrink-0 rounded-[var(--radius-full)] p-2',
                  'bg-[var(--muted)]',
                  iconClass
                )}
              >
                <Icon className="size-5" />
              </span>
              <div className="flex flex-col gap-1">
                {title && (
                  <h2
                    id={titleId}
                    className="text-base font-semibold text-[var(--foreground)]"
                  >
                    {title}
                  </h2>
                )}
                {description && (
                  <p id={descId} className="text-sm text-[var(--muted-foreground)]">
                    {description}
                  </p>
                )}
              </div>
            </div>

            {/* Body */}
            {children && <div className="text-sm">{children}</div>}

            {/* Actions */}
            {onConfirm && (
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={onClose}
                  className={cn(
                    'h-9 px-4 text-sm rounded-[var(--radius-md)] font-medium',
                    'border border-[var(--border)] bg-transparent',
                    'hover:bg-[var(--muted)] transition-colors duration-[var(--duration-fast)]',
                    'focus-visible:outline-2 focus-visible:outline-[var(--ring)]'
                  )}
                >
                  {cancelLabel}
                </button>
                <button
                  onClick={onConfirm}
                  disabled={isConfirmLoading}
                  aria-busy={isConfirmLoading}
                  className={cn(
                    'h-9 px-4 text-sm rounded-[var(--radius-md)] font-medium',
                    'transition-colors duration-[var(--duration-fast)]',
                    'focus-visible:outline-2 focus-visible:outline-[var(--ring)]',
                    'disabled:opacity-50 disabled:pointer-events-none',
                    confirmClass
                  )}
                >
                  {isConfirmLoading ? 'Loading…' : confirmLabel}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
