'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Plus, Folder, Users, Settings, Search, MoreVertical, LayoutGrid, List } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardBody } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dropdown } from '@/components/ui/dropdown'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'

// Mock workspaces since we haven't built the store for it yet, but it's part of the requirement.
const MOCK_WORKSPACES = [
  { id: 'w1', name: 'Personal Life', description: 'Goals, habits, and daily tracking', color: '#3b82f6', icon: '🏠', members: 1, lastActive: '2 mins ago' },
  { id: 'w2', name: 'Startup Project', description: 'SaaS development roadmap', color: '#8b5cf6', icon: '🚀', members: 3, lastActive: '1 hour ago' },
  { id: 'w3', name: 'Learning & Notes', description: 'Book summaries and courses', color: '#10b981', icon: '📚', members: 1, lastActive: 'Yesterday' },
]

export default function WorkspacePage() {
  const [search, setSearch] = React.useState('')
  const [view, setView] = React.useState<'grid' | 'list'>('grid')

  const filtered = MOCK_WORKSPACES.filter(w => w.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <motion.div variants={STAGGER_CHILDREN} initial="initial" animate="animate" className="flex flex-col gap-6">
      <motion.div variants={FADE_IN_UP} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">Workspaces</h1>
          <p className="text-[var(--muted-foreground)] mt-1">Organize your life into different contexts.</p>
        </div>
        <Button leadingIcon={<Plus className="size-4" />}>New Workspace</Button>
      </motion.div>

      <motion.div variants={FADE_IN_UP} className="flex flex-col sm:flex-row gap-3">
        <Input placeholder="Search workspaces…" value={search} onChange={(e) => setSearch(e.target.value)} leadingIcon={<Search className="size-4" />} className="sm:max-w-xs" />
        <div className="flex gap-1 bg-[var(--muted)]/50 p-1 rounded-[var(--radius-lg)] w-fit">
          <button onClick={() => setView('grid')} className={cn('p-1.5 rounded-[var(--radius-md)] transition-colors', view === 'grid' ? 'bg-[var(--card)] shadow-sm' : 'hover:text-[var(--foreground)] text-[var(--muted-foreground)]')}><LayoutGrid className="size-4" /></button>
          <button onClick={() => setView('list')} className={cn('p-1.5 rounded-[var(--radius-md)] transition-colors', view === 'list' ? 'bg-[var(--card)] shadow-sm' : 'hover:text-[var(--foreground)] text-[var(--muted-foreground)]')}><List className="size-4" /></button>
        </div>
      </motion.div>

      {filtered.length === 0 ? (
        <EmptyState icon={<Folder className="size-8" />} title="No workspaces found" description="Create a workspace to group related goals and tasks." />
      ) : (
        <motion.div variants={STAGGER_CHILDREN} className={cn('grid gap-4', view === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1')}>
          {filtered.map((w) => (
            <motion.div key={w.id} variants={FADE_IN_UP}>
              <Card isHoverable className="group">
                <CardBody className={cn('p-5', view === 'list' && 'flex items-center gap-4')}>
                  <div className={cn('flex items-start justify-between gap-3', view === 'list' && 'flex-1')}>
                    <div className="flex items-center gap-3">
                      <div className="size-12 rounded-xl flex items-center justify-center text-2xl shadow-sm border border-black/5" style={{ backgroundColor: `${w.color}20` }}>
                        {w.icon}
                      </div>
                      <div>
                        <h3 className="font-semibold text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors">{w.name}</h3>
                        <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{w.description}</p>
                      </div>
                    </div>
                    {view === 'grid' && (
                      <Dropdown
                        trigger={<button className="p-1 rounded hover:bg-[var(--muted)] text-[var(--muted-foreground)]"><MoreVertical className="size-4" /></button>}
                        items={[{ value: 'edit', label: 'Edit settings' }, { value: 'delete', label: 'Delete workspace', destructive: true }]}
                        onSelect={() => {}}
                      />
                    )}
                  </div>
                  <div className={cn('flex items-center justify-between', view === 'grid' ? 'mt-4 pt-4 border-t border-[var(--border)]' : 'w-48 shrink-0')}>
                    <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                      <Users className="size-3.5" /> {w.members} {w.members === 1 ? 'member' : 'members'}
                    </div>
                    <p className="text-[10px] text-[var(--muted-foreground)]">{w.lastActive}</p>
                  </div>
                </CardBody>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  )
}
