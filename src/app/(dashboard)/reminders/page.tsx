'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Plus, Bell, Calendar, Check, Trash2, Clock, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardBody } from '@/components/ui/card'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'
import { useAppStore } from '@/providers/app-store-provider'
import type { Reminder, ReminderCategory } from '@/types/reminder'

function ReminderItem({ reminder }: { reminder: Reminder }) {
  const { dismissReminder, deleteReminder } = useAppStore()
  const { toast } = useToast()
  
  const due = new Date(reminder.dueAt)
  const isPast = due < new Date() && !reminder.isDismissed

  return (
    <motion.div variants={FADE_IN_UP} className="flex items-start gap-4 p-4 bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-lg)] group">
      <div className={cn('size-10 rounded-full flex items-center justify-center shrink-0 mt-1', reminder.isDismissed ? 'bg-[var(--success)]/10 text-[var(--success)]' : isPast ? 'bg-[var(--destructive)]/10 text-[var(--destructive)]' : 'bg-[var(--primary)]/10 text-[var(--primary)]')}>
        <Bell className="size-5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h4 className={cn('font-semibold text-sm', reminder.isDismissed && 'line-through text-[var(--muted-foreground)]')}>{reminder.title}</h4>
          {reminder.isRecurring && <Badge variant="secondary" size="sm">Recurring</Badge>}
        </div>
        {reminder.body && <p className="text-xs text-[var(--muted-foreground)] mt-1">{reminder.body}</p>}
        <div className="flex items-center gap-2 mt-2">
          <span className={cn('text-xs flex items-center gap-1', isPast && !reminder.isDismissed ? 'text-[var(--destructive)] font-medium' : 'text-[var(--muted-foreground)]')}>
            <Clock className="size-3" /> {due.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
          </span>
          <span className="text-[10px] uppercase text-[var(--muted-foreground)] bg-[var(--muted)] px-1.5 py-0.5 rounded">{reminder.category}</span>
        </div>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        {!reminder.isDismissed && (
          <button onClick={() => { dismissReminder(reminder.id); toast({ title: 'Reminder dismissed' }) }} className="p-2 rounded hover:bg-[var(--success)]/10 text-[var(--muted-foreground)] hover:text-[var(--success)]" title="Dismiss">
            <CheckCircle2 className="size-4" />
          </button>
        )}
        <button onClick={() => { deleteReminder(reminder.id); toast({ title: 'Reminder deleted' }) }} className="p-2 rounded hover:bg-[var(--destructive)]/10 text-[var(--muted-foreground)] hover:text-[var(--destructive)]" title="Delete">
          <Trash2 className="size-4" />
        </button>
      </div>
    </motion.div>
  )
}

function NewReminderModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addReminder } = useAppStore()
  const { toast } = useToast()
  const [title, setTitle] = React.useState('')
  const [body, setBody] = React.useState('')
  const [date, setDate] = React.useState('')
  const [time, setTime] = React.useState('')
  const [isRecurring, setIsRecurring] = React.useState(false)

  const handleSubmit = () => {
    if (!title || !date || !time) return
    const dueAt = new Date(`${date}T${time}`).toISOString()
    const r: Reminder = {
      id: Date.now().toString(),
      title, body: body || undefined, dueAt, isRecurring,
      isDismissed: false, isSnoozed: false, category: 'custom',
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    }
    addReminder(r)
    toast({ title: 'Reminder created', variant: 'success' })
    onClose()
    setTitle(''); setBody(''); setDate(''); setTime(''); setIsRecurring(false)
  }

  return (
    <Modal open={open} onClose={onClose} title="New Reminder">
      <div className="flex flex-col gap-4 mt-2">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">Title *</label>
          <Input placeholder="Remind me to..." value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">Description (optional)</label>
          <Input placeholder="Extra details..." value={body} onChange={(e) => setBody(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Date *</label>
            <input type="date" className="px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-[var(--radius-md)] text-sm" value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Time *</label>
            <input type="time" className="px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-[var(--radius-md)] text-sm" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <input type="checkbox" id="recur" checked={isRecurring} onChange={(e) => setIsRecurring(e.target.checked)} className="rounded border-[var(--border)] text-[var(--primary)] focus:ring-[var(--primary)]" />
          <label htmlFor="recur" className="text-sm text-[var(--foreground)]">Repeat daily</label>
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border)]">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!title || !date || !time}>Save Reminder</Button>
        </div>
      </div>
    </Modal>
  )
}

export default function RemindersPage() {
  const { reminders } = useAppStore()
  const [showNew, setShowNew] = React.useState(false)

  const active = reminders.filter((r) => !r.isDismissed).sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())
  const past = reminders.filter((r) => r.isDismissed).sort((a, b) => new Date(b.dueAt).getTime() - new Date(a.dueAt).getTime())

  return (
    <motion.div variants={STAGGER_CHILDREN} initial="initial" animate="animate" className="flex flex-col gap-6 max-w-3xl">
      <motion.div variants={FADE_IN_UP} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">Reminders</h1>
          <p className="text-[var(--muted-foreground)] mt-1">{active.length} upcoming reminders</p>
        </div>
        <Button leadingIcon={<Plus className="size-4" />} onClick={() => setShowNew(true)}>New Reminder</Button>
      </motion.div>

      {active.length === 0 && past.length === 0 ? (
        <EmptyState icon={<Bell className="size-8" />} title="No reminders" description="Set reminders for tasks, habits, or custom events." action={<Button onClick={() => setShowNew(true)} leadingIcon={<Plus className="size-4" />}>Create reminder</Button>} />
      ) : (
        <div className="flex flex-col gap-8">
          {active.length > 0 && (
            <motion.div variants={FADE_IN_UP} className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">Upcoming</h3>
              {active.map((r) => <ReminderItem key={r.id} reminder={r} />)}
            </motion.div>
          )}
          {past.length > 0 && (
            <motion.div variants={FADE_IN_UP} className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">Past / Dismissed</h3>
              {past.map((r) => <ReminderItem key={r.id} reminder={r} />)}
            </motion.div>
          )}
        </div>
      )}
      <NewReminderModal open={showNew} onClose={() => setShowNew(false)} />
    </motion.div>
  )
}
