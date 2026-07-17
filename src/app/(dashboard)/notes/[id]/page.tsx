'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Save, Pin, Trash2, Archive, X, Palette } from 'lucide-react'
import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dropdown } from '@/components/ui/dropdown'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'
import { useAppStore } from '@/providers/app-store-provider'
import { NOTE_COLOR_MAP } from '@/types/note'
import type { Note, NoteColor } from '@/types/note'

export default function NoteEditorPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { notes, updateNote, deleteNote } = useAppStore()
  const { toast } = useToast()

  const note = notes.find((n) => n.id === params.id)
  const [title, setTitle] = React.useState(note?.title ?? '')
  const [content, setContent] = React.useState(note?.content ?? '')
  const [tags, setTags] = React.useState<string[]>(note?.tags ?? [])
  const [tagInput, setTagInput] = React.useState('')
  const [color, setColor] = React.useState<NoteColor>(note?.color ?? 'default')
  const [isSaving, setIsSaving] = React.useState(false)

  // Auto-save debounce
  React.useEffect(() => {
    if (!note) return
    const t = setTimeout(() => {
      if (title !== note.title || content !== note.content || color !== note.color || JSON.stringify(tags) !== JSON.stringify(note.tags)) {
        updateNote(note.id, { title, content, color, tags, updatedAt: new Date().toISOString() })
      }
    }, 1000)
    return () => clearTimeout(t)
  }, [title, content, color, tags, note, updateNote])

  if (!note) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-[var(--muted-foreground)]">Note not found.</p>
        <Link href="/notes"><Button variant="ghost">Back to Notes</Button></Link>
      </div>
    )
  }

  const handleDelete = () => {
    deleteNote(note.id)
    toast({ title: 'Note deleted', variant: 'default' })
    router.push('/notes')
  }

  const handleArchive = () => {
    updateNote(note.id, { isArchived: !note.isArchived })
    toast({ title: note.isArchived ? 'Note unarchived' : 'Note archived', variant: 'default' })
    if (!note.isArchived) router.push('/notes')
  }

  const addTag = () => {
    const t = tagInput.trim().toLowerCase()
    if (t && !tags.includes(t)) setTags((prev) => [...prev, t])
    setTagInput('')
  }

  return (
    <motion.div variants={STAGGER_CHILDREN} initial="initial" animate="animate" className="max-w-4xl mx-auto flex flex-col gap-6 h-[calc(100vh-10rem)]">
      {/* Toolbar */}
      <motion.div variants={FADE_IN_UP} className="flex items-center justify-between shrink-0 bg-[var(--card)] p-2 rounded-[var(--radius-lg)] border border-[var(--border)]">
        <div className="flex items-center gap-1">
          <Link href="/notes"><button className="p-2 rounded hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-colors"><ArrowLeft className="size-4" /></button></Link>
          <div className="h-4 w-px bg-[var(--border)] mx-1" />
          <p className="text-xs text-[var(--muted-foreground)] ml-2">Last edited: {new Date(note.updatedAt).toLocaleTimeString()}</p>
        </div>
        <div className="flex items-center gap-1">
          <Dropdown
            trigger={<button className="p-2 rounded hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-colors" title="Change color"><Palette className="size-4" /></button>}
            items={Object.keys(NOTE_COLOR_MAP).map((c) => ({ value: c, label: c.charAt(0).toUpperCase() + c.slice(1) }))}
            onSelect={(v) => setColor(v as NoteColor)}
          />
          <button onClick={() => updateNote(note.id, { isPinned: !note.isPinned })} className={cn('p-2 rounded transition-colors', note.isPinned ? 'bg-[var(--primary)]/10 text-[var(--primary)]' : 'hover:bg-[var(--muted)] text-[var(--muted-foreground)]')} title={note.isPinned ? 'Unpin' : 'Pin'}>
            <Pin className="size-4" />
          </button>
          <button onClick={handleArchive} className={cn('p-2 rounded transition-colors', note.isArchived ? 'bg-[var(--primary)]/10 text-[var(--primary)]' : 'hover:bg-[var(--muted)] text-[var(--muted-foreground)]')} title={note.isArchived ? 'Unarchive' : 'Archive'}>
            <Archive className="size-4" />
          </button>
          <button onClick={handleDelete} className="p-2 rounded hover:bg-[var(--destructive)]/10 text-[var(--muted-foreground)] hover:text-[var(--destructive)] transition-colors" title="Delete">
            <Trash2 className="size-4" />
          </button>
        </div>
      </motion.div>

      {/* Editor Area */}
      <motion.div variants={FADE_IN_UP} className={cn('flex flex-col flex-1 rounded-[var(--radius-xl)] border border-[var(--border)] overflow-hidden transition-colors', NOTE_COLOR_MAP[color])}>
        <div className="p-6 pb-2 shrink-0">
          <input
            type="text"
            className="w-full bg-transparent text-3xl font-bold outline-none placeholder:text-[var(--muted-foreground)]/50"
            placeholder="Note Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="flex items-center gap-2 mt-4">
            {tags.map((t) => (
              <Badge key={t} variant="secondary" size="sm" className="gap-1 bg-white/50 dark:bg-black/20 hover:bg-white/80 dark:hover:bg-black/40">
                {t}
                <button onClick={() => setTags((p) => p.filter((x) => x !== t))} className="hover:text-[var(--destructive)]"><X className="size-2.5" /></button>
              </Badge>
            ))}
            <input
              type="text"
              placeholder={tags.length === 0 ? "Add tags..." : "+ Add"}
              className="bg-transparent text-xs outline-none w-24 placeholder:text-[var(--muted-foreground)]"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTag()}
              onBlur={addTag}
            />
          </div>
        </div>
        <textarea
          className="flex-1 w-full p-6 pt-4 bg-transparent resize-none outline-none leading-relaxed text-[var(--foreground)]"
          placeholder="Start typing..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </motion.div>
    </motion.div>
  )
}
