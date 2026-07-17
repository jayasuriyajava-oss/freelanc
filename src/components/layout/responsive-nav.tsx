'use client'

// ResponsiveNav — mobile-first navigation drawer.
// On mobile: animated bottom/side sheet with full nav.
// Complements the Sidebar (which is desktop-only).

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { X, PanelLeft } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { ProfileMenu } from './profile-menu'
import type { NavItem, UserProfile } from '@/types/layout'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ResponsiveNavProps {
  open: boolean
  onClose: () => void
  navItems: NavItem[]
  user?: UserProfile
  appName?: string
  logo?: React.ReactNode
  onSignOut?: () => void
}

// ─── Component ───────────────────────────────────────────────────────────────

export function ResponsiveNav({
  open,
  onClose,
  navItems,
  user,
  appName = 'LifeQuest AI',
  logo,
  onSignOut,
}: ResponsiveNavProps) {
  const pathname = usePathname()

  // Lock scroll when open
  React.useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  // Escape key
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    if (open) document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[var(--z-modal)] md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Drawer */}
          <motion.div
            key="nav"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className={cn(
              'absolute inset-y-0 left-0 w-72 flex flex-col',
              'bg-[var(--card)] border-r border-[var(--border)]'
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between h-14 px-4 border-b border-[var(--border)] shrink-0">
              <div className="flex items-center gap-2.5">
                {logo ?? (
                  <div className="size-7 rounded-[var(--radius-md)] bg-[var(--primary)] flex items-center justify-center">
                    <PanelLeft className="size-4 text-[var(--primary-foreground)]" aria-hidden="true" />
                  </div>
                )}
                <span className="text-sm font-bold text-[var(--foreground)]">{appName}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation"
                className={cn(
                  'flex items-center justify-center size-8 rounded-[var(--radius-md)]',
                  'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
                  'hover:bg-[var(--muted)] transition-colors duration-[var(--duration-fast)]',
                  'focus-visible:outline-2 focus-visible:outline-[var(--ring)]'
                )}
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            {/* Nav items */}
            <nav
              aria-label="Mobile navigation"
              className="flex-1 overflow-y-auto py-3 px-2"
            >
              <ul role="list" className="flex flex-col gap-0.5">
                {navItems.map((item, i) => {
                  const isActive =
                    item.isActive ??
                    (item.href ? pathname === item.href || pathname.startsWith(item.href + '/') : false)

                  return (
                    <li key={i}>
                      {item.href ? (
                        <Link
                          href={item.href}
                          onClick={onClose}
                          aria-current={isActive ? 'page' : undefined}
                          className={cn(
                            'flex items-center gap-2.5 w-full px-3 py-2.5 text-sm rounded-[var(--radius-md)]',
                            'transition-colors duration-[var(--duration-fast)]',
                            'focus-visible:outline-2 focus-visible:outline-[var(--ring)]',
                            isActive
                              ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                              : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]'
                          )}
                        >
                          {item.icon && (
                            <span aria-hidden="true" className="shrink-0">
                              {item.icon}
                            </span>
                          )}
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.badge !== undefined && (
                            <Badge variant={isActive ? 'secondary' : 'ghost'} size="sm">
                              {item.badge}
                            </Badge>
                          )}
                        </Link>
                      ) : (
                        <span className="px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[var(--muted-foreground)]">
                          {item.label}
                        </span>
                      )}
                    </li>
                  )
                })}
              </ul>
            </nav>

            {/* Profile footer */}
            {user && (
              <div className="border-t border-[var(--border)] p-3 shrink-0">
                <ProfileMenu user={user} onSignOut={onSignOut} />
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
