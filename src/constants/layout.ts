// ============================================================
// Layout Constants — Dimensions, breakpoints, nav items
// All values in rem to stay consistent with design tokens
// ============================================================

export const SIDEBAR_WIDTH = '16rem'        // 256px
export const SIDEBAR_COLLAPSED_WIDTH = '4rem' // 64px
export const NAVBAR_HEIGHT = '3.5rem'       // 56px
export const FOOTER_HEIGHT = '3.5rem'       // 56px

// Default nav items — consumed by Sidebar & Navbar
export const DEFAULT_NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: 'layout-dashboard' },
  { label: 'Analytics', href: '/analytics', icon: 'bar-chart-2' },
  { label: 'Projects',  href: '/projects',  icon: 'folder-open' },
  { label: 'Tasks',     href: '/tasks',     icon: 'check-square' },
  { label: 'Messages',  href: '/messages',  icon: 'message-square', badge: 3 },
  { label: 'Settings',  href: '/settings',  icon: 'settings' },
] as const

// LifeQuest AI dashboard nav items
// Items with `section: true` render as a labelled divider in the sidebar
export const DASHBOARD_NAV_ITEMS = [
  // ── Community ─────────────────────────────────────────────
  { label: 'Community',      href: '/community',    icon: 'users',           section: 'Community' as const },
  { label: 'Spaces',         href: '/communities',  icon: 'globe' },
  { label: 'Messages',       href: '/messages',     icon: 'message-square' },
  { label: 'Jobs',           href: '/jobs',         icon: 'briefcase' },

  // ── Productivity ──────────────────────────────────────────
  { label: 'Dashboard',      href: '/dashboard',    icon: 'layout-dashboard', section: 'Workspace' as const },
  { label: 'Goals',          href: '/goals',        icon: 'target' },
  { label: 'Tasks',          href: '/tasks',        icon: 'check-square' },
  { label: 'Habits',         href: '/habits',       icon: 'repeat' },
  { label: 'Journal',        href: '/journal',      icon: 'book-open' },
  { label: 'Notes',          href: '/notes',        icon: 'file-text' },
  { label: 'Knowledge',      href: '/knowledge',    icon: 'library' },
  { label: 'Calendar',       href: '/calendar',     icon: 'calendar' },
  { label: 'Reminders',      href: '/reminders',    icon: 'bell' },
  { label: 'Workspace',      href: '/workspace',    icon: 'folder-open' },

  // ── AI & Tools ────────────────────────────────────────────
  { label: 'AI Coach',       href: '/ai',           icon: 'bot',              section: 'AI & Tools' as const },
  { label: 'Analytics',      href: '/analytics',    icon: 'bar-chart-2' },
  { label: 'Settings',       href: '/settings',     icon: 'settings' },
] as const

// Settings sub-nav items
export const SETTINGS_NAV_ITEMS = [
  { label: 'Account',       href: '/settings/account' },
  { label: 'Notifications', href: '/settings/notifications' },
  { label: 'Privacy',       href: '/settings/privacy' },
  { label: 'Appearance',    href: '/settings/appearance' },
  { label: 'Security',      href: '/settings/security' },
] as const

