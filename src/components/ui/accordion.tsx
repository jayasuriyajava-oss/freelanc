'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AccordionItem {
  value: string
  title: string
  subtitle?: string
  icon?: React.ReactNode
  content: React.ReactNode
  disabled?: boolean
}

export interface AccordionProps {
  items: AccordionItem[]
  value?: string | string[]
  defaultValue?: string | string[]
  onChange?: (value: string | string[]) => void
  multiple?: boolean
  variant?: 'default' | 'flush' | 'filled'
  className?: string
}

// ─── Component ───────────────────────────────────────────────────────────────

export function Accordion({
  items,
  value: controlledValue,
  defaultValue,
  onChange,
  multiple = false,
  variant = 'default',
  className,
}: AccordionProps) {
  const normalize = (v?: string | string[]): string[] => {
    if (!v) return []
    return Array.isArray(v) ? v : [v]
  }

  const [internalValue, setInternalValue] = React.useState<string[]>(
    normalize(defaultValue)
  )
  const active = controlledValue !== undefined ? normalize(controlledValue) : internalValue

  const toggle = (v: string) => {
    let next: string[]
    if (active.includes(v)) {
      next = active.filter((a) => a !== v)
    } else {
      next = multiple ? [...active, v] : [v]
    }
    setInternalValue(next)
    onChange?.(multiple ? next : next[0] ?? '')
  }

  return (
    <div
      className={cn(
        'flex flex-col',
        variant === 'default' && 'divide-y divide-[var(--border)] border border-[var(--border)] rounded-[var(--radius-xl)] overflow-hidden',
        variant === 'flush' && 'divide-y divide-[var(--border)]',
        variant === 'filled' && 'flex flex-col gap-2',
        className
      )}
    >
      {items.map((item) => {
        const isOpen = active.includes(item.value)
        const headerId = `accordion-header-${item.value}`
        const panelId = `accordion-panel-${item.value}`

        return (
          <div
            key={item.value}
            className={cn(
              variant === 'filled' && 'rounded-[var(--radius-lg)] border border-[var(--border)]'
            )}
          >
            <h3>
              <button
                id={headerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                disabled={item.disabled}
                onClick={() => !item.disabled && toggle(item.value)}
                className={cn(
                  'w-full flex items-center justify-between gap-4 px-5 py-4 text-left',
                  'transition-colors duration-[var(--duration-fast)]',
                  'focus-visible:outline-2 focus-visible:outline-[var(--ring)]',
                  'disabled:opacity-50 disabled:pointer-events-none',
                  isOpen
                    ? 'bg-[var(--muted)]/40'
                    : 'hover:bg-[var(--muted)]/40'
                )}
              >
                <span className="flex items-center gap-3">
                  {item.icon && (
                    <span aria-hidden="true" className="text-[var(--muted-foreground)]">
                      {item.icon}
                    </span>
                  )}
                  <span className="flex flex-col gap-0.5">
                    <span className="text-sm font-semibold text-[var(--foreground)]">
                      {item.title}
                    </span>
                    {item.subtitle && (
                      <span className="text-xs text-[var(--muted-foreground)]">
                        {item.subtitle}
                      </span>
                    )}
                  </span>
                </span>
                <motion.span
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  aria-hidden="true"
                  className="shrink-0 text-[var(--muted-foreground)]"
                >
                  <ChevronDown className="size-4" />
                </motion.span>
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={headerId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-5 pt-1 text-sm text-[var(--muted-foreground)] leading-relaxed">
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
