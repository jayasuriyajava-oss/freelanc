// (dashboard)/layout.tsx — wraps all authenticated dashboard pages.
// Server component that fetches initial data and passes to client wrapper

import * as React from 'react'
import { redirect } from 'next/navigation'
import { getCurrentUserId } from '@/lib/auth-server'
import { db } from '@/lib/db'
import { DashboardClientWrapper } from './dashboard-client-wrapper'
import { DASHBOARD_NAV_ITEMS } from '@/constants/layout'
import type { NavItem, UserProfile } from '@/types/layout'

const NAV_ITEMS: NavItem[] = DASHBOARD_NAV_ITEMS.map((item) => ({ ...item }))

export default async function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const userId = await getCurrentUserId()
  
  if (!userId) {
    redirect('/login')
  }

  // Fetch user data server-side
  const user = await db.user.findUnique({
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

  const userProfile: UserProfile = {
    name: user.name || 'User',
    email: user.email,
    avatar: user.avatarUrl ?? undefined,
    role: user.role,
  }

  // Fetch initial notifications server-side
  const notifications = await db.notification.findMany({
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

  const serializedNotifications = notifications.map(n => ({
    id: n.id,
    title: n.title,
    description: n.body || undefined,
    timestamp: n.createdAt.toISOString(),
    read: n.isRead,
    type: n.type as 'info' | 'success' | 'warning' | 'error',
    href: n.link || undefined,
  }))

  return (
    <DashboardClientWrapper
      navItems={NAV_ITEMS}
      user={userProfile}
      initialNotifications={serializedNotifications}
      appName="LifeQuest AI"
    >
      {children}
    </DashboardClientWrapper>
  )
}

