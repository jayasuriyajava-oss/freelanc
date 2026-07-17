'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronLeft, ChevronRight, ChevronDown, PanelLeft,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Tooltip } from '@/components/ui/tooltip'
import { ProfileMenu } from './profile-menu'
import { SIDEBAR_WIDTH, SIDEBAR_COLLAPSED_WIDTH } from '@/constants/layout'
import { Icons } from '@/components/ui/icons'
import type { NavItem, UserProfile } from '@/types/layout'

// ─── Icon Map ─────────────────────────────────────────────────────────────────

const ICON_MAP: Record<string, React.ElementType> = {
  'layout-dashboard': Icons.LayoutDashboard,
  'bar-chart-2': Icons.BarChart2,
  'folder-open': Icons.FolderOpen,
  'check-square': Icons.CheckSquare,
  'message-square': Icons.MessageSquare,
  settings: Icons.Settings,
  target: Icons.Target,
  'book-open': Icons.BookOpen,
  repeat: Icons.Repeat,
  bot: Icons.Bot,
  calendar: Icons.Calendar,
  user: Icons.User,
  'file-text': Icons.FileText,
  library: Icons.Library,
  bell: Icons.Bell,
  users: Icons.Users,
  briefcase: Icons.Briefcase,
  globe: Icons.Globe,
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SidebarProps {
  navItems: NavItem[]
  user?: UserProfile
  logo?: React.ReactNode
  appName?: string
  onSignOut?: () => void
  defaultCollapsed?: boolean
  className?: string
}

// Extend NavItem locally to support section labels
type SidebarNavItem = NavItem & { section?: string }

export interface SidebarContextValue {
  collapsed: boolean
  setCollapsed: (v: boolean) => void
  toggle: () => void
}

// ─── Context ──────────────────────────────────────────────────────────────────

export const SidebarContext = React.createContext<SidebarContextValue>({
  collapsed: false,
  setCollapsed: () => {},
  toggle: () => {},
})

export function useSidebar() {
  return React.useContext(SidebarContext)
}

// ─── Section Divider ─────────────────────────────────────────────────────────

function SectionLabel({ label, collapsed }: { label: string; collapsed: boolean }) {
  if (collapsed) {
    return <div className="mx-2 my-1 border-t border-[var(--border)]" />
  }
  return (
    <div className="flex items-center gap-2 px-3 pt-3 pb-1">
      <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--muted-foreground)]/60">
        {label}
      </span>
    </div>
  )
}

// ─── Nav Item Row ─────────────────────────────────────────────────────────────

