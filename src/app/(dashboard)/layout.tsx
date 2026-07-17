// (dashboard)/layout.tsx — wraps all authenticated dashboard pages.
// Server component that fetches initial data and passes to client wrapper

import * as React from 'react'
import { redirect } from 'next/navigation'
import { getCurrentUserId } from '@/lib/auth-server'
import { db } from '@/lib/db'
import { DashboardClientWrapper } from './dashboard-client-wrapper'
import { DASHBOARD_NAV_ITEMS } from '@/constants/layout'
import type { NavItem, UserProfile } from '@/types/layout'
import { DEMO_USER, isDemoMode } from '@/lib/demo-config'

const NAV_ITEMS: NavItem[] = DASHBOARD_NAV_ITEMS.map((item) => ({ ...item }))

export default async function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // In demo mode, use demo user directly
  if (isDemoMode()) {
    const userProfile: UserProfile = {
      name: DEMO_USER.name,
      email: DEMO_USER.email,
      avatar: DEMO_USER.avatarUrl,
      role: DEMO_USER.role,
    }

    return (
      <DashboardClientWrapper
        navItems={NAV_ITEMS}
        user={userProfile}
        initialNotifications={[]}
        appName="LifeQuest AI"
      >
        {children}
      </DashboardClientWrapper>
    )
  }

  const userId = await getCurrentUserId()
  
  if (!userId) {
    redirect('/login')
  }

  // Fetch user data server-side with error handling
  let user: any = null
  let notifications: any[] = []

  try {
    user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
        role: true,
      },
    })

    if (!user) {
      redirect('/login')
    }

    // Fetch initial notifications server-side
    const notificationsData = await db.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: {
        id: true,
        type: true,
        title: true,
        body: true,
        link: true,
        isRead: true,
        createdAt: true,
      },
    })

    notifications = notificationsData.map(n => ({
      id: n.id,
      title: n.title,
      description: n.body || undefined,
      timestamp: n.createdAt.toISOString(),
      read: n.isRead,
      type: n.type as 'info' | 'success' | 'warning' | 'error',
      href: n.link || undefined,
    }))
  } catch (error: any) {
    // Handle database not configured error
    if (error.message?.includes('DATABASE_URL')) {
      // Return a minimal layout with error state
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-[var(--foreground)] mb-2">Database Not Configured</h1>
            <p className="text-[var(--muted-foreground)]">Please set the DATABASE_URL environment variable.</p>
          </div>
        </div>
      )
    }
    // For other errors, redirect to login
    redirect('/login')
  }

  const userProfile: UserProfile = {
    name: user.name || 'User',
    email: user.email,
    avatar: user.avatarUrl ?? undefined,
    role: user.role,
  }

  return (
    <DashboardClientWrapper
      navItems={NAV_ITEMS}
      user={userProfile}
      initialNotifications={notifications}
      appName="LifeQuest AI"
    >
      {children}
    </DashboardClientWrapper>
  )
}

