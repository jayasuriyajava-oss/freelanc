// ============================================================
// Note Types — Domain model for notes
// ============================================================

export type NoteColor = 'default' | 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'pink'

export interface Note {
  id: string
  title: string
  content: string      // markdown or plain text
  tags: string[]
  isPinned: boolean
  isArchived: boolean
  color: NoteColor
  createdAt: string
  updatedAt: string
}

export type CreateNoteInput = Omit<Note, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateNoteInput = Partial<CreateNoteInput>

export const NOTE_COLOR_MAP: Record<NoteColor, string> = {
  default: 'bg-[var(--card)]',
  red:     'bg-red-50 dark:bg-red-950/30',
  orange:  'bg-orange-50 dark:bg-orange-950/30',
  yellow:  'bg-yellow-50 dark:bg-yellow-950/30',
  green:   'bg-green-50 dark:bg-green-950/30',
  blue:    'bg-blue-50 dark:bg-blue-950/30',
  purple:  'bg-purple-50 dark:bg-purple-950/30',
  pink:    'bg-pink-50 dark:bg-pink-950/30',
}
