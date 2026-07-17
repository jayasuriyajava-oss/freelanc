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
import { useToast } from '@/components/ui/toast'
import { Dropdown } from '@/components/ui/dropdown'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'
import type { TaskPriority, TaskStatus } from '@/types/task'

// ─── Schema ───────────────────────────────────────────────────────────────────

const editTaskSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100),
  description: z.string().max(500).optional(),
  status: z.enum(['todo', 'in_progress', 'completed', 'cancelled']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  dueDate: z.string().optional(),
  estimatedMinutes: z.number().min(0).optional(),
  actualMinutes: z.number().min(0).optional(),
  goalId: z.string().optional(),
  xpReward: z.number().min(10).max(500),
})

type EditTaskFormValues = z.infer<typeof editTaskSchema>

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_TASK_EDIT = {
  title: 'Morning workout',
  description: '30 mins of cardio and light weights. Focus on form and maintaining a steady heart rate. Don\'t forget to stretch afterwards.',
  status: 'completed' as TaskStatus,
  priority: 'high' as TaskPriority,
  dueDate: '2024-07-09T08:00', // datetime-local format
  estimatedMinutes: 45,
  actualMinutes: 35,
  goalId: 'g2',
  xpReward: 50,
}

const MOCK_GOALS = [
  { id: 'g1', title: 'Read 12 books this year' },
  { id: 'g2', title: 'Run a half marathon' },
  { id: 'g3', title: 'Launch side project' },
]

// ─── Options ──────────────────────────────────────────────────────────────────

const PRIORITIES: { value: TaskPriority; label: string; color: string }[] = [
  { value: 'low', label: 'Low', color: 'text-[var(--muted-foreground)]' },
  { value: 'medium', label: 'Medium', color: 'text-amber-500' },
  { value: 'high', label: 'High', color: 'text-[var(--destructive)]' },
  { value: 'urgent', label: 'Urgent', color: 'text-red-600 font-bold' },
]

