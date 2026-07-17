'use client'

/**
 * AppStoreProvider — wraps the entire dashboard with all feature stores.
 * Each domain (goals, habits, journal, tasks, notes, reminders) manages
 * its own state via useReducer + Context.
 */

import * as React from 'react'
import type { Goal } from '@/types/goal'
import type { Habit, HabitCompletion } from '@/types/habit'
import type { JournalEntry } from '@/types/journal'
import type { Task } from '@/types/task'
import type { Note } from '@/types/note'
import type { Reminder } from '@/types/reminder'
import type { KnowledgeItem } from '@/types/knowledge'

// ─── Mock seed data ────────────────────────────────────────────────────────

const TODAY = new Date().toISOString().split('T')[0]

const SEED_GOALS: Goal[] = [
  { id: 'g1', title: 'Read 12 books this year', description: 'One book per month', category: 'learning', priority: 'high', status: 'in_progress', progress: 58, xpReward: 500, startDate: '2024-01-01', dueDate: '2024-12-31', milestones: [{ id: 'm1', title: 'Read 3 books', completed: true }, { id: 'm2', title: 'Read 6 books', completed: true }, { id: 'm3', title: 'Read 9 books', completed: false }, { id: 'm4', title: 'Read 12 books', completed: false }], taskIds: [], tags: ['reading', 'learning'], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-07-01T00:00:00Z' },
  { id: 'g2', title: 'Run a half marathon', description: 'Train consistently', category: 'fitness', priority: 'high', status: 'in_progress', progress: 35, xpReward: 1000, startDate: '2024-03-01', dueDate: '2024-10-15', milestones: [{ id: 'm1', title: 'Run 5km', completed: true }, { id: 'm2', title: 'Run 10km', completed: false }], taskIds: [], tags: ['running', 'fitness'], createdAt: '2024-03-01T00:00:00Z', updatedAt: '2024-07-01T00:00:00Z' },
  { id: 'g3', title: 'Launch side project', category: 'career', priority: 'medium', status: 'in_progress', progress: 20, xpReward: 2000, startDate: '2024-06-01', dueDate: '2024-12-01', milestones: [], taskIds: [], tags: ['startup', 'coding'], createdAt: '2024-06-01T00:00:00Z', updatedAt: '2024-07-01T00:00:00Z' },
  { id: 'g4', title: 'Meditate daily for 90 days', category: 'mindfulness', priority: 'medium', status: 'completed', progress: 100, xpReward: 750, startDate: '2024-01-01', dueDate: '2024-04-01', completedAt: '2024-04-01T00:00:00Z', milestones: [], taskIds: [], tags: ['meditation'], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-04-01T00:00:00Z' },
]

const SEED_HABITS: Habit[] = [
  { id: 'h1', title: 'Morning Water', category: 'health', frequency: 'daily', targetDays: [0,1,2,3,4,5,6], color: '#3b82f6', icon: '💧', xpPerCompletion: 10, currentStreak: 12, longestStreak: 21, completions: [{ date: TODAY, completed: false }], isArchived: false, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-07-01T00:00:00Z' },
  { id: 'h2', title: 'Read 20 pages', category: 'learning', frequency: 'daily', targetDays: [0,1,2,3,4,5,6], color: '#a855f7', icon: '📚', xpPerCompletion: 15, currentStreak: 4, longestStreak: 45, completions: [{ date: TODAY, completed: false }], isArchived: false, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-07-07T00:00:00Z' },
  { id: 'h3', title: 'Gym Workout', category: 'fitness', frequency: 'custom', targetDays: [1,3,5], color: '#22c55e', icon: '🏋️', xpPerCompletion: 25, currentStreak: 2, longestStreak: 16, completions: [{ date: TODAY, completed: false }], isArchived: false, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-07-09T00:00:00Z' },
  { id: 'h4', title: 'Meditation', category: 'mindfulness', frequency: 'daily', targetDays: [0,1,2,3,4,5,6], color: '#f59e0b', icon: '🧘', xpPerCompletion: 20, currentStreak: 7, longestStreak: 90, completions: [{ date: TODAY, completed: true }], isArchived: false, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-07-09T00:00:00Z' },
]

const SEED_TASKS: Task[] = [
  { id: 't1', title: 'Morning workout', description: '30 mins of cardio', status: 'completed', priority: 'high', dueDate: TODAY + 'T08:00:00Z', completedAt: TODAY + 'T08:35:00Z', tags: ['fitness'], xpReward: 50, createdAt: '2024-07-08T10:00:00Z', updatedAt: TODAY + 'T08:35:00Z' },
  { id: 't2', title: 'Read chapter 4 of "Atomic Habits"', status: 'in_progress', priority: 'medium', dueDate: TODAY + 'T20:00:00Z', tags: ['reading'], xpReward: 30, createdAt: '2024-07-08T10:00:00Z', updatedAt: TODAY + 'T10:00:00Z' },
  { id: 't3', title: 'Write journal entry', status: 'todo', priority: 'medium', dueDate: TODAY + 'T21:00:00Z', tags: ['mindfulness'], xpReward: 20, createdAt: '2024-07-08T10:00:00Z', updatedAt: '2024-07-08T10:00:00Z' },
  { id: 't4', title: 'Review project roadmap', status: 'todo', priority: 'high', dueDate: TODAY + 'T15:00:00Z', tags: ['work'], xpReward: 40, createdAt: '2024-07-08T10:00:00Z', updatedAt: '2024-07-08T10:00:00Z' },
  { id: 't5', title: 'Call dentist', status: 'todo', priority: 'low', tags: [], xpReward: 10, createdAt: '2024-07-08T10:00:00Z', updatedAt: '2024-07-08T10:00:00Z' },
]

const SEED_JOURNAL: JournalEntry[] = [
  { id: 'j1', date: TODAY, content: '', mood: undefined, gratitude: [], tags: [], wordCount: 0, createdAt: TODAY + 'T00:00:00Z', updatedAt: TODAY + 'T00:00:00Z' },
  { id: 'j2', date: '2024-07-08', content: 'Had a great workout this morning. Feeling energized and motivated. The weather was perfect for a run outside. Need to stay consistent with my training.', mood: { level: 4, label: 'good', emoji: '😊' } as any, gratitude: ['Good health', 'Sunny weather', 'Morning coffee'], tags: ['fitness', 'motivation'], wordCount: 34, createdAt: '2024-07-08T08:00:00Z', updatedAt: '2024-07-08T08:00:00Z' },
  { id: 'j3', date: '2024-07-07', content: 'Finished chapter 3 of Atomic Habits. The concept of habit stacking is really interesting. Applied it to my morning routine.', mood: { level: 5, label: 'amazing', emoji: '🤩' } as any, gratitude: ['Good books', 'Learning something new', 'Family time'], tags: ['learning', 'reading'], wordCount: 28, createdAt: '2024-07-07T20:00:00Z', updatedAt: '2024-07-07T20:00:00Z' },
]

const SEED_NOTES: Note[] = [
  { id: 'n1', title: 'Project Ideas', content: '## SaaS Startup Ideas\n\n- AI-powered habit tracker\n- Personalized learning platform\n- Micro-task manager for ADHD\n\n## Next Steps\n1. Validate each idea with 10 people\n2. Build simple landing page\n3. Collect emails', tags: ['ideas', 'startup'], isPinned: true, isArchived: false, color: 'default', createdAt: '2024-07-01T00:00:00Z', updatedAt: '2024-07-09T00:00:00Z' },
  { id: 'n2', title: 'Book Notes: Atomic Habits', content: '## Key Takeaways\n\n**1% better every day** leads to 37x improvement in a year.\n\n### The 4 Laws of Behavior Change\n1. Make it obvious\n2. Make it attractive\n3. Make it easy\n4. Make it satisfying', tags: ['books', 'learning'], isPinned: false, isArchived: false, color: 'blue', createdAt: '2024-07-05T00:00:00Z', updatedAt: '2024-07-08T00:00:00Z' },
  { id: 'n3', title: 'Morning Routine', content: '### Optimal Morning Stack\n\n- 6:00 Wake up\n- 6:05 Drink 2 glasses of water 💧\n- 6:15 10 min meditation 🧘\n- 6:30 Exercise 🏋️\n- 7:30 Shower & breakfast\n- 8:00 Deep work block', tags: ['productivity', 'routine'], isPinned: true, isArchived: false, color: 'green', createdAt: '2024-07-03T00:00:00Z', updatedAt: '2024-07-09T00:00:00Z' },
]

const SEED_REMINDERS: Reminder[] = [
  { id: 'r1', title: 'Evening journal', body: 'Take 10 minutes to reflect on your day', dueAt: TODAY + 'T20:00:00.000Z', isRecurring: true, recurrence: '0 20 * * *', isDismissed: false, isSnoozed: false, category: 'custom', createdAt: '2024-07-01T00:00:00Z', updatedAt: '2024-07-01T00:00:00Z' },
  { id: 'r2', title: 'Log morning habits', dueAt: TODAY + 'T07:30:00.000Z', isRecurring: true, recurrence: '30 7 * * *', isDismissed: false, isSnoozed: false, category: 'habit', createdAt: '2024-07-01T00:00:00Z', updatedAt: '2024-07-01T00:00:00Z' },
  { id: 'r3', title: 'Weekly goal review', body: 'Review progress on all active goals', dueAt: new Date(Date.now() + 86400000 * 2).toISOString(), isRecurring: true, isDismissed: false, isSnoozed: false, category: 'goal', createdAt: '2024-07-01T00:00:00Z', updatedAt: '2024-07-01T00:00:00Z' },
]

const SEED_KNOWLEDGE: KnowledgeItem[] = [
  { id: 'k1', title: 'How to Build Habits That Last', url: 'https://jamesclear.com/habit-stacking', content: 'Habit stacking is a way to link a new habit to an existing one. The formula is: After [CURRENT HABIT], I will [NEW HABIT].', type: 'article', tags: ['habits', 'productivity'], isFavorited: true, createdAt: '2024-07-01T00:00:00Z', updatedAt: '2024-07-01T00:00:00Z' },
  { id: 'k2', title: 'The Power of Now – Key Concepts', content: 'Presence is the key to freedom from ego. The "pain-body" is an accumulation of old emotional pain.', type: 'note', tags: ['mindfulness', 'philosophy'], isFavorited: false, createdAt: '2024-07-02T00:00:00Z', updatedAt: '2024-07-02T00:00:00Z' },
  { id: 'k3', title: 'Deep Work Resources', url: 'https://calnewport.com/books/deep-work/', content: 'Rules for focused success in a distracted world.', type: 'link', tags: ['productivity', 'focus'], isFavorited: true, createdAt: '2024-07-03T00:00:00Z', updatedAt: '2024-07-03T00:00:00Z' },
]

// ─── Store Types ──────────────────────────────────────────────────────────────

interface AppStore {
  goals: Goal[]
  habits: Habit[]
  tasks: Task[]
  journal: JournalEntry[]
  notes: Note[]
  reminders: Reminder[]
  knowledge: KnowledgeItem[]

  // Goal actions
  addGoal: (g: Goal) => void
  updateGoal: (id: string, data: Partial<Goal>) => void
  deleteGoal: (id: string) => void

  // Habit actions
  addHabit: (h: Habit) => void
  updateHabit: (id: string, data: Partial<Habit>) => void
  deleteHabit: (id: string) => void
  toggleHabitCompletion: (habitId: string, date: string) => void

  // Task actions
  addTask: (t: Task) => void
  updateTask: (id: string, data: Partial<Task>) => void
  deleteTask: (id: string) => void
  toggleTaskComplete: (id: string) => void

  // Journal actions
  upsertJournalEntry: (entry: JournalEntry) => void
  deleteJournalEntry: (id: string) => void

  // Note actions
  addNote: (n: Note) => void
  updateNote: (id: string, data: Partial<Note>) => void
  deleteNote: (id: string) => void
  togglePinNote: (id: string) => void

  // Reminder actions
  addReminder: (r: Reminder) => void
  updateReminder: (id: string, data: Partial<Reminder>) => void
  dismissReminder: (id: string) => void
  deleteReminder: (id: string) => void

  // Knowledge actions
  addKnowledgeItem: (k: KnowledgeItem) => void
  updateKnowledgeItem: (id: string, data: Partial<KnowledgeItem>) => void
  deleteKnowledgeItem: (id: string) => void
  toggleFavorite: (id: string) => void
}

// ─── Context ─────────────────────────────────────────────────────────────────

const AppStoreContext = React.createContext<AppStore | null>(null)

export function useAppStore(): AppStore {
  const ctx = React.useContext(AppStoreContext)
  if (!ctx) throw new Error('useAppStore must be used within AppStoreProvider')
  return ctx
}

// ─── Provider ────────────────────────────────────────────────────────────────

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [goals, setGoals] = React.useState<Goal[]>(SEED_GOALS)
  const [habits, setHabits] = React.useState<Habit[]>(SEED_HABITS)
  const [tasks, setTasks] = React.useState<Task[]>(SEED_TASKS)
  const [journal, setJournal] = React.useState<JournalEntry[]>(SEED_JOURNAL)
  const [notes, setNotes] = React.useState<Note[]>(SEED_NOTES)
  const [reminders, setReminders] = React.useState<Reminder[]>(SEED_REMINDERS)
  const [knowledge, setKnowledge] = React.useState<KnowledgeItem[]>(SEED_KNOWLEDGE)

  const store: AppStore = {
    goals, habits, tasks, journal, notes, reminders, knowledge,

    // Goals
    addGoal: (g) => setGoals((prev) => [g, ...prev]),
    updateGoal: (id, data) => setGoals((prev) => prev.map((g) => g.id === id ? { ...g, ...data } : g)),
    deleteGoal: (id) => setGoals((prev) => prev.filter((g) => g.id !== id)),

    // Habits
    addHabit: (h) => setHabits((prev) => [h, ...prev]),
    updateHabit: (id, data) => setHabits((prev) => prev.map((h) => h.id === id ? { ...h, ...data } : h)),
    deleteHabit: (id) => setHabits((prev) => prev.filter((h) => h.id !== id)),
    toggleHabitCompletion: (habitId, date) => {
      setHabits((prev) => prev.map((h) => {
        if (h.id !== habitId) return h
        const existing = h.completions.find((c) => c.date === date)
        let completions: HabitCompletion[]
        let streak = h.currentStreak
        if (existing) {
          completions = h.completions.map((c) => c.date === date ? { ...c, completed: !c.completed } : c)
          streak = existing.completed ? Math.max(0, streak - 1) : streak + 1
        } else {
          completions = [...h.completions, { date, completed: true }]
          streak = streak + 1
        }
        return { ...h, completions, currentStreak: streak, longestStreak: Math.max(h.longestStreak, streak) }
      }))
    },

    // Tasks
    addTask: (t) => setTasks((prev) => [t, ...prev]),
    updateTask: (id, data) => setTasks((prev) => prev.map((t) => t.id === id ? { ...t, ...data } : t)),
    deleteTask: (id) => setTasks((prev) => prev.filter((t) => t.id !== id)),
    toggleTaskComplete: (id) => setTasks((prev) => prev.map((t) => {
      if (t.id !== id) return t
      const completed = t.status !== 'completed'
      return { ...t, status: completed ? 'completed' : 'todo', completedAt: completed ? new Date().toISOString() : undefined }
    })),

    // Journal
    upsertJournalEntry: (entry) => setJournal((prev) => {
      const idx = prev.findIndex((e) => e.id === entry.id)
      if (idx >= 0) { const next = [...prev]; next[idx] = entry; return next }
      return [entry, ...prev]
    }),
    deleteJournalEntry: (id) => setJournal((prev) => prev.filter((e) => e.id !== id)),

    // Notes
    addNote: (n) => setNotes((prev) => [n, ...prev]),
    updateNote: (id, data) => setNotes((prev) => prev.map((n) => n.id === id ? { ...n, ...data, updatedAt: new Date().toISOString() } : n)),
    deleteNote: (id) => setNotes((prev) => prev.filter((n) => n.id !== id)),
    togglePinNote: (id) => setNotes((prev) => prev.map((n) => n.id === id ? { ...n, isPinned: !n.isPinned } : n)),

    // Reminders
    addReminder: (r) => setReminders((prev) => [r, ...prev]),
    updateReminder: (id, data) => setReminders((prev) => prev.map((r) => r.id === id ? { ...r, ...data } : r)),
    dismissReminder: (id) => setReminders((prev) => prev.map((r) => r.id === id ? { ...r, isDismissed: true } : r)),
    deleteReminder: (id) => setReminders((prev) => prev.filter((r) => r.id !== id)),

    // Knowledge
    addKnowledgeItem: (k) => setKnowledge((prev) => [k, ...prev]),
    updateKnowledgeItem: (id, data) => setKnowledge((prev) => prev.map((k) => k.id === id ? { ...k, ...data } : k)),
    deleteKnowledgeItem: (id) => setKnowledge((prev) => prev.filter((k) => k.id !== id)),
    toggleFavorite: (id) => setKnowledge((prev) => prev.map((k) => k.id === id ? { ...k, isFavorited: !k.isFavorited } : k)),
  }

  return <AppStoreContext.Provider value={store}>{children}</AppStoreContext.Provider>
}
