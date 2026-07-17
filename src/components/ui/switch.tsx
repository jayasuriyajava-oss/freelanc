'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SwitchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: string
  description?: string
  size?: 'sm' | 'md' | 'lg'
  onCheckedChange?: (checked: boolean) => void
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const sizeConfig = {
  sm: { track: 'w-7 h-4', thumb: 'size-3', translate: 'translateX(12px)' },
  md: { track: 'w-9 h-5', thumb: 'size-4', translate: 'translateX(16px)' },
  lg: { track: 'w-12 h-6', thumb: 'size-5', translate: 'translateX(24px)' },
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  (
    {
      className,
      label,
      description,
      size = 'md',
      checked,
      disabled,
      onChange,
      onCheckedChange,
      id: providedId,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId()
    const id = providedId ?? generatedId
    const descId = React.useId()

    const { track, thumb, translate } = sizeConfig[size]

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange?.(e)
      onCheckedChange?.(e.target.checked)
    }

    return (
      <div className={cn('flex items-start gap-3', className)}>
        <div className="relative flex items-center">
          <input
            ref={ref}
            type="checkbox"
            role="switch"
            id={id}
            checked={checked}
            disabled={disabled}
            aria-checked={checked}
            aria-disabled={disabled}
            aria-describedby={description ? descId : undefined}
            onChange={handleChange}
            className="sr-only peer"
            {...props}
          />
          <div
            aria-hidden="true"
            onClick={() => {
              if (!disabled) {
                const input = document.getElementById(id) as HTMLInputElement
                input?.click()
              }
            }}
            className={cn(
              track,
              'relative flex items-center rounded-[var(--radius-full)] p-0.5 cursor-pointer',
              'transition-colors duration-[var(--duration-normal)]',
              'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--ring)]',
              checked
                ? 'bg-[var(--primary)]'
                : 'bg-[var(--muted)]',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            <motion.div
              animate={{ x: checked ? parseInt(translate) : 0 }}
              transition={{ type: 'spring', stiffness: 700, damping: 40 }}
              className={cn(
                thumb,
                'rounded-[var(--radius-full)] bg-white shadow-sm shrink-0'
              )}
            />
          </div>
        </div>

        {(label || description) && (
          <div className="flex flex-col gap-0.5">
            {label && (
              <label
                htmlFor={id}
                className={cn(
                  'text-sm font-medium cursor-pointer leading-none text-[var(--foreground)]',
                  disabled && 'opacity-50 cursor-not-allowed'
                )}
              >
                {label}
              </label>
            )}
            {description && (
              <p id={descId} className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                {description}
              </p>
            )}
          </div>
        )}
      </div>
    )
  }
)
Switch.displayName = 'Switch'
