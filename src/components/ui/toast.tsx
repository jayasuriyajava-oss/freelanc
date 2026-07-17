'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export type ToastVariant = 'default' | 'success' | 'error' | 'warning' | 'info'

export interface ToastMessage {
  id: string
  title: string
  description?: string
  variant?: ToastVariant
  duration?: number
}

interface ToastContextValue {
  toasts: ToastMessage[]
  toast: (msg: Omit<ToastMessage, 'id'>) => void
  dismiss: (id: string) => void
}

// ─── Context ──────────────────────────────────────────────────────────────────

const ToastContext = React.createContext<ToastContextValue | null>(null)

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useToast() {
  const ctx = React.useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within a <ToastProvider>')
  return ctx
}

// ─── Variant Config ───────────────────────────────────────────────────────────

const variantConfig: Record<
  ToastVariant,
  { icon: React.ElementType; iconClass: string; borderClass: string }
> = {
  default: {
    icon: Info,
    iconClass: 'text-[var(--foreground)]',
    borderClass: 'border-[var(--border)]',
  },
  success: {
    icon: CheckCircle,
    iconClass: 'text-[var(--success)]',
    borderClass: 'border-[var(--success)]/40',
  },
  error: {
    icon: AlertCircle,
    iconClass: 'text-[var(--destructive)]',
    borderClass: 'border-[var(--destructive)]/40',
  },
  warning: {
    icon: AlertTriangle,
    iconClass: 'text-[var(--warning)]',
    borderClass: 'border-[var(--warning)]/40',
  },
  info: {
    icon: Info,
    iconClass: 'text-blue-500',
    borderClass: 'border-blue-500/40',
  },
}

// ─── Toast Item ───────────────────────────────────────────────────────────────

function ToastItem({ toast: t, onDismiss }: { toast: ToastMessage; onDismiss: () => void }) {
  const { icon: Icon, iconClass, borderClass } = variantConfig[t.variant ?? 'default']

  React.useEffect(() => {
    const timer = setTimeout(onDismiss, t.duration ?? 4000)
    return () => clearTimeout(timer)
  }, [t.duration, onDismiss])

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.97 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      role="alert"
      aria-live="polite"
      className={cn(
        'flex items-start gap-3 w-80 p-4',
        'bg-[var(--popover)] text-[var(--popover-foreground)]',
        'rounded-[var(--radius-xl)] border shadow-lg',
        borderClass
      )}
    >
      <Icon className={cn('size-4 shrink-0 mt-0.5', iconClass)} aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium leading-tight">{t.title}</p>
        {t.description && (
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{t.description}</p>
        )}
      </div>
      <button
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className={cn(
          'shrink-0 rounded-[var(--radius-sm)] p-0.5',
          'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
          'transition-colors duration-[var(--duration-fast)]',
          'focus-visible:outline-2 focus-visible:outline-[var(--ring)]'
        )}
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </motion.div>
  )
}

// ─── Toast Container ──────────────────────────────────────────────────────────

function ToastContainer({ toasts, dismiss }: { toasts: ToastMessage[]; dismiss: (id: string) => void }) {
  return (
    <div
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-[var(--z-toast)] flex flex-col gap-2 items-end"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={() => dismiss(t.id)} />
        ))}
      </AnimatePresence>
    </div>
  )
}

// ─── Provider ────────────────────────────────────────────────────────────────

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastMessage[]>([])

  const toast = React.useCallback((msg: Omit<ToastMessage, 'id'>) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((prev) => [...prev, { ...msg, id }])
  }, [])

  const dismiss = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ toasts, toast, dismiss }}>
      {children}
      <ToastContainer toasts={toasts} dismiss={dismiss} />
    </ToastContext.Provider>
  )
}