const STATUSES: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function EditTaskPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  
  // Tags are separate state
  const [tags, setTags] = React.useState<string[]>(['fitness', 'health'])
  const [tagInput, setTagInput] = React.useState('')

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<EditTaskFormValues>({
    resolver: zodResolver(editTaskSchema),
    defaultValues: MOCK_TASK_EDIT,
  })

  const selectedStatus = useWatch({ name: 'status', control })
  const selectedPriority = useWatch({ name: 'priority', control })
  const selectedGoalId = useWatch({ name: 'goalId', control })

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase()
    if (tag && !tags.includes(tag) && tags.length < 8) {
      setTags((prev) => [...prev, tag])
      setTagInput('')
    }
  }

  const removeTag = (tag: string) => setTags((prev) => prev.filter((t) => t !== tag))

  const onSubmit = async (data: EditTaskFormValues) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 800))
      toast({ title: 'Task updated! ✅', variant: 'success' })
      router.push(`/tasks/${params.id}`)
    } catch {
      toast({ title: 'Failed to update task', variant: 'error' })
    }
  }

  return (
    <motion.div
      variants={STAGGER_CHILDREN}
      initial="initial"
      animate="animate"
      className="flex flex-col gap-6 max-w-2xl"
    >
      <motion.div variants={FADE_IN_UP}>
        <Link href={`/tasks/${params.id}`}>
          <Button variant="ghost" size="sm" leadingIcon={<ArrowLeft className="size-4" />}>
            Back to Task
          </Button>
        </Link>
      </motion.div>

      <motion.div variants={FADE_IN_UP}>
        <h1 className="text-2xl font-bold text-[var(--foreground)]">Edit task</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-1">
          Update your task details and log time.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {/* Basic Info */}
        <motion.div variants={FADE_IN_UP}>
          <Card>
            <CardHeader><CardTitle className="text-base">Basic Information</CardTitle></CardHeader>
            <CardBody className="pt-0 flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="title">Task Title <span className="text-[var(--destructive)]">*</span></Label>
                <Input
                  id="title"
                  error={errors.title?.message}
                  disabled={isSubmitting}
                  {...register('title')}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  rows={2}
                  disabled={isSubmitting}
                  {...register('description')}
                />
              </div>
            </CardBody>
          </Card>
        </motion.div>

        {/* Status */}
        <motion.div variants={FADE_IN_UP}>
          <Card>
            <CardHeader><CardTitle className="text-base">Status</CardTitle></CardHeader>
            <CardBody className="pt-0">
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
            </CardBody>
          </Card>
        </motion.div>

        {/* Details */}
        <motion.div variants={FADE_IN_UP}>
          <Card>
            <CardHeader><CardTitle className="text-base">Details</CardTitle></CardHeader>
            <CardBody className="pt-0 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5 col-span-1 sm:col-span-2">
                <Label>Priority</Label>
                <div className="flex gap-2">
                  {PRIORITIES.map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => setValue('priority', p.value)}
                      className={cn(
                        'flex-1 py-2 px-3 text-sm rounded-[var(--radius-md)] border transition-all',
                        'focus-visible:outline-2 focus-visible:outline-[var(--ring)]',
                        selectedPriority === p.value
                          ? 'border-[var(--primary)] bg-[var(--primary)]/5 font-medium'
                          : 'border-[var(--border)] text-[var(--muted-foreground)]',
                      )}
                    >
                      <span className={p.color}>{p.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="dueDate">Due Date</Label>
                <Input id="dueDate" type="datetime-local" disabled={isSubmitting} {...register('dueDate')} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="xpReward">XP Reward</Label>
                <Input id="xpReward" type="number" min={10} max={500} step={10} disabled={isSubmitting} error={errors.xpReward?.message} {...register('xpReward', { valueAsNumber: true })} />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="estimatedMinutes">Est. Time (mins)</Label>
                <Input id="estimatedMinutes" type="number" min={0} disabled={isSubmitting} {...register('estimatedMinutes', { valueAsNumber: true })} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="actualMinutes">Actual Time (mins)</Label>
                <Input id="actualMinutes" type="number" min={0} disabled={isSubmitting} {...register('actualMinutes', { valueAsNumber: true })} />
              </div>

              <div className="flex flex-col gap-1.5 col-span-1 sm:col-span-2">
                <Label>Related Goal</Label>
                <Dropdown
                  trigger={
                    <button
                      type="button"
                      className="w-full flex items-center justify-between px-3 py-2 text-sm border border-[var(--input)] rounded-[var(--radius-md)] text-left hover:bg-[var(--accent)] text-[var(--foreground)]"
                    >
                      {selectedGoalId ? MOCK_GOALS.find(g => g.id === selectedGoalId)?.title : 'Select a goal (optional)'}
                    </button>
                  }
                  items={[
                    { label: 'None', value: '' },
                    { separator: true },
                    ...MOCK_GOALS.map((g) => ({ label: g.title, value: g.id })),
                  ]}
                  onSelect={(v) => setValue('goalId', v)}
                />
              </div>
            </CardBody>
          </Card>
        </motion.div>

        {/* Tags */}
        <motion.div variants={FADE_IN_UP}>
          <Card>
            <CardHeader><CardTitle className="text-base">Tags</CardTitle></CardHeader>
            <CardBody className="pt-0 flex flex-col gap-3">
              <div className="flex gap-2">
                <Input
                  placeholder="Add a tag…"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') { e.preventDefault(); addTag() }
                  }}
                  disabled={tags.length >= 8}
                />
                <Button type="button" variant="outline" size="md" onClick={addTag} disabled={!tagInput.trim() || tags.length >= 8}>
                  Add
                </Button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="gap-1.5">
                      {tag}
                      <button type="button" onClick={() => removeTag(tag)} className="hover:text-[var(--destructive)]">
                        <X className="size-3" aria-hidden="true" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </motion.div>

        {/* Actions */}
        <motion.div variants={FADE_IN_UP} className="flex items-center justify-end gap-3">
          <Link href={`/tasks/${params.id}`}>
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
