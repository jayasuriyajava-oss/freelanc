'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Flame, Trophy, MoreHorizontal, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dropdown } from '@/components/ui/dropdown'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'
import { useAppStore } from '@/providers/app-store-provider'
import type { Habit, HabitCategory, HabitFrequency } from '@/types/habit'

const TODAY = new Date().toISOString().split('T')[0]

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const PAST_7 = Array.from({ length: 7 }, (_, i) => {
  const d = new Date()
  d.setDate(d.getDate() - (6 - i))
  return d.toISOString().split('T')[0]
})

const CATEGORY_EMOJI: Record<HabitCategory, string> = {
  health: '❤️', fitness: '💪', learning: '📚',
  mindfulness: '🧘', productivity: '⚡', social: '🤝', other: '⭐',
}

const ICONS = ['💧','📚','🏋️','🧘','🥗','💊','✍️','🎯','🎵','💤','🚶','🧠','🌱','☕','📝']
const COLORS = ['#3b82f6','#a855f7','#22c55e','#f59e0b','#ef4444','#06b6d4','#f97316','#ec4899','#84cc16','#14b8a6']
const CATEGORIES: HabitCategory[] = ['health','fitness','learning','mindfulness','productivity','social','other']
const FREQUENCIES: HabitFrequency[] = ['daily','weekly','custom']

