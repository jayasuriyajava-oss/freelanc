// ============================================================
// Journal Types — Domain model for daily journaling
// ============================================================

export type MoodLevel = 1 | 2 | 3 | 4 | 5
export type MoodLabel = 'terrible' | 'bad' | 'okay' | 'good' | 'amazing'

export interface Mood {
  level: MoodLevel
  label: MoodLabel
  emoji: string
}

export interface JournalEntry {
  id: string
  date: string // ISO date string YYYY-MM-DD
  content: string // plain text or simple markdown
  mood?: Mood
  gratitude: string[]
  tags: string[]
  wordCount: number
  createdAt: string
  updatedAt: string
}

export type CreateJournalEntryInput = Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt' | 'wordCount'>
export type UpdateJournalEntryInput = Partial<CreateJournalEntryInput>

export const MOOD_CONFIG: Record<MoodLevel, Mood> = {
  1: { level: 1, label: 'terrible', emoji: '😞' },
  2: { level: 2, label: 'bad', emoji: '😔' },
  3: { level: 3, label: 'okay', emoji: '😐' },
  4: { level: 4, label: 'good', emoji: '😊' },
  5: { level: 5, label: 'amazing', emoji: '🤩' },
}
