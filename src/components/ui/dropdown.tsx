'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DropdownItem {
  label: string
  value: string
  icon?: React.ReactNode
  disabled?: boolean
  destructive?: boolean
  separator?: false
}

export interface DropdownSeparator {
  separator: true
}

export type DropdownOption = DropdownItem | DropdownSeparator

export interface DropdownProps {
  trigger: React.ReactNode
  items: DropdownOption[]
  value?: string
  onSelect?: (value: string) => void
  align?: 'start' | 'end'
  className?: string
  disabled?: boolean
}

// ─── Component ───────────────────────────────────────────────────────────────

export function Dropdown({
  trigger,
  items,
  value,
  onSelect,
  align = 'start',
  className,
  disabled = false,
}: DropdownProps) {
  const [open, setOpen] = React.useState(false)
  const ref = React.useRef<HTMLDivElement>(null)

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
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    if (open) document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open])

  return (
    <div ref={ref} className="relative inline-flex">
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            if (!disabled) setOpen((o) => !o)
          }
        }}
        className={cn(
          disabled && 'pointer-events-none opacity-50',
          className
        )}
      >
        {trigger}
      </div>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4 }}
            transition={{ duration: 0.15 }}
            className={cn(
              'absolute top-full mt-2 z-[var(--z-dropdown)] min-w-[10rem] w-max',
              'bg-[var(--popover)] text-[var(--popover-foreground)]',
              'rounded-[var(--radius-lg)] border border-[var(--border)] shadow-lg p-1',
              align === 'end' ? 'right-0' : 'left-0'
            )}
          >
            {items.map((item, i) => {
              if ('separator' in item && item.separator) {
                return (
                  <li key={i} role="separator" className="my-1 h-px bg-[var(--border)]" />
                )
              }
              const opt = item as DropdownItem
              return (
                <li key={opt.value}>
                  <button
                    role="option"
                    aria-selected={value === opt.value}
                    disabled={opt.disabled}
                    onClick={() => {
                      if (!opt.disabled) {
                        onSelect?.(opt.value)
                        setOpen(false)
                      }
                    }}
                    className={cn(
                      'w-full flex items-center gap-2 px-3 py-2 text-sm text-left',
                      'rounded-[var(--radius-md)]',
                      'transition-colors duration-[var(--duration-fast)]',
                      'focus-visible:outline-2 focus-visible:outline-[var(--ring)]',
                      opt.disabled
                        ? 'opacity-40 cursor-not-allowed'
                        : opt.destructive
                        ? 'text-[var(--destructive)] hover:bg-[var(--destructive)]/10'
                        : 'hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]'
                    )}
                  >
                    {opt.icon && (
                      <span aria-hidden="true" className="shrink-0 text-[var(--muted-foreground)]">
                        {opt.icon}
                      </span>
                    )}
                    <span className="flex-1">{opt.label}</span>
                    {value === opt.value && (
                      <Check className="size-3.5 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Convenience Trigger ──────────────────────────────────────────────────────

export function DropdownTrigger({
  label,
  className,
}: {
  label: React.ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center gap-2 h-10 px-4 text-sm font-medium',
        'rounded-[var(--radius-md)] border border-[var(--border)]',
        'bg-[var(--background)] text-[var(--foreground)]',
        'hover:bg-[var(--accent)] transition-colors duration-[var(--duration-fast)]',
        'focus-visible:outline-2 focus-visible:outline-[var(--ring)]',
        className
      )}
    >
      {label}
      <ChevronDown className="size-4 text-[var(--muted-foreground)]" aria-hidden="true" />
    </button>
  )
}