function WeekStrip({ habit }: { habit: Habit }) {
  const { toggleHabitCompletion } = useAppStore()
  return (
    <div className="flex gap-1 mt-2">
      {PAST_7.map((date) => {
        const log = habit.completions.find((c) => c.date === date)
        const isToday = date === TODAY
        return (
          <button
            key={date}
            onClick={() => isToday && toggleHabitCompletion(habit.id, date)}
            title={date}
            className={cn(
              'flex flex-col items-center gap-0.5 flex-1 rounded-[var(--radius-sm)] py-1 px-0.5 transition-all',
              isToday ? 'cursor-pointer hover:scale-110' : 'cursor-default',
            )}
          >
            <span className="text-[9px] text-[var(--muted-foreground)]">{DAYS[new Date(date + 'T12:00:00').getDay()][0]}</span>
            <span className={cn(
              'size-5 rounded-full flex items-center justify-center text-[10px]',
              log?.completed ? 'bg-[var(--success)] text-white' : isToday ? 'border-2 border-[var(--primary)] border-dashed' : 'bg-[var(--muted)]',
            )}>
              {log?.completed && '✓'}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function HabitCard({ habit }: { habit: Habit }) {
  const { deleteHabit, toggleHabitCompletion } = useAppStore()
  const { toast } = useToast()
  const todayLog = habit.completions.find((c) => c.date === TODAY)
  const isDoneToday = todayLog?.completed ?? false

  const handleToggle = () => {
    toggleHabitCompletion(habit.id, TODAY)
    toast({ title: isDoneToday ? 'Habit unmarked' : `+${habit.xpPerCompletion} XP earned! 🔥`, variant: isDoneToday ? 'default' : 'success' })
  }

  return (
    <motion.div variants={FADE_IN_UP}>
      <Card className={cn('transition-all', isDoneToday && 'ring-2 ring-[var(--success)]/30')}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-2xl">{habit.icon}</span>
              <div className="min-w-0">
                <CardTitle className={cn('text-sm font-semibold', isDoneToday && 'line-through text-[var(--muted-foreground)]')}>{habit.title}</CardTitle>
                <p className="text-xs text-[var(--muted-foreground)] capitalize">{habit.category} · {habit.frequency}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleToggle}
                className={cn(
                  'size-9 rounded-full border-2 flex items-center justify-center transition-all hover:scale-105',
                  isDoneToday ? 'bg-[var(--success)] border-[var(--success)] text-white' : 'border-[var(--border)] hover:border-[var(--success)]'
                )}
                aria-label={isDoneToday ? 'Mark incomplete' : 'Mark complete'}
              >
                {isDoneToday ? <Check className="size-4" /> : <X className="size-3 opacity-30" />}
              </button>
              <Dropdown
                trigger={<button aria-label="More" className="p-1 rounded hover:bg-[var(--muted)] text-[var(--muted-foreground)]"><MoreHorizontal className="size-4" /></button>}
                items={[
                  { value: 'delete', label: 'Delete habit', destructive: true },
                ]}
                onSelect={(v) => { if (v === 'delete') deleteHabit(habit.id) }}
              />
            </div>
          </div>
        </CardHeader>
        <CardBody className="pt-0">
          <div className="flex items-center gap-4 text-xs text-[var(--muted-foreground)] mb-2">
            <span className="flex items-center gap-1"><Flame className="size-3 text-orange-500" /> {habit.currentStreak}d streak</span>
            <span className="flex items-center gap-1"><Trophy className="size-3 text-amber-500" /> Best: {habit.longestStreak}d</span>
            <Badge variant="secondary" size="sm">+{habit.xpPerCompletion} XP</Badge>
          </div>
          <WeekStrip habit={habit} />
        </CardBody>
      </Card>
    </motion.div>
  )
}

// ─── New Habit Form (Modal) ───────────────────────────────────────────────────

interface HabitFormData {
  title: string
  category: HabitCategory
  frequency: HabitFrequency
  icon: string
  color: string
  targetDays: number[]
  xpPerCompletion: number
}

function NewHabitModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addHabit } = useAppStore()
  const { toast } = useToast()
  const [form, setForm] = React.useState<HabitFormData>({
    title: '', category: 'other', frequency: 'daily', icon: '⭐',
    color: '#3b82f6', targetDays: [0,1,2,3,4,5,6], xpPerCompletion: 10,
  })
  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }))

  const handleSubmit = () => {
    if (!form.title.trim()) return
    const habit: Habit = {
      id: Date.now().toString(),
      ...form,
      description: undefined,
      currentStreak: 0,
      longestStreak: 0,
      completions: [],
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    addHabit(habit)
    toast({ title: `Habit "${habit.title}" created! 🌱`, variant: 'success' })
    onClose()
    setForm({ title: '', category: 'other', frequency: 'daily', icon: '⭐', color: '#3b82f6', targetDays: [0,1,2,3,4,5,6], xpPerCompletion: 10 })
  }

  return (
    <Modal open={open} onClose={onClose} title="New Habit" description="Build a new positive habit to track daily.">
      <div className="flex flex-col gap-4 mt-2">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">Title *</label>
          <Input placeholder="e.g. Drink 2L of water" value={form.title} onChange={(e) => set('title', e.target.value)} autoFocus />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Category</label>
            <select className="px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-[var(--radius-md)] text-sm outline-none focus:border-[var(--primary)]" value={form.category} onChange={(e) => set('category', e.target.value)}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_EMOJI[c]} {c}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Frequency</label>
            <select className="px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-[var(--radius-md)] text-sm outline-none focus:border-[var(--primary)]" value={form.frequency} onChange={(e) => set('frequency', e.target.value as HabitFrequency)}>
              {FREQUENCIES.map((f) => <option key={f} value={f} className="capitalize">{f}</option>)}
            </select>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">Icon</label>
          <div className="flex flex-wrap gap-2">
            {ICONS.map((ic) => (
              <button key={ic} onClick={() => set('icon', ic)} className={cn('size-8 rounded-[var(--radius-md)] flex items-center justify-center text-lg transition-all hover:scale-110', form.icon === ic ? 'bg-[var(--primary)]/20 ring-2 ring-[var(--primary)]' : 'hover:bg-[var(--muted)]')}>{ic}</button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">Color</label>
          <div className="flex gap-2">
            {COLORS.map((c) => (
              <button key={c} onClick={() => set('color', c)} style={{ backgroundColor: c }} className={cn('size-7 rounded-full transition-all hover:scale-110', form.color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-[var(--background)]' : '')} />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">XP per completion</label>
          <input type="number" min="1" max="100" step="5" value={form.xpPerCompletion} onChange={(e) => set('xpPerCompletion', parseInt(e.target.value) || 10)} className="w-28 px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-[var(--radius-md)] text-sm outline-none focus:border-[var(--primary)]" />
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border)]">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!form.title.trim()}>Create Habit 🌱</Button>
        </div>
      </div>
    </Modal>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HabitsPage() {
  const { habits } = useAppStore()
  const [showCreate, setShowCreate] = React.useState(false)
  const active = habits.filter((h) => !h.isArchived)
  const completedToday = active.filter((h) => h.completions.find((c) => c.date === TODAY)?.completed).length
  const totalXpToday = active.filter((h) => h.completions.find((c) => c.date === TODAY)?.completed).reduce((sum, h) => sum + h.xpPerCompletion, 0)

  return (
    <motion.div variants={STAGGER_CHILDREN} initial="initial" animate="animate" className="flex flex-col gap-6">
      <motion.div variants={FADE_IN_UP} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">Habits</h1>
          <p className="text-[var(--muted-foreground)] mt-1">{completedToday}/{active.length} completed today · +{totalXpToday} XP earned</p>
        </div>
        <Button leadingIcon={<Plus className="size-4" />} onClick={() => setShowCreate(true)}>New Habit</Button>
      </motion.div>

      {/* Today progress bar */}
      <motion.div variants={FADE_IN_UP} className="p-4 rounded-[var(--radius-xl)] bg-gradient-to-r from-[var(--primary)]/10 to-purple-500/10 border border-[var(--primary)]/20">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-semibold">Today's Progress</p>
          <p className="text-sm font-bold text-[var(--primary)]">{active.length > 0 ? Math.round((completedToday / active.length) * 100) : 0}%</p>
        </div>
        <div className="h-2 bg-[var(--muted)] rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-[var(--primary)] to-purple-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${active.length > 0 ? (completedToday / active.length) * 100 : 0}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
      </motion.div>

      {active.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <span className="text-5xl mb-4">🌱</span>
          <p className="text-lg font-semibold mb-1">No habits yet</p>
          <p className="text-sm text-[var(--muted-foreground)] mb-4">Start building positive habits today.</p>
          <Button onClick={() => setShowCreate(true)} leadingIcon={<Plus className="size-4" />}>Create First Habit</Button>
        </div>
      ) : (
        <motion.div variants={STAGGER_CHILDREN} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {active.map((h) => <HabitCard key={h.id} habit={h} />)}
        </motion.div>
      )}

      <NewHabitModal open={showCreate} onClose={() => setShowCreate(false)} />
    </motion.div>
  )
}
