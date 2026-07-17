'use client'

import * as React from 'react'
import { Search, X, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SearchBarProps {
  value?: string
  onChange?: (value: string) => void
  onSearch?: (value: string) => void
  onClear?: () => void
  placeholder?: string
  isLoading?: boolean
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
  id?: string
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const sizeStyles: Record<string, string> = {
  sm: 'h-8 text-xs pl-8 pr-8',
  md: 'h-10 text-sm pl-9 pr-9',
  lg: 'h-12 text-base pl-10 pr-10',
}

const iconSizeStyles: Record<string, string> = {
  sm: 'size-3.5 left-2.5',
  md: 'size-4 left-3',
  lg: 'size-5 left-3',
}

// ─── Component ───────────────────────────────────────────────────────────────

export function SearchBar({
  value: controlledValue,
  onChange,
  onSearch,
  onClear,
  placeholder = 'Search…',
  isLoading = false,
  disabled = false,
  size = 'md',
  className,
  id: providedId,
}: SearchBarProps) {
  const generatedId = React.useId()
  const id = providedId ?? generatedId
  const [internalValue, setInternalValue] = React.useState('')

  const value = controlledValue ?? internalValue

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value
    setInternalValue(next)
    onChange?.(next)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') onSearch?.(value)
    if (e.key === 'Escape') handleClear()
  }

  const handleClear = () => {
    setInternalValue('')
    onChange?.('')
    onClear?.()
  }

  const showClear = value.length > 0 && !isLoading

  return (
    <div className={cn('relative flex items-center', className)}>
      {/* Leading icon */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute text-[var(--muted-foreground)]',
          iconSizeStyles[size]
        )}
      >
        {isLoading ? (
          <Loader2 className="size-full animate-spin" />
        ) : (
          <Search className="size-full" />
        )}
      </span>

      <input
        id={id}
        type="search"
        role="searchbox"
        aria-label={placeholder}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={disabled || isLoading}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        className={cn(
          'w-full rounded-[var(--radius-lg)]',
          'border border-[var(--input)] bg-[var(--background)]',
          'text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]',
          'transition-all duration-[var(--duration-fast)]',
          'focus-visible:outline-none focus-visible:ring-2',
          'focus-visible:border-[var(--ring)] focus-visible:ring-[var(--ring)]/20',
          'disabled:cursor-not-allowed disabled:opacity-50',
          // Remove native search clear button
          '[&::-webkit-search-cancel-button]:hidden',
          sizeStyles[size]
        )}
      />

      {/* Clear button */}
      <AnimatePresence>
        {showClear && (
          <motion.button
            key="clear"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.1 }}
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className={cn(
              'absolute right-2.5 flex items-center justify-center',
              'size-5 rounded-[var(--radius-full)]',
              'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
              'hover:bg-[var(--muted)] transition-colors duration-[var(--duration-fast)]',
              'focus-visible:outline-2 focus-visible:outline-[var(--ring)]'
            )}
          >
            <X className="size-3" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
