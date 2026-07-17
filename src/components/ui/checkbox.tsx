'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: string
  description?: string
  indeterminate?: boolean
  size?: 'sm' | 'md' | 'lg'
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const sizeStyles: Record<string, { box: string; label: string; icon: string }> = {
  sm: { box: 'size-4', label: 'text-sm', icon: 'size-2.5' },
  md: { box: 'size-5', label: 'text-sm', icon: 'size-3' },
  lg: { box: 'size-6', label: 'text-base', icon: 'size-4' },
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      className,
      label,
      description,
      indeterminate = false,
      size = 'md',
      checked,
      disabled,
      onChange,
      id: providedId,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId()
    const id = providedId ?? generatedId
    const descId = React.useId()

    const internalRef = React.useRef<HTMLInputElement>(null)
    React.useImperativeHandle(ref, () => internalRef.current!)

    React.useEffect(() => {
      if (internalRef.current) {
        internalRef.current.indeterminate = indeterminate
      }
    }, [indeterminate])

    const isChecked = checked || indeterminate
    const { box, label: labelSize, icon } = sizeStyles[size]

    return (
      <div className={cn('flex items-start gap-3', className)}>
        <div className="relative flex items-center justify-center mt-0.5">
          <input
            ref={internalRef}
            type="checkbox"
            id={id}
            checked={checked}
            disabled={disabled}
            aria-disabled={disabled}
            aria-describedby={description ? descId : undefined}
            onChange={onChange}
            className="sr-only peer"
            {...props}
          />
          <motion.div
            animate={isChecked ? 'checked' : 'unchecked'}
            variants={{
              checked: { scale: 1 },
              unchecked: { scale: 1 },
            }}
            className={cn(
              box,
              'flex items-center justify-center shrink-0',
              'rounded-[var(--radius-sm)] border-2 border-[var(--input)]',
              'transition-colors duration-[var(--duration-fast)] cursor-pointer',
              isChecked
                ? 'bg-[var(--primary)] border-[var(--primary)]'
                : 'bg-[var(--background)]',
              disabled && 'opacity-50 cursor-not-allowed',
              'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--ring)]'
            )}
            onClick={() => {
              if (!disabled) internalRef.current?.click()
            }}
            aria-hidden="true"
          >
            <AnimatedCheck visible={isChecked} iconClass={icon} indeterminate={indeterminate} />
          </motion.div>
        </div>

        {(label || description) && (
          <div className="flex flex-col gap-0.5">
            {label && (
              <label
                htmlFor={id}
                className={cn(
                  labelSize,
                  'font-medium leading-none cursor-pointer text-[var(--foreground)]',
                  disabled && 'opacity-50 cursor-not-allowed'
                )}
              >
                {label}
              </label>
            )}
            {description && (
              <p
                id={descId}
                className="text-xs text-[var(--muted-foreground)] leading-relaxed"
              >
                {description}
              </p>
            )}
          </div>
        )}
      </div>
    )
  }
)
Checkbox.displayName = 'Checkbox'

// ─── Animated Check ───────────────────────────────────────────────────────────

function AnimatedCheck({
  visible,
  iconClass,
  indeterminate,
}: {
  visible: boolean
  iconClass: string
  indeterminate: boolean
}) {
  return (
    <motion.span
      initial={false}
      animate={{ scale: visible ? 1 : 0, opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      className="text-[var(--primary-foreground)]"
    >
      {indeterminate ? (
        <span className={cn('block bg-current rounded-full h-0.5 w-full', iconClass)} />
      ) : (
        <Check className={iconClass} strokeWidth={3} aria-hidden="true" />
      )}
    </motion.span>
  )
}
