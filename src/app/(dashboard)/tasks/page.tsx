'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, MoreHorizontal, CheckCircle2, Circle, Kanban, List, Filter } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardBody } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tabs } from '@/components/ui/tabs'
import { Dropdown } from '@/components/ui/dropdown'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'
import { useAppStore } from '@/providers/app-store-provider'
import { useToast } from '@/components/ui/toast'
import type { Task, TaskStatus, TaskPriority } from '@/types/task'

const STATUS_CONFIG: Record<TaskStatus, { label: string; color: string; bg: string }> = {
  todo:        { label: 'To Do',       color: 'text-[var(--muted-foreground)]', bg: 'bg-[var(--muted)]' },
  in_progress: { label: 'In Progress', color: 'text-blue-500',                  bg: 'bg-blue-500/10' },
  completed:   { label: 'Done',        color: 'text-[var(--success)]',          bg: 'bg-[var(--success)]/10' },
  cancelled:   { label: 'Cancelled',   color: 'text-[var(--muted-foreground)]', bg: 'bg-[var(--muted)]' },
}

const PRIORITY_CONFIG: Record<TaskPriority, { label: string; variant: 'destructive' | 'warning' | 'secondary' | 'ghost' }> = {
  urgent: { label: 'Urgent', variant: 'destructive' },
  high:   { label: 'High',   variant: 'destructive' },
  medium: { label: 'Medium', variant: 'warning' },
  low:    { label: 'Low',    variant: 'secondary' },
}

const FILTER_TABS = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Done' },
]

const KANBAN_COLS: { status: TaskStatus; label: string; color: string }[] = [
  { status: 'todo',        label: '📋 To Do',       color: 'border-t-[var(--muted-foreground)]' },
  { status: 'in_progress', label: '⚡ In Progress', color: 'border-t-blue-500' },
  { status: 'completed',   label: '✅ Done',         color: 'border-t-[var(--success)]' },
]

function TaskRow({ task }: { task: Task }) {
  const { toggleTaskComplete, deleteTask, updateTask } = useAppStore()
  const { toast } = useToast()

  const handleToggle = () => {
    toggleTaskComplete(task.id)
    toast({ title: task.status !== 'completed' ? `Task completed! +${task.xpReward} XP 🎉` : 'Task reopened', variant: 'success' })
  }

  return (
    <motion.div variants={FADE_IN_UP} className="flex items-start gap-3 p-3 rounded-[var(--radius-lg)] hover:bg-[var(--muted)]/50 border border-[var(--border)] bg-[var(--card)] group transition-all">
      <button onClick={handleToggle} className="mt-0.5 shrink-0 transition-transform hover:scale-110" aria-label="Toggle complete">
        {task.status === 'completed'
          ? <CheckCircle2 className="size-5 text-[var(--success)]" />
          : <Circle className="size-5 text-[var(--muted-foreground)] group-hover:text-[var(--primary)]" />
        }
      </button>
      <div className="flex-1 min-w-0">
        <Link href={`/tasks/${task.id}`}>
          <p className={cn('text-sm font-medium transition-colors hover:text-[var(--primary)]', task.status === 'completed' && 'line-through text-[var(--muted-foreground)]')}>
            {task.title}
          </p>
        </Link>
        {task.description && <p className="text-xs text-[var(--muted-foreground)] mt-0.5 truncate">{task.description}</p>}
        <div className="flex items-center gap-2 mt-1.5">
          <Badge variant={PRIORITY_CONFIG[task.priority].variant} size="sm">{PRIORITY_CONFIG[task.priority].label}</Badge>
          {task.dueDate && (
            <span className={cn('text-xs', new Date(task.dueDate) < new Date() && task.status !== 'completed' ? 'text-[var(--destructive)]' : 'text-[var(--muted-foreground)]')}>
              {new Date(task.dueDate).toLocaleDateString()}
            </span>
          )}
          {task.tags.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="secondary" size="sm">{tag}</Badge>
          ))}
        </div>
      </div>
      <Dropdown
        trigger={<button aria-label="Task options" className="p-1 rounded hover:bg-[var(--muted)] text-[var(--muted-foreground)] opacity-0 group-hover:opacity-100 transition-opacity"><MoreHorizontal className="size-4" /></button>}
        items={[
          { value: 'view', label: 'View details' },
          { value: 'inprogress', label: 'Mark in progress' },
          { separator: true },
          { value: 'delete', label: 'Delete', destructive: true },
        ]}
        onSelect={(v) => {
          if (v === 'view') window.location.href = `/tasks/${task.id}`
          if (v === 'inprogress') updateTask(task.id, { status: 'in_progress' })
          if (v === 'delete') deleteTask(task.id)
        }}
      />
    </motion.div>
  )
}

