'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Target, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'
import { useAppStore } from '@/providers/app-store-provider'
import type { Goal, GoalCategory, GoalPriority } from '@/types/goal'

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

const PRIORITIES: { value: GoalPriority; label: string; color: string }[] = [
  { value: 'low', label: 'Low', color: 'text-[var(--muted-foreground)]' },
  { value: 'medium', label: 'Medium', color: 'text-amber-500' },
  { value: 'high', label: 'High', color: 'text-[var(--destructive)]' },
]

type Step = 1 | 2 | 3 | 4

export default function NewGoalPage() {
  const router = useRouter()
  const { addGoal } = useAppStore()

  const [step, setStep] = React.useState<Step>(1)
  const [form, setForm] = React.useState({
    title: '',
    description: '',
    category: 'other' as GoalCategory,
    priority: 'medium' as GoalPriority,
    dueDate: '',
    xpReward: 500,
    milestoneInput: '',
    milestones: [] as { id: string; title: string; completed: boolean }[],
    tags: '',
  })

  const set = (key: string, val: unknown) => setForm((f) => ({ ...f, [key]: val }))

  const addMilestone = () => {
    if (!form.milestoneInput.trim()) return
    set('milestones', [...form.milestones, { id: Date.now().toString(), title: form.milestoneInput.trim(), completed: false }])
    set('milestoneInput', '')
  }

  const removeMilestone = (id: string) => set('milestones', form.milestones.filter((m) => m.id !== id))

  const handleCreate = () => {
    const goal: Goal = {
      id: Date.now().toString(),
      title: form.title,
      description: form.description || undefined,
      category: form.category,
      priority: form.priority,
      status: 'not_started',
      progress: 0,
      xpReward: form.xpReward,
      startDate: new Date().toISOString().split('T')[0],
      dueDate: form.dueDate || undefined,
      milestones: form.milestones,
      taskIds: [],
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    addGoal(goal)
    router.push(`/goals/${goal.id}`)
  }

  const canProceed = step === 1 ? form.title.trim().length > 0 : true

  const steps = [
    { label: 'Basics', num: 1 },
    { label: 'Category', num: 2 },
    { label: 'Milestones', num: 3 },
    { label: 'Details', num: 4 },
  ]

  return (
    <motion.div variants={STAGGER_CHILDREN} initial="initial" animate="animate" className="max-w-2xl mx-auto flex flex-col gap-6">
      <motion.div variants={FADE_IN_UP}>
        <h1 className="text-3xl font-bold text-[var(--foreground)] flex items-center gap-3">
          <Target className="size-8 text-[var(--primary)]" />
          Create New Goal
        </h1>
        <p className="text-[var(--muted-foreground)] mt-1">Break down your ambitions into achievable milestones.</p>
      </motion.div>

      {/* Step indicator */}
      <motion.div variants={FADE_IN_UP} className="flex items-center gap-2">
        {steps.map((s, i) => (
          <React.Fragment key={s.num}>
            <button
              onClick={() => s.num < step && setStep(s.num as Step)}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all',
                s.num === step ? 'bg-[var(--primary)] text-white' : s.num < step ? 'bg-[var(--success)]/20 text-[var(--success)] cursor-pointer' : 'bg-[var(--muted)] text-[var(--muted-foreground)] cursor-default'
              )}
            >
              <span className="size-4 rounded-full border-2 border-current flex items-center justify-center text-[10px] font-bold">{s.num < step ? '✓' : s.num}</span>
              {s.label}
            </button>
            {i < steps.length - 1 && <ChevronRight className="size-3 text-[var(--muted-foreground)]" />}
          </React.Fragment>
        ))}
      </motion.div>

      <motion.div variants={FADE_IN_UP}>
        <Card className="bg-[var(--card)]/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>{steps[step - 1].label}</CardTitle>
          </CardHeader>
          <CardBody className="flex flex-col gap-4">

            {step === 1 && (
              <>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium">Goal Title *</label>
                  <Input placeholder="e.g. Run a half marathon" value={form.title} onChange={(e) => set('title', e.target.value)} autoFocus />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium">Description <span className="text-[var(--muted-foreground)] font-normal">(optional)</span></label>
                  <textarea
                    className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-[var(--radius-md)] text-sm outline-none focus:border-[var(--primary)] min-h-[100px] resize-none"
                    placeholder="What does achieving this goal look like?"
                    value={form.description}
                    onChange={(e) => set('description', e.target.value)}
                  />
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="grid grid-cols-3 gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => set('category', cat.value)}
                      className={cn(
                        'flex flex-col items-center gap-2 p-3 rounded-[var(--radius-lg)] border-2 transition-all hover:scale-105',
                        form.category === cat.value ? 'border-[var(--primary)] bg-[var(--primary)]/10' : 'border-[var(--border)] hover:border-[var(--primary)]/50'
                      )}
                    >
                      <span className="text-2xl">{cat.emoji}</span>
                      <span className="text-xs font-medium">{cat.label}</span>
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-1.5 mt-2">
                  <label className="text-sm font-medium">Priority</label>
                  <div className="flex gap-2">
                    {PRIORITIES.map((p) => (
                      <button
                        key={p.value}
                        onClick={() => set('priority', p.value)}
                        className={cn(
                          'flex-1 py-2 rounded-[var(--radius-md)] border-2 text-sm font-medium transition-all',
                          form.priority === p.value ? `border-[var(--primary)] bg-[var(--primary)]/10 ${p.color}` : 'border-[var(--border)] hover:border-[var(--primary)]/30'
                        )}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <p className="text-sm text-[var(--muted-foreground)]">Break this goal into smaller milestones to track progress.</p>
                <div className="flex gap-2">
                  <Input
                    placeholder="Milestone title (e.g. Run 5km)"
                    value={form.milestoneInput}
                    onChange={(e) => set('milestoneInput', e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addMilestone()}
                  />
                  <Button onClick={addMilestone} variant="outline" size="md">Add</Button>
                </div>
                {form.milestones.length > 0 ? (
                  <ul className="flex flex-col gap-2">
                    {form.milestones.map((m, i) => (
                      <li key={m.id} className="flex items-center gap-3 p-2.5 bg-[var(--muted)]/50 rounded-[var(--radius-md)]">
                        <span className="size-5 rounded-full bg-[var(--primary)]/20 text-[var(--primary)] text-xs font-bold flex items-center justify-center">{i + 1}</span>
                        <span className="flex-1 text-sm">{m.title}</span>
                        <button onClick={() => removeMilestone(m.id)} className="text-[var(--muted-foreground)] hover:text-[var(--destructive)] text-xs">✕</button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-center text-[var(--muted-foreground)] py-4">No milestones yet. Add some above, or skip this step.</p>
                )}
              </>
            )}

            {step === 4 && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium">Due Date <span className="text-[var(--muted-foreground)] font-normal">(optional)</span></label>
                    <input
                      type="date"
                      className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-[var(--radius-md)] text-sm outline-none focus:border-[var(--primary)]"
                      value={form.dueDate}
                      onChange={(e) => set('dueDate', e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium">XP Reward</label>
                    <input
                      type="number"
                      min="0" step="50"
                      className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-[var(--radius-md)] text-sm outline-none focus:border-[var(--primary)]"
                      value={form.xpReward}
                      onChange={(e) => set('xpReward', parseInt(e.target.value) || 0)}
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium">Tags <span className="text-[var(--muted-foreground)] font-normal">(comma-separated)</span></label>
                  <Input placeholder="fitness, health, running" value={form.tags} onChange={(e) => set('tags', e.target.value)} />
                </div>

                {/* Summary */}
                <div className="mt-2 p-4 rounded-[var(--radius-lg)] bg-[var(--primary)]/5 border border-[var(--primary)]/20">
                  <p className="text-sm font-semibold text-[var(--primary)] mb-2">Goal Summary</p>
                  <div className="text-sm space-y-1 text-[var(--foreground)]">
                    <p><span className="text-[var(--muted-foreground)]">Title:</span> {form.title}</p>
                    <p><span className="text-[var(--muted-foreground)]">Category:</span> {CATEGORIES.find((c) => c.value === form.category)?.emoji} {form.category}</p>
                    <p><span className="text-[var(--muted-foreground)]">Priority:</span> {form.priority}</p>
                    <p><span className="text-[var(--muted-foreground)]">Milestones:</span> {form.milestones.length}</p>
                    <p><span className="text-[var(--muted-foreground)]">XP Reward:</span> +{form.xpReward} XP</p>
                  </div>
                </div>
              </>
            )}
          </CardBody>
        </Card>
      </motion.div>

      <motion.div variants={FADE_IN_UP} className="flex justify-between">
        <Button variant="ghost" onClick={() => step > 1 ? setStep((s) => (s - 1) as Step) : router.back()}>
          {step === 1 ? 'Cancel' : 'Back'}
        </Button>
        {step < 4 ? (
          <Button onClick={() => setStep((s) => (s + 1) as Step)} disabled={!canProceed}>
            Continue
          </Button>
        ) : (
          <Button onClick={handleCreate} disabled={!form.title.trim()}>
            Create Goal 🎯
          </Button>
        )}
      </motion.div>
    </motion.div>
  )
}
