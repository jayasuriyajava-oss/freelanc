'use client'

import * as React from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Menu, X, Moon, Sun, PanelLeft } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SearchBar } from './search-bar'
import { NotificationPanel } from './notification-panel'
import { ProfileMenu } from './profile-menu'
import { Breadcrumb } from './breadcrumb'
import { useSidebar } from './sidebar'
import { useTheme } from '@/providers/theme-provider'
import { NAVBAR_HEIGHT } from '@/constants/layout'
import type { BreadcrumbItem, NotificationItem, UserProfile } from '@/types/layout'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface NavbarProps {
  user?: UserProfile
  notifications?: NotificationItem[]
  breadcrumbs?: BreadcrumbItem[]
  onSearch?: (value: string) => void
  onMarkAllRead?: () => void
  onDismissNotification?: (id: string) => void
  onMarkReadNotification?: (id: string) => void
  onSignOut?: () => void
  showSearch?: boolean
  showBreadcrumbs?: boolean
  className?: string
}

// ─── Component ───────────────────────────────────────────────────────────────

export function Navbar({
  user,
  notifications = [],
  breadcrumbs = [],
  onSearch,
  onMarkAllRead,
  onDismissNotification,
  onMarkReadNotification,
  onSignOut,
  showSearch = true,
  showBreadcrumbs = true,
  className,
}: NavbarProps) {
  const { toggle, collapsed } = useSidebar()
  const { resolvedTheme, toggleTheme } = useTheme()
  const [mobileOpen, setMobileOpen] = React.useState(false)

  return (
    <header
      role="banner"
      style={{ height: NAVBAR_HEIGHT }}
      className={cn(
        'sticky top-0 z-[var(--z-sticky)] flex items-center shrink-0',
        'w-full px-4 gap-3',
        'bg-[var(--background)]/95 backdrop-blur-sm',
        'border-b border-[var(--border)]',
        className
      )}
    >
      {/* Sidebar toggle (desktop) */}
      <button
        type="button"
        onClick={toggle}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className={cn(
          'hidden md:flex items-center justify-center size-8 rounded-[var(--radius-md)]',
          'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
          'hover:bg-[var(--muted)] transition-colors duration-[var(--duration-fast)]',
          'focus-visible:outline-2 focus-visible:outline-[var(--ring)]'
        )}
      >
        <PanelLeft className="size-4" aria-hidden="true" />
      </button>

      {/* Mobile menu toggle */}
      <button
        type="button"
        onClick={() => setMobileOpen((o) => !o)}
        aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={mobileOpen}
        className={cn(
          'md:hidden flex items-center justify-center size-8 rounded-[var(--radius-md)]',
          'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
          'hover:bg-[var(--muted)] transition-colors duration-[var(--duration-fast)]',
          'focus-visible:outline-2 focus-visible:outline-[var(--ring)]'
        )}
      >
        {mobileOpen ? (
          <X className="size-4" aria-hidden="true" />
        ) : (
          <Menu className="size-4" aria-hidden="true" />
        )}
      </button>

      {/* Breadcrumbs */}
      {showBreadcrumbs && breadcrumbs.length > 0 && (
        <div className="hidden sm:flex flex-1 min-w-0">
          <Breadcrumb items={breadcrumbs} showHome={false} />
        </div>
      )}

      {/* Spacer */}
      <div className="flex-1" aria-hidden="true" />

      {/* Search */}
      {showSearch && (
        <div className="hidden sm:block w-56 lg:w-72">
          <SearchBar
            size="sm"
            placeholder="Search…"
            onSearch={onSearch}
          />
        </div>
      )}

      {/* Theme toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
        className={cn(
          'flex items-center justify-center size-9 rounded-[var(--radius-md)]',
          'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
          'hover:bg-[var(--muted)] transition-colors duration-[var(--duration-fast)]',
          'focus-visible:outline-2 focus-visible:outline-[var(--ring)]'
        )}
      >
        {resolvedTheme === 'dark' ? (
          <Sun className="size-4" aria-hidden="true" />
        ) : (
          <Moon className="size-4" aria-hidden="true" />
        )}
      </button>

      {/* Notifications */}
      <NotificationPanel
        notifications={notifications}
        onMarkAllRead={onMarkAllRead}
        onDismiss={onDismissNotification}
        onMarkRead={onMarkReadNotification}
      />

      {/* Profile */}
      {user && (
        <div className="hidden sm:block">
          <ProfileMenu
            user={user}
            onSignOut={onSignOut}
            collapsed
          />
        </div>
      )}

      {/* Mobile search overlay */}
      {showSearch && (
        <motion.div
          initial={false}
          animate={mobileOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
          className={cn(
            'absolute top-full left-0 right-0 sm:hidden',
            'p-3 bg-[var(--background)] border-b border-[var(--border)] shadow-sm',
            !mobileOpen && 'pointer-events-none'
          )}
        >
          <SearchBar onSearch={onSearch} placeholder="Search…" />
        </motion.div>
      )}
    </header>
  )
}

// ─── Logo link ────────────────────────────────────────────────────────────────

export function NavbarLogo({ href = '/', children }: { href?: string; children?: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-label="Home"
      className="flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[var(--ring)] rounded-[var(--radius-md)]"
    >
      {children ?? (
        <span className="flex items-center gap-1.5">
          <PanelLeft className="size-5 text-[var(--primary)]" aria-hidden="true" />
          <span className="font-bold text-sm text-[var(--foreground)]">LifeQuest</span>
        </span>
      )}
    </Link>
  )
}
