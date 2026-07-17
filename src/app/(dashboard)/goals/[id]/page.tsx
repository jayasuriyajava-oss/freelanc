'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft, Target, Calendar, Trophy, CheckCircle2,
  Circle, Pencil, Trash2, Plus, Tag,
} from 'lucide-react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Dialog } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'
import type { Goal, GoalStatus, GoalCategory } from '@/types/goal'

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_GOAL: Goal = {
  id: 'g1',
  title: 'Read 12 books this year',
  description:
    'One book per month to expand my knowledge and vocabulary. Focus on non-fiction, personal development, and classic literature.',
  category: 'learning',
  priority: 'high',
  status: 'in_progress',
  progress: 58,
  xpReward: 500,
  startDate: '2024-01-01',
  dueDate: '2024-12-31',
  milestones: [
    { id: 'm1', title: 'Read first 3 books (Q1)', completed: true, dueDate: '2024-03-31' },
    { id: 'm2', title: 'Read 6 books (mid-year)', completed: true, dueDate: '2024-06-30' },
    { id: 'm3', title: 'Read 9 books (Q3)', completed: false, dueDate: '2024-09-30' },
    { id: 'm4', title: 'Complete all 12 books', completed: false, dueDate: '2024-12-31' },
  ],
  taskIds: [],
  tags: ['reading', 'learning', 'self-improvement'],
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-07-01T00:00:00Z',
}

const CATEGORY_EMOJI: Record<GoalCategory, string> = {
  health: '❤️', fitness: '💪', learning: '📚', career: '💼',
  finance: '💰', relationships: '🤝', creativity: '🎨', mindfulness: '🧘', other: '⭐',
}

