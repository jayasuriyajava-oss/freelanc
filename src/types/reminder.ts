// ============================================================
// Reminder Types — Domain model for reminders
// ============================================================

export type ReminderCategory = 'habit' | 'goal' | 'task' | 'custom'

export interface Reminder {
  id: string
  title: string
  body?: string
  dueAt: string          // ISO datetime
  isRecurring: boolean
  recurrence?: string    // cron expression
  isDismissed: boolean
  isSnoozed: boolean
  snoozedUntil?: string
  category: ReminderCategory
  refId?: string         // linked entity id
  createdAt: string
  updatedAt: string
}

export type CreateReminderInput = Omit<Reminder, 'id' | 'createdAt' | 'updatedAt' | 'isDismissed' | 'isSnoozed'>
export type UpdateReminderInput = Partial<CreateReminderInput>
