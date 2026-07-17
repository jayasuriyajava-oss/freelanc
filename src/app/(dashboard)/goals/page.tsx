'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Plus, Target, Search, MoreHorizontal, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { EmptyState } from '@/components/ui/empty-state'
import { Tabs } from '@/components/ui/tabs'
import { Dropdown } from '@/components/ui/dropdown'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'
import { useAppStore } from '@/providers/app-store-provider'
import { useToast } from '@/components/ui/toast'
import type { Goal, GoalStatus, GoalCategory } from '@/types/goal'

const STATUS_CONFIG: Record<GoalStatus, { label: string; variant: 'default' | 'success' | 'warning' | 'ghost' | 'outline' | 'destructive' | 'secondary' | 'primary' | 'link' }> = {
  not_started: { label: 'Not Started', variant: 'ghost' },
  in_progress:  { label: 'In Progress', variant: 'default' },
  completed:    { label: 'Completed',   variant: 'success' },
  paused:       { label: 'Paused',      variant: 'warning' },
  cancelled:    { label: 'Cancelled',   variant: 'destructive' },
}

const CATEGORY_EMOJI: Record<GoalCategory, string> = {
  health: '❤️', fitness: '💪', learning: '📚', career: '💼',
  finance: '💰', relationships: '🤝', creativity: '🎨', mindfulness: '🧘', other: '⭐',
}

const PRIORITY_COLOR: Record<Goal['priority'], string> = {
  low: 'text-[var(--muted-foreground)]',
  medium: 'text-amber-500',
  high: 'text-[var(--destructive)]',
}

function GoalCard({ goal }: { goal: Goal }) {
  const { deleteGoal, updateGoal } = useAppStore()
  const { toast } = useToast()
  const [now] = React.useState(() => Date.now())

  const status = STATUS_CONFIG[goal.status]
  const daysLeft = goal.dueDate
    ? Math.ceil((new Date(goal.dueDate).getTime() - now) / (1000 * 60 * 60 * 24))
    : null

  return (
    <motion.div variants={FADE_IN_UP}>
      <Card isHoverable>
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <span className="text-2xl shrink-0 mt-0.5" aria-hidden="true">{CATEGORY_EMOJI[goal.category]}</span>
              <div className="min-w-0">
                <Link href={`/goals/${goal.id}`}>
                  <CardTitle className="text-base hover:text-[var(--primary)] transition-colors leading-snug">{goal.title}</CardTitle>
                </Link>
                {goal.description && <p className="text-xs text-[var(--muted-foreground)] mt-1 line-clamp-2">{goal.description}</p>}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Badge variant={status.variant} size="sm">{status.label}</Badge>
              <Dropdown
                trigger={
                  <button aria-label="Goal options" className="p-1 rounded-[var(--radius-sm)] hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-colors">
                    <MoreHorizontal className="size-4" />
                  </button>
                }
                items={[
                  { value: 'view', label: 'View details' },
                  { value: 'edit', label: 'Edit goal' },
                  { value: 'complete', label: 'Mark complete' },
                  { separator: true },
                  { value: 'delete', label: 'Delete', destructive: true },
                ]}
                onSelect={(value) => {
                  if (value === 'view') window.location.href = `/goals/${goal.id}`
                  if (value === 'edit') window.location.href = `/goals/${goal.id}/edit`
                  if (value === 'complete') { updateGoal(goal.id, { status: 'completed', progress: 100 }); toast({ title: 'Goal completed! 🎉', variant: 'success' }) }
                  if (value === 'delete') { deleteGoal(goal.id); toast({ title: 'Goal deleted', variant: 'default' }) }
                }}
              />
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <div className="flex flex-col gap-3">
            <Progress value={goal.progress} size="sm" label={`${goal.progress}% complete`} showValue variant={goal.status === 'completed' ? 'success' : 'default'} />
            <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <div className="flex items-center gap-3">
                <span className={PRIORITY_COLOR[goal.priority]}>{goal.priority} priority</span>
                <Badge variant="secondary" size="sm">+{goal.xpReward} XP</Badge>
              </div>
              {daysLeft !== null && goal.status !== 'completed' && (
                <span className={cn(daysLeft < 30 ? 'text-[var(--destructive)]' : '')}>
                  {daysLeft > 0 ? `${daysLeft}d left` : 'Overdue'}
                </span>
              )}
            </div>
            {goal.milestones.length > 0 && (
              <div className="flex items-center gap-1.5">
                {goal.milestones.slice(0, 4).map((ms) => (
                  <span key={ms.id} className={cn('size-2 rounded-full', ms.completed ? 'bg-[var(--success)]' : 'bg-[var(--muted)]')} aria-label={ms.title} />
                ))}
                {goal.milestones.length > 4 && <span className="text-[10px] text-[var(--muted-foreground)]">+{goal.milestones.length - 4}</span>}
              </div>
            )}
          </div>
        </CardBody>
      </Card>
    </motion.div>
  )
}

