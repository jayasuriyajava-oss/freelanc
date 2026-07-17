'use client'

// SettingsLayout — two-column layout: sidebar nav + content area.
// Used for settings pages with multiple sub-sections.

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { PageContainer } from './page-container'
import type { NavItem } from '@/types/layout'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SettingsLayoutProps {
  children: React.ReactNode
  navItems: NavItem[]
  title?: string
  description?: string
  className?: string
}

// ─── Settings Sidebar Nav ─────────────────────────────────────────────────────

function SettingsSideNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname()

  return (
    <nav aria-label="Settings navigation" className="w-full md:w-52 lg:w-60 shrink-0">
      <ul role="list" className="flex flex-col gap-0.5">
        {items.map((item, i) => {
          const isActive = item.isActive ?? (item.href ? pathname === item.href : false)
          return (
            <li key={i}>
              {item.href ? (
                <Link
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2 text-sm rounded-[var(--radius-md)]',
                    'transition-colors duration-[var(--duration-fast)]',
                    'focus-visible:outline-2 focus-visible:outline-[var(--ring)]',
                    isActive
                      ? 'bg-[var(--muted)] font-medium text-[var(--foreground)]'
                      : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]'
                  )}
                >
                  {item.icon && (
                    <span aria-hidden="true" className="shrink-0">
                      {item.icon}
                    </span>
                  )}
                  {item.label}
                </Link>
              ) : (
                <span className="px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[var(--muted-foreground)]">
                  {item.label}
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

// ─── Component ───────────────────────────────────────────────────────────────

export function SettingsLayout({
  children,
  navItems,
  title = 'Settings',
  description,
  className,
}: SettingsLayoutProps) {
  return (
    <PageContainer maxWidth="xl" className={className}>
      {/* Page heading */}
      <div className="mb-8 flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">{title}</h1>
        {description && (
          <p className="text-sm text-[var(--muted-foreground)]">{description}</p>
        )}
      </div>

      {/* Two-column layout */}
      <div className="flex flex-col md:flex-row gap-8">
        <SettingsSideNav items={navItems} />

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div
            className={cn(
              'rounded-[var(--radius-xl)] border border-[var(--border)]',
              'bg-[var(--card)] p-6 md:p-8'
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
