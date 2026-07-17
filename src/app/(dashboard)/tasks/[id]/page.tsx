'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft, CheckSquare, Calendar, Trophy,
  Pencil, Trash2, Tag, Target, Clock
} from 'lucide-react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardBody } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'
import type { Task, TaskStatus, TaskPriority } from '@/types/task'

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_TASK: Task = {
  id: 't1',
  title: 'Morning workout',
  description: '30 mins of cardio and light weights. Focus on form and maintaining a steady heart rate. Don\'t forget to stretch afterwards.',
  status: 'completed',
  priority: 'high',
  dueDate: '2024-07-09T08:00:00Z',
  completedAt: '2024-07-09T08:35:00Z',
  tags: ['fitness', 'health'],
  xpReward: 50,
  goalId: 'g2',
  estimatedMinutes: 45,
  actualMinutes: 35,
  createdAt: '2024-07-08T10:00:00Z',
  updatedAt: '2024-07-09T08:35:00Z',
}

const STATUS_CONFIG: Record<TaskStatus, { label: string; variant: 'default' | 'success' | 'warning' | 'ghost' | 'outline' | 'destructive' | 'secondary' | 'primary' | 'link' }> = {
  todo: { label: 'To Do', variant: 'ghost' },
  in_progress: { label: 'In Progress', variant: 'default' },
  completed: { label: 'Completed', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'destructive' },
}

const PRIORITY_COLOR: Record<TaskPriority, string> = {
  low: 'text-[var(--muted-foreground)]',
  medium: 'text-amber-500',
  high: 'text-[var(--destructive)]',
  urgent: 'text-red-600 font-bold',
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function TaskDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [deleteOpen, setDeleteOpen] = React.useState(false)

  // In production, fetch task by params.id
  const task = MOCK_TASK
  const status = STATUS_CONFIG[task.status]

  const handleDelete = () => {
    toast({ title: 'Task deleted', variant: 'success' })
    router.push('/tasks')
  }

  return (
    <motion.div
      variants={STAGGER_CHILDREN}
      initial="initial"
      animate="animate"
      className="flex flex-col gap-6 max-w-3xl"
    >
      {/* Back + Actions */}
      <motion.div variants={FADE_IN_UP} className="flex items-center justify-between gap-4">
        <Link href="/tasks">
          <Button variant="ghost" size="sm" leadingIcon={<ArrowLeft className="size-4" />}>
            Back to Tasks
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          <Link href={`/tasks/${params.id}/edit`}>
            <Button variant="outline" size="sm" leadingIcon={<Pencil className="size-3.5" />}>
              Edit
            </Button>
          </Link>
          <Button
            variant="destructive"
            size="sm"
            leadingIcon={<Trash2 className="size-3.5" />}
            onClick={() => setDeleteOpen(true)}
          >
            Delete
          </Button>
        </div>
      </motion.div>

      {/* Header */}
      <motion.div variants={FADE_IN_UP} className="flex flex-col gap-3">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-[var(--radius-xl)] bg-[var(--muted)] text-[var(--muted-foreground)] shrink-0">
            <CheckSquare className="size-8" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <Badge variant={status.variant}>{status.label}</Badge>
              <Badge variant={task.priority === 'urgent' ? 'destructive' : 'outline'} className={cn(PRIORITY_COLOR[task.priority])}>
                {task.priority} priority
              </Badge>
              <Badge variant="secondary" className="gap-1">
                <Trophy className="size-3" aria-hidden="true" />
                +{task.xpReward} XP
              </Badge>
            </div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">{task.title}</h1>
            {task.description && (
              <p className="text-[var(--muted-foreground)] mt-2 leading-relaxed">{task.description}</p>
            )}
          </div>
        </div>
      </motion.div>

      {/* Details Card */}
      <motion.div variants={FADE_IN_UP}>
        <Card>
          <CardBody className="p-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                  <Calendar className="size-4" />
                  <span className="text-xs">Due Date</span>
                </div>
                <p className="text-sm font-medium text-[var(--foreground)]">
                  {task.dueDate ? new Date(task.dueDate).toLocaleString() : '—'}
                </p>
              </div>
              
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                  <Clock className="size-4" />
                  <span className="text-xs">Estimated Time</span>
                </div>
                <p className="text-sm font-medium text-[var(--foreground)]">
                  {task.estimatedMinutes ? `${task.estimatedMinutes} mins` : '—'}
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                  <Clock className="size-4" />
                  <span className="text-xs">Actual Time</span>
                </div>
                <p className="text-sm font-medium text-[var(--foreground)]">
                  {task.actualMinutes ? `${task.actualMinutes} mins` : '—'}
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                  <Target className="size-4" />
                  <span className="text-xs">Related Goal</span>
                </div>
                {task.goalId ? (
                   <Link href={`/goals/${task.goalId}`}>
                      <p className="text-sm font-medium text-[var(--primary)] hover:underline">View Goal</p>
                   </Link>
                ) : (
                  <p className="text-sm font-medium text-[var(--foreground)]">—</p>
                )}
              </div>
            </div>
          </CardBody>
        </Card>
      </motion.div>

      {/* Tags */}
      {task.tags.length > 0 && (
        <motion.div variants={FADE_IN_UP} className="flex items-center gap-2 flex-wrap">
          <Tag className="size-4 text-[var(--muted-foreground)] shrink-0" aria-hidden="true" />
          {task.tags.map((tag) => (
            <Badge key={tag} variant="outline" size="sm">{tag}</Badge>
          ))}
        </motion.div>
      )}

      {/* Delete Dialog */}
      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete task?"
        description="This action cannot be undone. Are you sure you want to delete this task?"
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </motion.div>
  )
}
