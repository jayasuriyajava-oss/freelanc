'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LogOut, Settings, User, ChevronsUpDown, Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Avatar } from '@/components/ui/avatar'
import { useTheme } from '@/providers/theme-provider'
import type { UserProfile } from '@/types/layout'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ProfileMenuProps {
  user: UserProfile
  onSignOut?: () => void
  onSettings?: () => void
  onProfile?: () => void
  collapsed?: boolean
  className?: string
}

interface MenuItemProps {
  icon: React.ElementType
  label: string
  onClick?: () => void
  variant?: 'default' | 'destructive'
  shortcut?: string
}

// ─── MenuItem ─────────────────────────────────────────────────────────────────

function MenuItem({ icon: Icon, label, onClick, variant = 'default', shortcut }: MenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left rounded-[var(--radius-md)]',
        'transition-colors duration-[var(--duration-fast)]',
        'focus-visible:outline-2 focus-visible:outline-[var(--ring)]',
        variant === 'default'
          ? 'text-[var(--foreground)] hover:bg-[var(--muted)]'
          : 'text-[var(--destructive)] hover:bg-[var(--destructive)]/10'
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span className="flex-1">{label}</span>
      {shortcut && (
        <kbd className="text-[10px] text-[var(--muted-foreground)] font-mono">{shortcut}</kbd>
      )}
    </button>
  )
}

// ─── Component ───────────────────────────────────────────────────────────────

export function ProfileMenu({
  user,
  onSignOut,
  onSettings,
  onProfile,
  collapsed = false,
  className,
}: ProfileMenuProps) {
  const [open, setOpen] = React.useState(false)
  const ref = React.useRef<HTMLDivElement>(null)
  const { resolvedTheme, toggleTheme } = useTheme()

  // Close on outside click
  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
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

  const handleAction = (action?: () => void) => {
    action?.()
    setOpen(false)
  }

  return (
    <div ref={ref} className={cn('relative', className)}>
      {/* Trigger */}
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`${user.name} profile menu`}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex items-center gap-2.5 w-full',
          'rounded-[var(--radius-lg)] p-2',
          'hover:bg-[var(--muted)] transition-colors duration-[var(--duration-fast)]',
          'focus-visible:outline-2 focus-visible:outline-[var(--ring)]',
          collapsed && 'justify-center p-1.5'
        )}
      >
        <Avatar
          src={user.avatar}
          alt={user.name}
          size="sm"
          className="shrink-0"
        />
        {!collapsed && (
          <>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-sm font-medium text-[var(--foreground)] truncate leading-tight">
                {user.name}
              </p>
              <p className="text-xs text-[var(--muted-foreground)] truncate leading-tight">
                {user.email}
              </p>
            </div>
            <ChevronsUpDown
              className="size-3.5 text-[var(--muted-foreground)] shrink-0"
              aria-hidden="true"
            />
          </>
        )}
      </button>

      {/* Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="menu"
            role="menu"
            aria-label="Profile menu"
            initial={{ opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4 }}
            transition={{ duration: 0.15 }}
            className={cn(
              'absolute z-[var(--z-dropdown)]',
              'bottom-full mb-2',
              collapsed ? 'left-full ml-2 bottom-0' : 'left-0 right-0',
              'min-w-[14rem]',
              'bg-[var(--popover)] border border-[var(--border)]',
              'rounded-[var(--radius-xl)] shadow-xl p-1.5'
            )}
          >
            {/* User info header */}
            <div className="px-3 py-2 mb-1 border-b border-[var(--border)]">
              <p className="text-xs font-semibold text-[var(--foreground)] truncate">{user.name}</p>
              <p className="text-xs text-[var(--muted-foreground)] truncate">{user.email}</p>
              {user.role && (
                <p className="text-[10px] text-[var(--muted-foreground)] mt-0.5 truncate capitalize">
                  {user.role}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-0.5">
              <MenuItem
                icon={User}
                label="Profile"
                onClick={() => handleAction(onProfile)}
                shortcut="⌘P"
              />
              <MenuItem
                icon={Settings}
                label="Settings"
                onClick={() => handleAction(onSettings)}
                shortcut="⌘,"
              />
              <MenuItem
                icon={resolvedTheme === 'dark' ? Sun : Moon}
                label={resolvedTheme === 'dark' ? 'Light mode' : 'Dark mode'}
                onClick={() => { toggleTheme(); setOpen(false) }}
              />
              <div className="my-1 h-px bg-[var(--border)]" role="separator" />
              <MenuItem
                icon={LogOut}
                label="Sign out"
                onClick={() => handleAction(onSignOut)}
                variant="destructive"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