const STATUS_CONFIG: Record<GoalStatus, { label: string; variant: 'default' | 'success' | 'warning' | 'ghost' | 'outline' | 'destructive' | 'secondary' | 'primary' | 'link' }> = {
  not_started: { label: 'Not Started', variant: 'ghost' },
  in_progress: { label: 'In Progress', variant: 'default' },
  completed: { label: 'Completed', variant: 'success' },
  paused: { label: 'Paused', variant: 'warning' },
  cancelled: { label: 'Cancelled', variant: 'destructive' },
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function GoalDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [milestones, setMilestones] = React.useState(MOCK_GOAL.milestones)

  // In production, fetch goal by params.id
  const goal = { ...MOCK_GOAL, milestones }

  const [now] = React.useState(() => Date.now())
  
  const status = STATUS_CONFIG[goal.status]
  const daysLeft = goal.dueDate
    ? Math.ceil((new Date(goal.dueDate).getTime() - now) / (1000 * 60 * 60 * 24))
    : null

  const toggleMilestone = (id: string) => {
    setMilestones((prev) =>
      prev.map((m) => (m.id === id ? { ...m, completed: !m.completed } : m)),
    )
  }

  const handleDelete = () => {
    toast({ title: 'Goal deleted', variant: 'success' })
    router.push('/goals')
  }

  const completedMilestones = milestones.filter((m) => m.completed).length
  const milestoneProgress = milestones.length > 0 ? Math.round((completedMilestones / milestones.length) * 100) : 0

  return (
    <motion.div
      variants={STAGGER_CHILDREN}
      initial="initial"
      animate="animate"
      className="flex flex-col gap-6 max-w-3xl"
    >
      {/* Back + Actions */}
      <motion.div variants={FADE_IN_UP} className="flex items-center justify-between gap-4">
        <Link href="/goals">
          <Button variant="ghost" size="sm" leadingIcon={<ArrowLeft className="size-4" />}>
            Back to Goals
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          <Link href={`/goals/${params.id}/edit`}>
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
          <span className="text-4xl shrink-0" aria-hidden="true">{CATEGORY_EMOJI[goal.category]}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <Badge variant={status.variant}>{status.label}</Badge>
              <Badge variant={goal.priority === 'high' ? 'destructive' : goal.priority === 'medium' ? 'warning' : 'ghost'}>
                {goal.priority} priority
              </Badge>
              <Badge variant="secondary" className="gap-1">
                <Trophy className="size-3" aria-hidden="true" />
                +{goal.xpReward} XP
              </Badge>
            </div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">{goal.title}</h1>
            {goal.description && (
              <p className="text-[var(--muted-foreground)] mt-2 leading-relaxed">{goal.description}</p>
            )}
          </div>
        </div>
      </motion.div>

      {/* Progress */}
      <motion.div variants={FADE_IN_UP}>
        <Card>
          <CardBody>
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[var(--foreground)]">Overall Progress</span>
                <span className="text-2xl font-bold tabular-nums text-[var(--foreground)]">{goal.progress}%</span>
              </div>
              <Progress value={goal.progress} size="lg" variant={goal.status === 'completed' ? 'success' : 'default'} />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-[var(--border)]">
                {[
                  { label: 'Start Date', value: new Date(goal.startDate).toLocaleDateString(), icon: Calendar },
                  { label: 'Due Date', value: goal.dueDate ? new Date(goal.dueDate).toLocaleDateString() : '—', icon: Calendar },
                  { label: 'Days Left', value: daysLeft !== null ? (daysLeft > 0 ? `${daysLeft}d` : 'Overdue') : '—', icon: Calendar },
                  { label: 'Category', value: goal.category.charAt(0).toUpperCase() + goal.category.slice(1), icon: Target },
                ].map((item) => (
                  <div key={item.label} className="flex flex-col gap-0.5">
                    <p className="text-xs text-[var(--muted-foreground)]">{item.label}</p>
                    <p className="text-sm font-medium text-[var(--foreground)]">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </CardBody>
        </Card>
      </motion.div>

      {/* Milestones */}
      {milestones.length > 0 && (
        <motion.div variants={FADE_IN_UP}>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Milestones</CardTitle>
                <Badge variant="secondary" size="sm">
                  {completedMilestones}/{milestones.length} done
                </Badge>
              </div>
              <Progress value={milestoneProgress} size="xs" />
            </CardHeader>
            <CardBody className="pt-0">
              <ul className="flex flex-col gap-2" aria-label="Goal milestones">
                {milestones.map((ms) => (
                  <li key={ms.id} className="flex items-center gap-3">
                    <button
                      onClick={() => toggleMilestone(ms.id)}
                      aria-label={ms.completed ? `Mark "${ms.title}" as incomplete` : `Mark "${ms.title}" as complete`}
                      className="shrink-0 text-[var(--muted-foreground)] hover:text-[var(--primary)] transition-colors"
                    >
                      {ms.completed ? (
                        <CheckCircle2 className="size-5 text-[var(--success)]" aria-hidden="true" />
                      ) : (
                        <Circle className="size-5" aria-hidden="true" />
                      )}
                    </button>
                    <span className={cn('flex-1 text-sm', ms.completed && 'line-through text-[var(--muted-foreground)]')}>
                      {ms.title}
                    </span>
                    {ms.dueDate && (
                      <span className="text-xs text-[var(--muted-foreground)] shrink-0">
                        {new Date(ms.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>
        </motion.div>
      )}

      {/* Tags */}
      {goal.tags.length > 0 && (
        <motion.div variants={FADE_IN_UP} className="flex items-center gap-2 flex-wrap">
          <Tag className="size-4 text-[var(--muted-foreground)] shrink-0" aria-hidden="true" />
          {goal.tags.map((tag) => (
            <Badge key={tag} variant="outline" size="sm">{tag}</Badge>
          ))}
        </motion.div>
      )}

      {/* Delete Dialog */}
      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete goal?"
        description="This action cannot be undone. All milestones and progress for this goal will be permanently deleted."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </motion.div>
  )
}
