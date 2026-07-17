'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Save, X } from 'lucide-react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'
import type { GoalCategory, GoalPriority, GoalStatus } from '@/types/goal'

// ─── Schema ───────────────────────────────────────────────────────────────────

const editGoalSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100),
  description: z.string().max(500).optional(),
  category: z.enum(['health', 'fitness', 'learning', 'career', 'finance', 'relationships', 'creativity', 'mindfulness', 'other']),
  priority: z.enum(['low', 'medium', 'high']),
  status: z.enum(['not_started', 'in_progress', 'completed', 'paused', 'cancelled']),
  dueDate: z.string().optional(),
  xpReward: z.number().min(50).max(5000),
  progress: z.number().min(0).max(100),
})

type EditGoalFormValues = z.infer<typeof editGoalSchema>

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_GOAL_EDIT = {
  title: 'Read 12 books this year',
  description: 'One book per month to expand my knowledge and vocabulary.',
  category: 'learning' as GoalCategory,
  priority: 'high' as GoalPriority,
  status: 'in_progress' as GoalStatus,
  dueDate: '2024-12-31',
  xpReward: 500,
  progress: 58,
}

// ─── Options ──────────────────────────────────────────────────────────────────

const CATEGORIES: { value: GoalCategory; label: string; emoji: string }[] = [
  { value: 'health', label: 'Health', emoji: '❤️' },
  { value: 'fitness', label: 'Fitness', emoji: '💪' },
  { value: 'learning', label: 'Learning', emoji: '📚' },
  { value: 'career', label: 'Career', emoji: '💼' },
  { value: 'finance', label: 'Finance', emoji: '💰' },
  { value: 'relationships', label: 'Relationships', emoji: '🤝' },
  { value: 'creativity', label: 'Creativity', emoji: '🎨' },
  { value: 'mindfulness', label: 'Mindfulness', emoji: '🧘' },
  { value: 'other', label: 'Other', emoji: '⭐' },
]

