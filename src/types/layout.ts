// ============================================================
// Layout Types — Single source of truth for layout components
// ============================================================

export interface NavItem {
  label: string
  href: string
  icon?: React.ReactNode
  badge?: string | number
  children?: NavItem[]
  isExternal?: boolean
  isActive?: boolean
  disabled?: boolean
}

export interface BreadcrumbItem {
  label: string
  href?: string
}

export interface NotificationItem {
  id: string
  title: string
  description?: string
  timestamp: string
  read: boolean
  type?: 'info' | 'success' | 'warning' | 'error'
  href?: string
}

export interface UserProfile {
  name: string
  email: string
  avatar?: string
  role?: string
}
