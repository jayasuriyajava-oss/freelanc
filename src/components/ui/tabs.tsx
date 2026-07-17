'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TabItem {
  value: string
  label: string
  icon?: React.ReactNode
  disabled?: boolean
  badge?: string | number
}

export interface TabsProps {
  items: TabItem[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  variant?: 'default' | 'pills' | 'underline'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  panelClassName?: string
  children?: React.ReactNode | ((activeTab: string) => React.ReactNode)
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const sizeStyles: Record<string, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-9 px-4 text-sm gap-2',
  lg: 'h-11 px-5 text-base gap-2',
}

// ─── Component ───────────────────────────────────────────────────────────────

export function Tabs({
  items,
  value: controlledValue,
  defaultValue,
  onChange,
  variant = 'default',
  size = 'md',
  className,
  panelClassName,
  children,
}: TabsProps) {
  const [internalValue, setInternalValue] = React.useState(
    defaultValue ?? items[0]?.value
  )
  const active = controlledValue ?? internalValue

  const handleSelect = (v: string) => {
    setInternalValue(v)
    onChange?.(v)
  }

  const listId = React.useId()

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div
        role="tablist"
        id={listId}
        aria-label="Tabs"
        className={cn(
          'relative flex',
          variant === 'default' &&
            'bg-[var(--muted)] rounded-[var(--radius-lg)] p-1 gap-0.5',
          variant === 'underline' &&
            'border-b border-[var(--border)] gap-0',
          variant === 'pills' && 'gap-1'
        )}
      >
        {items.map((item) => {
          const isActive = active === item.value
          return (
            <button
              key={item.value}
              role="tab"
              id={`tab-${listId}-${item.value}`}
              aria-selected={isActive}
              aria-controls={`panel-${listId}-${item.value}`}
              disabled={item.disabled}
              onClick={() => !item.disabled && handleSelect(item.value)}
              className={cn(
                'relative inline-flex items-center justify-center font-medium',
                'whitespace-nowrap select-none transition-colors duration-[var(--duration-fast)]',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]',
                'disabled:opacity-50 disabled:pointer-events-none',
                sizeStyles[size],
                // Variant-specific base
                variant === 'default' && [
                  'rounded-[var(--radius-md)] z-10',
                  isActive
                    ? 'text-[var(--foreground)]'
                    : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
                ],
                variant === 'underline' && [
                  'border-b-2 -mb-px rounded-none',
                  isActive
                    ? 'border-[var(--primary)] text-[var(--foreground)]'
                    : 'border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
                ],
                variant === 'pills' && [
                  'rounded-[var(--radius-full)]',
                  isActive
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                    : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]',
                ]
              )}
            >
              {/* Animated background for default variant */}
              {variant === 'default' && isActive && (
                <motion.div
                  layoutId={`tab-bg-${listId}`}
                  className="absolute inset-0 bg-[var(--background)] rounded-[var(--radius-md)] shadow-sm"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                {item.icon && <span aria-hidden="true">{item.icon}</span>}
                {item.label}
                {item.badge !== undefined && (
                  <span className="inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 text-xs rounded-[var(--radius-full)] bg-[var(--muted)] text-[var(--muted-foreground)]">
                    {item.badge}
                  </span>
                )}
              </span>
            </button>
          )
        })}
      </div>

      {/* Panel */}
      {children && (
        <div
          role="tabpanel"
          id={`panel-${listId}-${active}`}
          aria-labelledby={`tab-${listId}-${active}`}
          className={panelClassName}
        >
          {typeof children === 'function' ? children(active) : children}
        </div>
      )}
    </div>
  )
}
