'use client'

// DashboardClientWrapper — client component that handles interactive features
// Receives pre-fetched data from server component

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { useAuth } from '@/providers/auth-provider'
import { GlobalSearch } from '@/components/search/global-search'
import type { NavItem, NotificationItem, UserProfile } from '@/types/layout'

interface DashboardClientWrapperProps {
  children: React.ReactNode
  navItems: NavItem[]
  user: UserProfile
  initialNotifications: NotificationItem[]
  appName: string
}

export function DashboardClientWrapper({
  children,
  navItems,
  user,
  initialNotifications,
  appName,
}: DashboardClientWrapperProps) {
  const { logout } = useAuth()
  const router = useRouter()
  const [notifications, setNotifications] = React.useState<NotificationItem[]>(initialNotifications)
  const [searchOpen, setSearchOpen] = React.useState(false)

  // Poll for new notifications every 30 seconds
  React.useEffect(() => {
    async function fetchNotifications() {
      try {
        const res = await fetch('/api/notifications')
        if (res.ok) {
          const data = await res.json()
          setNotifications(data.notifications || [])
        }
      } catch {}
    }

    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  // Global search shortcut: Cmd+K / Ctrl+K
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(prev => !prev)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const handleMarkAllRead = React.useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    try {
      await fetch('/api/notifications', { method: 'PATCH' })
    } catch {}
  }, [])

  const handleDismissNotification = React.useCallback(async (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
    try {
      await fetch(`/api/notifications/${id}`, { method: 'DELETE' })
    } catch {}
  }, [])

  const handleMarkReadNotification = React.useCallback(async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
    try {
      await fetch(`/api/notifications/${id}`, { method: 'PATCH' })
    } catch {}
  }, [])

  return (
    <>
      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
      <DashboardLayout
        navItems={navItems}
        user={user}
        notifications={notifications}
        onMarkAllRead={handleMarkAllRead}
        onDismissNotification={handleDismissNotification}
        onMarkReadNotification={handleMarkReadNotification}
        onSignOut={logout}
        appName={appName}
        showFooter={false}
        onSearchClick={() => setSearchOpen(true)}
      >
        {children}
      </DashboardLayout>
    </>
  )
}
