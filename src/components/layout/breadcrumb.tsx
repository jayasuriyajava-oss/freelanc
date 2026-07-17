'use client'

import * as React from 'react'
import Link from 'next/link'
import { ChevronRight, Home } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { BreadcrumbItem } from '@/types/layout'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[]
  showHome?: boolean
  separator?: React.ReactNode
}

// ─── Component ───────────────────────────────────────────────────────────────

export function Breadcrumb({
  className,
  items,
  showHome = true,
  separator,
  ...props
}: BreadcrumbProps) {
  const allItems: BreadcrumbItem[] = showHome
    ? [{ label: 'Home', href: '/' }, ...items]
    : items

  const defaultSeparator = (
    <ChevronRight
      className="size-3.5 shrink-0 text-[var(--muted-foreground)]"
      aria-hidden="true"
    />
  )

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn('flex', className)}
      {...props}
    >
      <ol
        className="flex items-center gap-1.5 flex-wrap text-sm text-[var(--muted-foreground)]"
        role="list"
      >
        {allItems.map((item, index) => {
          const isLast = index === allItems.length - 1
          const isFirst = index === 0 && showHome

          return (
            <li key={index} className="flex items-center gap-1.5">
              {isFirst ? (
                item.href ? (
                  <Link
                    href={item.href}
                    aria-label="Home"
                    className={cn(
                      'flex items-center transition-colors duration-[var(--duration-fast)]',
                      'hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-[var(--ring)] rounded-[var(--radius-sm)]'
                    )}
                  >
                    <Home className="size-3.5" aria-hidden="true" />
                  </Link>
                ) : (
                  <Home className="size-3.5" aria-hidden="true" />
                )
              ) : isLast ? (
                <span
                  aria-current="page"
                  className="font-medium text-[var(--foreground)] truncate max-w-[12rem]"
                >
                  {item.label}
                </span>
              ) : item.href ? (
                <Link
                  href={item.href}
                  className={cn(
                    'truncate max-w-[10rem] transition-colors duration-[var(--duration-fast)]',
                    'hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-[var(--ring)] rounded-[var(--radius-sm)]'
                  )}
                >
                  {item.label}
                </Link>
              ) : (
                <span className="truncate max-w-[10rem]">{item.label}</span>
              )}

              {!isLast && (
                <span aria-hidden="true">{separator ?? defaultSeparator}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