function NavRow({
  item,
  collapsed,
  depth = 0,
}: {
  item: SidebarNavItem
  collapsed: boolean
  depth?: number
}) {
  const pathname = usePathname()
  const [childOpen, setChildOpen] = React.useState(false)
  const hasChildren = !!item.children?.length
  const IconComp = item.icon ? (ICON_MAP[item.icon as string] ?? null) : null

  const isActive =
    item.isActive ?? (item.href ? pathname === item.href || pathname.startsWith(item.href + '/') : false)

  const rowContent = (
    <motion.div
      whileTap={{ scale: 0.98 }}
      className={cn(
        'flex items-center gap-2.5 w-full px-3 py-2 text-sm rounded-[var(--radius-md)]',
        'transition-colors duration-[var(--duration-fast)]',
        'focus-visible:outline-2 focus-visible:outline-[var(--ring)]',
        depth > 0 && 'ml-6 w-[calc(100%-1.5rem)] text-xs',
        collapsed && depth === 0 && 'justify-center px-2',
        isActive
          ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
          : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]',
        item.disabled && 'opacity-50 pointer-events-none'
      )}
    >
      {IconComp && (
        <IconComp
          className={cn('shrink-0', collapsed && depth === 0 ? 'size-5' : 'size-4')}
          aria-hidden="true"
        />
      )}

      {!collapsed && (
        <>
          <span className="flex-1 truncate">{item.label}</span>
          {item.badge !== undefined && !hasChildren && (
            <Badge variant={isActive ? 'secondary' : 'ghost'} size="sm">
              {item.badge}
            </Badge>
          )}
          {hasChildren && (
            <ChevronDown
              className={cn(
                'size-3.5 shrink-0 transition-transform duration-[var(--duration-fast)]',
                childOpen && 'rotate-180'
              )}
              aria-hidden="true"
            />
          )}
        </>
      )}
    </motion.div>
  )

  const trigger = hasChildren ? (
    <button
      type="button"
      aria-expanded={childOpen}
      aria-label={item.label}
      onClick={() => setChildOpen((o) => !o)}
      className="w-full"
    >
      {rowContent}
    </button>
  ) : item.href ? (
    <Link
      href={item.href}
      aria-current={isActive ? 'page' : undefined}
      aria-label={item.label}
      target={item.isExternal ? '_blank' : undefined}
      rel={item.isExternal ? 'noopener noreferrer' : undefined}
    >
      {rowContent}
    </Link>
  ) : (
    <div>{rowContent}</div>
  )

  const withTooltip =
    collapsed && depth === 0 ? (
      <Tooltip content={item.label} placement="right">
        {trigger}
      </Tooltip>
    ) : (
      trigger
    )

  return (
    <li>
      {withTooltip}
      {hasChildren && !collapsed && (
        <AnimatePresence initial={false}>
          {childOpen && (
            <motion.ul
              role="list"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden mt-0.5 flex flex-col gap-0.5"
            >
              {item.children!.map((child, i) => (
                <NavRow key={i} item={child} collapsed={false} depth={depth + 1} />
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      )}
    </li>
  )
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

export function Sidebar({
  navItems,
  user,
  logo,
  appName = 'LifeQuest',
  onSignOut,
  defaultCollapsed = false,
  className,
}: SidebarProps) {
  const [collapsed, setCollapsed] = React.useState(defaultCollapsed)
  const toggle = () => setCollapsed((c) => !c)

  const ctx = React.useMemo(
    () => ({ collapsed, setCollapsed, toggle }),
    [collapsed]
  )

  const width = collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH

  return (
    <SidebarContext.Provider value={ctx}>
      <motion.aside
        animate={{ width }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className={cn(
          'hidden md:flex flex-col h-screen shrink-0 overflow-hidden',
          'bg-[var(--card)] border-r border-[var(--border)]',
          'relative z-[var(--z-sticky)]',
          className
        )}
        aria-label="Main navigation"
      >
        {/* Logo */}
        <div
          className={cn(
            'flex items-center h-14 px-4 border-b border-[var(--border)] shrink-0 gap-2.5',
            collapsed && 'justify-center px-2'
          )}
        >
          <div aria-hidden="true" className="shrink-0">
            {logo ?? (
              <div className="size-7 rounded-[var(--radius-md)] bg-[var(--primary)] flex items-center justify-center">
                <PanelLeft className="size-4 text-[var(--primary-foreground)]" />
              </div>
            )}
          </div>
          {!collapsed && (
            <motion.span
              initial={false}
              animate={{ opacity: 1 }}
              className="text-sm font-bold text-[var(--foreground)] truncate"
            >
              {appName}
            </motion.span>
          )}
        </div>

        {/* Nav */}
        <nav aria-label="Sidebar navigation" className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2">
          <ul role="list" className="flex flex-col gap-0.5">
            {(navItems as SidebarNavItem[]).map((item, i) => (
              <React.Fragment key={i}>
                {item.section && (
                  <SectionLabel label={item.section} collapsed={collapsed} />
                )}
                <NavRow item={item} collapsed={collapsed} />
              </React.Fragment>
            ))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="border-t border-[var(--border)] p-2 shrink-0">
          {user ? (
            <ProfileMenu
              user={user}
              onSignOut={onSignOut}
              collapsed={collapsed}
            />
          ) : null}
        </div>

        {/* Collapse toggle */}
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cn(
            'absolute -right-3 top-[4.5rem] z-10',
            'flex items-center justify-center',
            'size-6 rounded-[var(--radius-full)]',
            'bg-[var(--card)] border border-[var(--border)] shadow-sm',
            'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
            'hover:bg-[var(--muted)] transition-colors duration-[var(--duration-fast)]',
            'focus-visible:outline-2 focus-visible:outline-[var(--ring)]'
          )}
        >
          {collapsed ? (
            <ChevronRight className="size-3" aria-hidden="true" />
          ) : (
            <ChevronLeft className="size-3" aria-hidden="true" />
          )}
        </button>
      </motion.aside>
    </SidebarContext.Provider>
  )
}