const PRIORITIES: { value: GoalPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

const STATUSES: { value: GoalStatus; label: string }[] = [
  { value: 'not_started', label: 'Not Started' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'paused', label: 'Paused' },
  { value: 'cancelled', label: 'Cancelled' },
]

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function EditGoalPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<EditGoalFormValues>({
    resolver: zodResolver(editGoalSchema),
    defaultValues: MOCK_GOAL_EDIT,
  })

  const selectedCategory = useWatch({ name: 'category', control })
  const selectedPriority = useWatch({ name: 'priority', control })
  const selectedStatus = useWatch({ name: 'status', control })
  const currentProgress = useWatch({ name: 'progress', control })

  const onSubmit = async (_data: EditGoalFormValues) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 800))
      toast({ title: 'Goal updated!', variant: 'success' })
      router.push(`/goals/${params.id}`)
    } catch {
      toast({ title: 'Failed to update goal', variant: 'error' })
    }
  }

  return (
    <motion.div
      variants={STAGGER_CHILDREN}
      initial="initial"
      animate="animate"
      className="flex flex-col gap-6 max-w-2xl"
    >
      {/* Back */}
      <motion.div variants={FADE_IN_UP}>
        <Link href={`/goals/${params.id}`}>
          <Button variant="ghost" size="sm" leadingIcon={<ArrowLeft className="size-4" />}>
            Back to Goal
          </Button>
        </Link>
      </motion.div>

      <motion.div variants={FADE_IN_UP}>
        <h1 className="text-2xl font-bold text-[var(--foreground)]">Edit goal</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-1">Update your goal details and track your progress.</p>
      </motion.div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {/* Basic Info */}
        <motion.div variants={FADE_IN_UP}>
          <Card>
            <CardHeader><CardTitle className="text-base">Basic Information</CardTitle></CardHeader>
            <CardBody className="pt-0 flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-title">Title <span className="text-[var(--destructive)]">*</span></Label>
                <Input id="edit-title" error={errors.title?.message} disabled={isSubmitting} {...register('title')} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-desc">Description</Label>
                <Textarea id="edit-desc" rows={3} disabled={isSubmitting} {...register('description')} />
              </div>
            </CardBody>
          </Card>
        </motion.div>

        {/* Status + Progress */}
        <motion.div variants={FADE_IN_UP}>
          <Card>
            <CardHeader><CardTitle className="text-base">Status &amp; Progress</CardTitle></CardHeader>
            <CardBody className="pt-0 flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <Label>Status</Label>
                <div className="flex flex-wrap gap-2">
                  {STATUSES.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setValue('status', s.value)}
                      className={cn(
                        'px-3 py-1.5 text-sm rounded-[var(--radius-full)] border transition-all',
                        selectedStatus === s.value
                          ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)] font-medium'
                          : 'border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/50',
                      )}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="edit-progress">Progress</Label>
                  <Badge variant="secondary">{currentProgress}%</Badge>
                </div>
                <input
                  id="edit-progress"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  className="w-full accent-[var(--primary)]"
                  {...register('progress', { valueAsNumber: true })}
                />
                <Progress value={Number(currentProgress)} size="md" />
              </div>
            </CardBody>
          </Card>
        </motion.div>

        {/* Category */}
        <motion.div variants={FADE_IN_UP}>
          <Card>
            <CardHeader><CardTitle className="text-base">Category</CardTitle></CardHeader>
            <CardBody className="pt-0">
              <div role="radiogroup" aria-label="Goal category" className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    role="radio"
                    aria-checked={selectedCategory === cat.value}
                    onClick={() => setValue('category', cat.value)}
                    className={cn(
                      'flex flex-col items-center gap-1.5 p-3 rounded-[var(--radius-lg)] border text-sm transition-all',
                      selectedCategory === cat.value
                        ? 'border-[var(--primary)] bg-[var(--primary)]/5 font-medium'
                        : 'border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/50',
                    )}
                  >
                    <span className="text-xl" aria-hidden="true">{cat.emoji}</span>
                    <span className="text-xs">{cat.label}</span>
                  </button>
                ))}
              </div>
            </CardBody>
          </Card>
        </motion.div>

        {/* Priority, Due Date, XP */}
        <motion.div variants={FADE_IN_UP}>
          <Card>
            <CardHeader><CardTitle className="text-base">Details</CardTitle></CardHeader>
            <CardBody className="pt-0 grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="flex flex-col gap-2">
                <Label>Priority</Label>
                <div className="flex gap-2">
                  {PRIORITIES.map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => setValue('priority', p.value)}
                      className={cn(
                        'flex-1 py-2 px-3 text-sm rounded-[var(--radius-md)] border transition-all',
                        selectedPriority === p.value
                          ? 'border-[var(--primary)] bg-[var(--primary)]/5 font-medium'
                          : 'border-[var(--border)] text-[var(--muted-foreground)]',
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-due">Due Date</Label>
                <Input id="edit-due" type="date" disabled={isSubmitting} {...register('dueDate')} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-xp">XP Reward</Label>
                <Input id="edit-xp" type="number" min={50} max={5000} step={50} disabled={isSubmitting} error={errors.xpReward?.message} {...register('xpReward', { valueAsNumber: true })} />
              </div>
            </CardBody>
          </Card>
        </motion.div>

        {/* Actions */}
        <motion.div variants={FADE_IN_UP} className="flex items-center justify-end gap-3">
          <Link href={`/goals/${params.id}`}>
            <Button type="button" variant="outline" disabled={isSubmitting} leadingIcon={<X className="size-4" />}>
              Cancel
            </Button>
          </Link>
          <Button type="submit" isLoading={isSubmitting} disabled={!isDirty} leadingIcon={<Save className="size-4" />}>
            Save Changes
          </Button>
        </motion.div>
      </form>
    </motion.div>
  )
}
