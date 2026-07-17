'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface RadioOption {
  label: string
  value: string
  description?: string
  disabled?: boolean
}

export interface RadioGroupProps {
  name: string
  options: RadioOption[]
  value?: string
  onChange?: (value: string) => void
  orientation?: 'horizontal' | 'vertical'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  disabled?: boolean
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const sizeStyles: Record<string, { dot: string; radio: string; label: string }> = {
  sm: { dot: 'size-2', radio: 'size-4', label: 'text-sm' },
  md: { dot: 'size-2.5', radio: 'size-5', label: 'text-sm' },
  lg: { dot: 'size-3', radio: 'size-6', label: 'text-base' },
}

// ─── Component ───────────────────────────────────────────────────────────────

export function RadioGroup({
  name,
  options,
  value,
  onChange,
  orientation = 'vertical',
  size = 'md',
  className,
  disabled: groupDisabled = false,
}: RadioGroupProps) {
  const { dot, radio, label: labelSize } = sizeStyles[size]

  return (
    <div
      role="radiogroup"
      aria-label={name}
      className={cn(
        'flex gap-4',
        orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap',
        className
      )}
    >
      {options.map((opt) => {
        const isSelected = value === opt.value
        const isDisabled = groupDisabled || opt.disabled
        const inputId = `${name}-${opt.value}`
        const descId = `${inputId}-desc`

        return (
          <label
            key={opt.value}
            htmlFor={inputId}
            className={cn(
              'flex items-start gap-3 cursor-pointer',
              isDisabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            <div className="relative flex items-center justify-center mt-0.5">
              <input
                type="radio"
                id={inputId}
                name={name}
                value={opt.value}
                checked={isSelected}
                disabled={isDisabled}
                aria-describedby={opt.description ? descId : undefined}
                onChange={() => !isDisabled && onChange?.(opt.value)}
                className="sr-only"
              />
              {/* Custom radio */}
              <div
                aria-hidden="true"
                className={cn(
                  radio,
                  'flex items-center justify-center rounded-[var(--radius-full)]',
                  'border-2 transition-colors duration-[var(--duration-fast)]',
                  isSelected
                    ? 'border-[var(--primary)]'
                    : 'border-[var(--input)] bg-[var(--background)]'
                )}
              >
                <motion.span
                  animate={{ scale: isSelected ? 1 : 0, opacity: isSelected ? 1 : 0 }}
                  transition={{ duration: 0.15 }}
                  className={cn(dot, 'rounded-[var(--radius-full)] bg-[var(--primary)] block')}
                />
              </div>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className={cn(labelSize, 'font-medium text-[var(--foreground)] leading-none')}>
                {opt.label}
              </span>
              {opt.description && (
                <span id={descId} className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                  {opt.description}
                </span>
              )}
            </div>
          </label>
        )
      })}
    </div>
  )
}
