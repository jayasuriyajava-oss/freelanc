'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, Check, X, Info, CheckCircle, AlertTriangle, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import type { NotificationItem } from '@/types/layout'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface NotificationPanelProps {
  notifications?: NotificationItem[]
  onMarkAllRead?: () => void
  onDismiss?: (id: string) => void
  onMarkRead?: (id: string) => void
  className?: string
}

// ─── Variant config ───────────────────────────────────────────────────────────

const typeConfig: Record<
  NonNullable<NotificationItem['type']>,
  { icon: React.ElementType; iconClass: string }
> = {
  info:    { icon: Info,          iconClass: 'text-blue-500' },
  success: { icon: CheckCircle,   iconClass: 'text-[var(--success)]' },
  warning: { icon: AlertTriangle, iconClass: 'text-[var(--warning)]' },
  error:   { icon: AlertCircle,   iconClass: 'text-[var(--destructive)]' },
}

// ─── Notification Row ─────────────────────────────────────────────────────────

function NotificationRow({
  item,
  onDismiss,
  onMarkRead,
}: {
  item: NotificationItem
  onDismiss?: (id: string) => void
  onMarkRead?: (id: string) => void
}) {
  const { icon: Icon, iconClass } = typeConfig[item.type ?? 'info']

  const content = (
    <div className="flex items-start gap-3 p-4 group relative">
      {/* Unread dot */}
      {!item.read && (
        <span
          aria-label="Unread"
          className="absolute top-4 left-1.5 size-1.5 rounded-[var(--radius-full)] bg-[var(--primary)] shrink-0"
        />
      )}

      {/* Icon */}
      <span
        aria-hidden="true"
        className={cn(
          'shrink-0 mt-0.5 rounded-[var(--radius-full)] p-1.5 bg-[var(--muted)]',
          iconClass
        )}
      >
        <Icon className="size-3.5" />
      </span>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className={cn('text-sm leading-tight', !item.read && 'font-semibold text-[var(--foreground)]', item.read && 'text-[var(--foreground)]')}>
          {item.title}
        </p>
        {item.description && (
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5 leading-relaxed line-clamp-2">
            {item.description}
          </p>
        )}
        <p className="text-[10px] text-[var(--muted-foreground)] mt-1">{item.timestamp}</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-[var(--duration-fast)]">
        {!item.read && (
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onMarkRead?.(item.id) }}
            aria-label="Mark as read"
            className={cn(
              'p-1 rounded-[var(--radius-sm)]',
              'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
              'hover:bg-[var(--muted)] transition-colors duration-[var(--duration-fast)]',
              'focus-visible:outline-2 focus-visible:outline-[var(--ring)]'
            )}
          >
            <Check className="size-3.5" aria-hidden="true" />
          </button>
        )}
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDismiss?.(item.id) }}
          aria-label="Dismiss notification"
          className={cn(
            'p-1 rounded-[var(--radius-sm)]',
            'text-[var(--muted-foreground)] hover:text-[var(--destructive)]',
            'hover:bg-[var(--muted)] transition-colors duration-[var(--duration-fast)]',
            'focus-visible:outline-2 focus-visible:outline-[var(--ring)]'
          )}
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )

  return (
    <motion.li
      layout
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 8 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'border-b border-[var(--border)] last:border-0',
        !item.read && 'bg-[var(--muted)]/30',
        item.href && 'hover:bg-[var(--muted)]/50 cursor-pointer transition-colors duration-[var(--duration-fast)]'
      )}
    >
      {item.href ? (
        <Link href={item.href} className="block focus-visible:outline-2 focus-visible:outline-[var(--ring)]">
          {content}
        </Link>
      ) : (
        content
      )}
    </motion.li>
  )
}

// ─── Notification Panel ───────────────────────────────────────────────────────

export function NotificationPanel({
  notifications = [],
  onMarkAllRead,
  onDismiss,
  onMarkRead,
  className,
}: NotificationPanelProps) {
  const [open, setOpen] = React.useState(false)
  const ref = React.useRef<HTMLDivElement>(null)
  const unreadCount = notifications.filter((n) => !n.read).length

  // Close on outside click
  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Close on Escape
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    if (open) document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open])

  return (
    <div ref={ref} className={cn('relative', className)}>
      {/* Trigger */}
      <button
        type="button"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'relative flex items-center justify-center size-9 rounded-[var(--radius-md)]',
          'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
          'hover:bg-[var(--muted)] transition-colors duration-[var(--duration-fast)]',
          'focus-visible:outline-2 focus-visible:outline-[var(--ring)]'
        )}
      >
        <Bell className="size-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-1 right-1 flex items-center justify-center min-w-[1rem] h-4 px-0.5 text-[10px] font-bold rounded-[var(--radius-full)] bg-[var(--destructive)] text-[var(--destructive-foreground)]"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            role="dialog"
            aria-label="Notifications"
            initial={{ opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4 }}
            transition={{ duration: 0.15 }}
            className={cn(
              'absolute right-0 top-full mt-2 z-[var(--z-dropdown)]',
              'w-80 max-h-[28rem] flex flex-col',
              'bg-[var(--popover)] border border-[var(--border)]',
              'rounded-[var(--radius-xl)] shadow-xl overflow-hidden'
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] shrink-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-[var(--foreground)]">
                  Notifications
                </h2>
                {unreadCount > 0 && (
                  <Badge variant="secondary" size="sm">{unreadCount}</Badge>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={onMarkAllRead}
                  className={cn(
                    'text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
                    'transition-colors duration-[var(--duration-fast)]',
                    'focus-visible:outline-2 focus-visible:outline-[var(--ring)] rounded-[var(--radius-sm)]'
                  )}
                >
                  Mark all read
                </button>
              )}
            </div>

            {/* List */}
            <ul
              role="list"
              aria-label="Notification list"
              className="flex-1 overflow-y-auto"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {notifications.length === 0 ? (
                  <li className="flex flex-col items-center justify-center py-12 gap-2 text-center">
                    <Bell className="size-8 text-[var(--muted-foreground)]" aria-hidden="true" />
                    <p className="text-sm text-[var(--muted-foreground)]">No notifications</p>
                  </li>
                ) : (
                  notifications.map((n) => (
                    <NotificationRow
                      key={n.id}
                      item={n}
                      onDismiss={onDismiss}
                      onMarkRead={onMarkRead}
                    />
                  ))
                )}
              </AnimatePresence>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
