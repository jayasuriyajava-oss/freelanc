// ============================================================
// Habit Types — Domain model for habit tracking
// ============================================================

export type HabitFrequency = 'daily' | 'weekly' | 'custom'
export type HabitCategory =
  | 'health'
  | 'fitness'
  | 'learning'
  | 'mindfulness'
  | 'productivity'
  | 'social'
  | 'other'

export interface HabitCompletion {
  date: string // ISO date string YYYY-MM-DD
  completed: boolean
  note?: string
}

export interface Habit {
  id: string
  title: string
  description?: string
  category: HabitCategory
  frequency: HabitFrequency
  targetDays: number[] // 0=Sun, 1=Mon, ... 6=Sat (for custom/weekly)
  color: string // hex color for UI
  icon: string // emoji
  xpPerCompletion: number
  currentStreak: number
  longestStreak: number
  completions: HabitCompletion[]
  isArchived: boolean
  createdAt: string
  updatedAt: string
}

export type CreateHabitInput = Omit<
  Habit,
  'id' | 'createdAt' | 'updatedAt' | 'currentStreak' | 'longestStreak' | 'completions'
>
export type UpdateHabitInput = Partial<CreateHabitInput>
