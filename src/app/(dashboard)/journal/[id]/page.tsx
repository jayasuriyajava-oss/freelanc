'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Save, Pencil, Trash2, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'
import { useAppStore } from '@/providers/app-store-provider'
import { MOOD_CONFIG } from '@/types/journal'
import type { JournalEntry, MoodLevel } from '@/types/journal'

export default function JournalEntryPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { journal, upsertJournalEntry, deleteJournalEntry } = useAppStore()
  const { toast } = useToast()

  const entry = journal.find((e) => e.id === params.id)
  const [isEditing, setIsEditing] = React.useState(!entry?.content)
  const [content, setContent] = React.useState(entry?.content ?? '')
  const [mood, setMood] = React.useState<MoodLevel | undefined>(entry?.mood ? (entry.mood as { level: MoodLevel }).level : undefined)
  const [gratitude, setGratitude] = React.useState<string[]>(entry?.gratitude ?? [])
  const [tags, setTags] = React.useState<string[]>(entry?.tags ?? [])
  const [tagInput, setTagInput] = React.useState('')

  if (!entry) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-[var(--muted-foreground)]">Journal entry not found.</p>
        <Link href="/journal"><Button variant="ghost">Back to Journal</Button></Link>
      </div>
    )
  }

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length

  const handleSave = () => {
    upsertJournalEntry({
      ...entry,
      content,
      mood: mood ? MOOD_CONFIG[mood] : undefined,
      gratitude: gratitude.filter(Boolean),
      tags,
      wordCount,
      updatedAt: new Date().toISOString(),
    })
    toast({ title: 'Entry updated ✍️', variant: 'success' })
    setIsEditing(false)
  }

  const handleDelete = () => {
    deleteJournalEntry(entry.id)
    toast({ title: 'Entry deleted', variant: 'default' })
    router.push('/journal')
  }

  const addTag = () => {
    const t = tagInput.trim().toLowerCase()
    if (t && !tags.includes(t)) setTags((prev) => [...prev, t])
    setTagInput('')
  }

  const entryMood = mood ? MOOD_CONFIG[mood] : undefined

  return (
    <motion.div variants={STAGGER_CHILDREN} initial="initial" animate="animate" className="max-w-3xl mx-auto flex flex-col gap-6">
      {/* Header */}
      <motion.div variants={FADE_IN_UP} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/journal"><button className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--muted)] transition-colors"><ArrowLeft className="size-4" /></button></Link>
          <div>
            <h1 className="text-xl font-bold">
              {new Date(entry.date + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </h1>
            <p className="text-xs text-[var(--muted-foreground)]">{wordCount} words</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isEditing
            ? <Button variant="outline" size="md" leadingIcon={<Pencil className="size-3.5" />} onClick={() => setIsEditing(true)}>Edit</Button>
            : <Button size="md" leadingIcon={<Save className="size-3.5" />} onClick={handleSave}>Save</Button>
          }
          <button onClick={handleDelete} className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--destructive)]/10 text-[var(--muted-foreground)] hover:text-[var(--destructive)] transition-colors">
            <Trash2 className="size-4" />
          </button>
        </div>
      </motion.div>

      {/* Mood */}
      {isEditing ? (
        <motion.div variants={FADE_IN_UP} className="flex gap-2">
          {(Object.entries(MOOD_CONFIG) as [string, typeof MOOD_CONFIG[1]][]).map(([lvl, m]) => (
            <button key={lvl} onClick={() => setMood(mood === Number(lvl) ? undefined : Number(lvl) as MoodLevel)}
              className={cn('flex-1 flex flex-col items-center gap-1 p-2 rounded-[var(--radius-lg)] border-2 transition-all hover:scale-105',
                mood === Number(lvl) ? 'border-[var(--primary)] bg-[var(--primary)]/10' : 'border-[var(--border)]')}>
              <span className="text-xl">{m.emoji}</span>
              <span className="text-[9px] capitalize text-[var(--muted-foreground)]">{m.label}</span>
            </button>
          ))}
        </motion.div>
      ) : entryMood && (
        <motion.div variants={FADE_IN_UP} className="flex items-center gap-2 p-3 bg-[var(--muted)]/50 rounded-[var(--radius-lg)] w-fit">
          <span className="text-2xl">{entryMood.emoji}</span>
          <span className="text-sm capitalize text-[var(--muted-foreground)]">Feeling {entryMood.label}</span>
        </motion.div>
      )}

      {/* Content */}
      <motion.div variants={FADE_IN_UP}>
        {isEditing ? (
          <textarea
            className="w-full min-h-[300px] p-4 bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] text-sm leading-relaxed outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 resize-none"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your thoughts…"
          />
        ) : (
          <div className="prose prose-sm max-w-none text-[var(--foreground)] leading-relaxed whitespace-pre-wrap p-4 bg-[var(--card)] rounded-[var(--radius-xl)] border border-[var(--border)] min-h-[100px]">
            {content || <span className="text-[var(--muted-foreground)] italic">No content. Click Edit to write.</span>}
          </div>
        )}
      </motion.div>

      {/* Gratitude */}
      {(gratitude.length > 0 || isEditing) && (
        <motion.div variants={FADE_IN_UP} className="flex flex-col gap-2">
          <p className="text-sm font-medium">Gratitude</p>
          {isEditing ? (
            <>
              {gratitude.map((g, i) => (
                <Input key={i} placeholder="I'm grateful for…" value={g} onChange={(e) => { const n = [...gratitude]; n[i] = e.target.value; setGratitude(n) }} />
              ))}
              {gratitude.length < 5 && <button onClick={() => setGratitude((p) => [...p, ''])} className="text-xs text-[var(--primary)] hover:underline w-fit">+ Add another</button>}
            </>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {gratitude.filter(Boolean).map((g, i) => (
                <li key={i} className="flex items-center gap-2 text-sm"><span className="text-[var(--success)]">✓</span>{g}</li>
              ))}
            </ul>
          )}
        </motion.div>
      )}

      {/* Tags */}
      {(tags.length > 0 || isEditing) && (
        <motion.div variants={FADE_IN_UP} className="flex flex-col gap-2">
          <p className="text-sm font-medium">Tags</p>
          {isEditing && (
            <div className="flex gap-2">
              <Input placeholder="Add tag…" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addTag()} className="max-w-[180px]" />
              <Button variant="outline" size="md" onClick={addTag}>Add</Button>
            </div>
          )}
          <div className="flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <Badge key={t} variant="secondary" size="sm" className="gap-1">
                {t}
                {isEditing && <button onClick={() => setTags((p) => p.filter((x) => x !== t))} className="hover:text-[var(--destructive)]"><X className="size-2.5" /></button>}
              </Badge>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
