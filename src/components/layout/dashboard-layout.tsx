'use client'

// DashboardLayout — shell for authenticated dashboard pages.
// Composes: Sidebar + Navbar + PageContainer + Footer.
// Consumed by app/(dashboard)/layout.tsx

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Sidebar, SidebarContext } from './sidebar'
import { Navbar } from './navbar'
import { Footer } from './footer'
import { PageContainer } from './page-container'
import type { NavItem, NotificationItem, UserProfile, BreadcrumbItem } from '@/types/layout'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DashboardLayoutProps {
  children: React.ReactNode
  navItems: NavItem[]
  user?: UserProfile
  notifications?: NotificationItem[]
  breadcrumbs?: BreadcrumbItem[]
  onSearch?: (value: string) => void
  onSearchClick?: () => void
  onMarkAllRead?: () => void
  onDismissNotification?: (id: string) => void
  onMarkReadNotification?: (id: string) => void
  onSignOut?: () => void
  appName?: string
  showFooter?: boolean
  className?: string
}

// ─── Component ───────────────────────────────────────────────────────────────

export function DashboardLayout({
  children,
  navItems,
  user,
  notifications = [],
  breadcrumbs = [],
  onSearch,
  onSearchClick,
  onMarkAllRead,
  onDismissNotification,
  onMarkReadNotification,
  onSignOut,
  appName = 'LifeQuest AI',
  showFooter = true,
  className,
}: DashboardLayoutProps) {
  return (
    <div className={cn('flex h-screen overflow-hidden bg-[var(--background)]', className)}>
      {/* Sidebar */}
      <Sidebar
        navItems={navItems}
        user={user}
        appName={appName}
        onSignOut={onSignOut}
      />

      {/* Main area */}
      <SidebarContext.Consumer>
        {() => (
          <div
            className="flex flex-col flex-1 min-w-0 overflow-hidden"
            style={{
              // On desktop, compensate sidebar width in mobile hidden case
              marginLeft: 0,
            }}
          >
            {/* Navbar */}
            <Navbar
              user={user}
              notifications={notifications}
              breadcrumbs={breadcrumbs}
              onSearch={onSearch}
              onMarkAllRead={onMarkAllRead}
              onDismissNotification={onDismissNotification}
              onMarkReadNotification={onMarkReadNotification}
              onSignOut={onSignOut}
            />

            {/* Scrollable content */}
            <main
              id="main-content"
              tabIndex={-1}
              className="flex-1 overflow-y-auto focus-visible:outline-none"
              aria-label="Main content"
            >
              <PageContainer>
                {children}
              </PageContainer>

              {showFooter && <Footer compact />}
            </main>
          </div>
        )}
      </SidebarContext.Consumer>
    </div>
  )
}
