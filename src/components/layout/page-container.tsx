import * as React from 'react'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PageContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Max-width constraint. Defaults to 'xl' (80rem) */
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'
  /** Adds standard page padding */
  padded?: boolean
  /** Centers content horizontally */
  centered?: boolean
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const maxWidthStyles: Record<NonNullable<PageContainerProps['maxWidth']>, string> = {
  sm: 'max-w-screen-sm',
  md: 'max-w-screen-md',
  lg: 'max-w-screen-lg',
  xl: 'max-w-screen-xl',
  '2xl': 'max-w-screen-2xl',
  full: 'max-w-full',
}

// ─── Component ───────────────────────────────────────────────────────────────

export function PageContainer({
  className,
  maxWidth = 'xl',
  padded = true,
  centered = true,
  children,
  ...props
}: PageContainerProps) {
  return (
    <div
      className={cn(
        'w-full',
        centered && 'mx-auto',
        padded && 'px-4 py-6 sm:px-6 lg:px-8',
        maxWidthStyles[maxWidth],
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