const TABS = [
  { value: 'all', label: 'All' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'not_started', label: 'Not Started' },
]

export default function GoalsPage() {
  const { goals } = useAppStore()
  const [search, setSearch] = React.useState('')
  const [activeTab, setActiveTab] = React.useState('all')

  const filtered = goals.filter((g) => {
    const matchesSearch =
      g.title.toLowerCase().includes(search.toLowerCase()) ||
      g.description?.toLowerCase().includes(search.toLowerCase()) ||
      g.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
    const matchesTab = activeTab === 'all' || g.status === activeTab
    return matchesSearch && matchesTab
  })

  const stats = {
    total: goals.length,
    inProgress: goals.filter((g) => g.status === 'in_progress').length,
    completed: goals.filter((g) => g.status === 'completed').length,
    avgProgress: goals.length ? Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / goals.length) : 0,
  }

  return (
    <motion.div variants={STAGGER_CHILDREN} initial="initial" animate="animate" className="flex flex-col gap-6">
      <motion.div variants={FADE_IN_UP} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">Goals</h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">Track and achieve your life goals.</p>
        </div>
        <Link href="/goals/new">
          <Button leadingIcon={<Plus className="size-4" />}>New Goal</Button>
        </Link>
      </motion.div>

      <motion.div variants={FADE_IN_UP} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Goals',   value: stats.total,         color: 'text-[var(--foreground)]' },
          { label: 'In Progress',   value: stats.inProgress,    color: 'text-blue-500' },
          { label: 'Completed',     value: stats.completed,     color: 'text-[var(--success)]' },
          { label: 'Avg. Progress', value: `${stats.avgProgress}%`, color: 'text-purple-500' },
        ].map((s) => (
          <div key={s.label} className="flex flex-col gap-1 p-4 rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--card)]">
            <p className="text-xs text-[var(--muted-foreground)]">{s.label}</p>
            <p className={cn('text-2xl font-bold tabular-nums', s.color)}>{s.value}</p>
          </div>
        ))}
      </motion.div>

      <motion.div variants={FADE_IN_UP} className="flex flex-col sm:flex-row gap-3">
        <Input placeholder="Search goals…" value={search} onChange={(e) => setSearch(e.target.value)} leadingIcon={<Search className="size-4" />} className="sm:max-w-xs" />
        <Tabs items={TABS} value={activeTab} onChange={setActiveTab} variant="pills" size="sm" />
      </motion.div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Target className="size-8" />}
          title="No goals found"
          description={search ? `No goals match "${search}".` : 'Create your first goal to start your journey!'}
          action={!search && <Link href="/goals/new"><Button leadingIcon={<Plus className="size-4" />}>Create goal</Button></Link>}
        />
      ) : (
        <motion.div variants={STAGGER_CHILDREN} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((goal) => <GoalCard key={goal.id} goal={goal} />)}
        </motion.div>
      )}

      {filtered.length > 0 && (
        <motion.div variants={FADE_IN_UP} className="flex justify-center">
          <Link href="/analytics">
            <Button variant="ghost" trailingIcon={<ArrowRight className="size-4" />}>View goal analytics</Button>
          </Link>
        </motion.div>
      )}
    </motion.div>
  )
}