function KanbanCard({ task }: { task: Task }) {
  const { toggleTaskComplete } = useAppStore()
  return (
    <motion.div whileHover={{ y: -2 }} className="p-3 bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-lg)] shadow-sm cursor-grab active:cursor-grabbing">
      <div className="flex items-start justify-between gap-2">
        <p className={cn('text-sm font-medium flex-1', task.status === 'completed' && 'line-through text-[var(--muted-foreground)]')}>{task.title}</p>
        <button onClick={() => toggleTaskComplete(task.id)}>
          {task.status === 'completed' ? <CheckCircle2 className="size-4 text-[var(--success)] shrink-0" /> : <Circle className="size-4 text-[var(--muted-foreground)] shrink-0" />}
        </button>
      </div>
      <div className="flex items-center gap-1.5 mt-2">
        <Badge variant={PRIORITY_CONFIG[task.priority].variant} size="sm">{task.priority}</Badge>
        {task.xpReward > 0 && <Badge variant="secondary" size="sm">+{task.xpReward} XP</Badge>}
      </div>
      {task.dueDate && (
        <p className={cn('text-xs mt-1.5', new Date(task.dueDate) < new Date() && task.status !== 'completed' ? 'text-[var(--destructive)]' : 'text-[var(--muted-foreground)]')}>
          Due {new Date(task.dueDate).toLocaleDateString()}
        </p>
      )}
    </motion.div>
  )
}

export default function TasksPage() {
  const { tasks } = useAppStore()
  const [search, setSearch] = React.useState('')
  const [activeTab, setActiveTab] = React.useState('all')
  const [view, setView] = React.useState<'list' | 'kanban'>('list')

  const filtered = tasks.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) || t.description?.toLowerCase().includes(search.toLowerCase()) || t.tags.some((tag) => tag.includes(search.toLowerCase()))
    const matchesTab = activeTab === 'all' || t.status === activeTab
    return matchesSearch && matchesTab
  })

  const todoCount = tasks.filter((t) => t.status === 'todo').length
  const doneCount = tasks.filter((t) => t.status === 'completed').length

  return (
    <motion.div variants={STAGGER_CHILDREN} initial="initial" animate="animate" className="flex flex-col gap-6 max-w-5xl">
      {/* Header */}
      <motion.div variants={FADE_IN_UP} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">Tasks</h1>
          <p className="text-[var(--muted-foreground)] mt-1">{todoCount} remaining · {doneCount} completed</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setView('list')} className={cn('p-2 rounded-[var(--radius-md)] transition-colors', view === 'list' ? 'bg-[var(--primary)] text-white' : 'hover:bg-[var(--muted)]')} title="List view"><List className="size-4" /></button>
          <button onClick={() => setView('kanban')} className={cn('p-2 rounded-[var(--radius-md)] transition-colors', view === 'kanban' ? 'bg-[var(--primary)] text-white' : 'hover:bg-[var(--muted)]')} title="Kanban view"><Kanban className="size-4" /></button>
          <Link href="/tasks/new">
            <Button leadingIcon={<Plus className="size-4" />}>New Task</Button>
          </Link>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div variants={FADE_IN_UP} className="flex flex-col sm:flex-row gap-3">
        <Input placeholder="Search tasks…" value={search} onChange={(e) => setSearch(e.target.value)} leadingIcon={<Search className="size-4" />} className="sm:max-w-xs" />
        <Tabs items={FILTER_TABS} value={activeTab} onChange={setActiveTab} variant="pills" size="sm" />
      </motion.div>

      {/* List View */}
      {view === 'list' && (
        filtered.length === 0
          ? <EmptyState icon={<CheckCircle2 className="size-8" />} title="No tasks found" description={search ? `No tasks matching "${search}"` : "You're all caught up! Create a new task to get started."} action={!search && <Link href="/tasks/new"><Button leadingIcon={<Plus className="size-4" />}>Create task</Button></Link>} />
          : <motion.div variants={STAGGER_CHILDREN} className="flex flex-col gap-2">
              {filtered.map((task) => <TaskRow key={task.id} task={task} />)}
            </motion.div>
      )}

      {/* Kanban View */}
      {view === 'kanban' && (
        <motion.div variants={FADE_IN_UP} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {KANBAN_COLS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.status && (search ? t.title.toLowerCase().includes(search.toLowerCase()) : true))
            return (
              <div key={col.status} className={cn('flex flex-col gap-3 p-4 rounded-[var(--radius-xl)] bg-[var(--muted)]/30 border-t-4', col.color)}>
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm">{col.label}</p>
                  <Badge variant="secondary" size="sm">{colTasks.length}</Badge>
                </div>
                <div className="flex flex-col gap-2 min-h-[200px]">
                  {colTasks.map((task) => <KanbanCard key={task.id} task={task} />)}
                  {colTasks.length === 0 && <p className="text-xs text-[var(--muted-foreground)] text-center pt-8">No tasks here</p>}
                </div>
              </div>
            )
          })}
        </motion.div>
      )}
    </motion.div>
  )
}
