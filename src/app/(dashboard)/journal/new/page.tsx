'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Save, Sparkles, X, Plus } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardBody } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'
import { useAppStore } from '@/providers/app-store-provider'
import { MOOD_CONFIG } from '@/types/journal'
import type { JournalEntry, MoodLevel } from '@/types/journal'

const AI_PROMPTS = [
  'What made you smile today?',
  'What was your biggest challenge, and how did you handle it?',
  'What are you grateful for right now?',
  'What did you learn today?',
  'What would you do differently if you could redo today?',
  'How did you take care of yourself today?',
  'What energized you most today?',
]

export default function NewJournalPage() {
  const router = useRouter()
  const { upsertJournalEntry, journal } = useAppStore()
  const { toast } = useToast()

  const today = new Date().toISOString().split('T')[0]
  const existing = journal.find((e) => e.date === today)

  const [content, setContent] = React.useState(existing?.content ?? '')
  const [mood, setMood] = React.useState<MoodLevel | undefined>(existing?.mood ? (existing.mood as { level: MoodLevel }).level : undefined)
  const [gratitude, setGratitude] = React.useState<string[]>(existing?.gratitude ?? [''])
  const [tags, setTags] = React.useState<string[]>(existing?.tags ?? [])
  const [tagInput, setTagInput] = React.useState('')
  const [isSaving, setIsSaving] = React.useState(false)
  const [prompt, setPrompt] = React.useState(() => AI_PROMPTS[Math.floor(Math.random() * AI_PROMPTS.length)])
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length

  const handleSave = async () => {
    setIsSaving(true)
    const entry: JournalEntry = {
      id: existing?.id ?? Date.now().toString(),
      date: today,
      content,
      mood: mood ? MOOD_CONFIG[mood] : undefined,
      gratitude: gratitude.filter(Boolean),
      tags,
      wordCount,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    upsertJournalEntry(entry)
    toast({ title: 'Journal entry saved ✍️', variant: 'success' })
    setIsSaving(false)
    router.push(`/journal/${entry.id}`)
  }

  const addTag = () => {
    const t = tagInput.trim().toLowerCase()
    if (t && !tags.includes(t)) setTags((prev) => [...prev, t])
    setTagInput('')
  }

  const updateGratitude = (i: number, val: string) => {
    const next = [...gratitude]
    next[i] = val
    setGratitude(next)
  }

  return (
    <motion.div variants={STAGGER_CHILDREN} initial="initial" animate="animate" className="max-w-3xl mx-auto flex flex-col gap-6">
      <motion.div variants={FADE_IN_UP} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/journal"><button className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--muted)] transition-colors"><ArrowLeft className="size-4" /></button></Link>
          <div>
            <h1 className="text-2xl font-bold">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</h1>
            <p className="text-xs text-[var(--muted-foreground)]">{wordCount} words</p>
          </div>
        </div>
        <Button onClick={handleSave} disabled={isSaving} leadingIcon={<Save className="size-4" />}>
          {isSaving ? 'Saving…' : 'Save Entry'}
        </Button>
      </motion.div>

      {/* AI Writing Prompt */}
      <motion.div variants={FADE_IN_UP} className="flex items-start gap-3 p-3 rounded-[var(--radius-xl)] bg-[var(--primary)]/5 border border-[var(--primary)]/20">
        <Sparkles className="size-4 text-[var(--primary)] mt-0.5 shrink-0" />
        <div className="flex-1">
          <p className="text-xs font-semibold text-[var(--primary)] mb-0.5">Today's Prompt</p>
          <p className="text-sm text-[var(--foreground)]">{prompt}</p>
        </div>
        <button onClick={() => setPrompt(AI_PROMPTS[Math.floor(Math.random() * AI_PROMPTS.length)])} className="p-1 rounded hover:bg-[var(--muted)] text-[var(--muted-foreground)] text-xs">↻</button>
      </motion.div>

      {/* Mood selector */}
      <motion.div variants={FADE_IN_UP} className="flex flex-col gap-2">
        <p className="text-sm font-medium">How are you feeling?</p>
        <div className="flex gap-2">
          {(Object.entries(MOOD_CONFIG) as [string, typeof MOOD_CONFIG[1]][]).map(([lvl, m]) => (
            <button
              key={lvl}
              onClick={() => setMood(mood === Number(lvl) ? undefined : Number(lvl) as MoodLevel)}
              title={m.label}
              className={cn(
                'flex flex-col items-center gap-1 p-2.5 rounded-[var(--radius-lg)] border-2 transition-all hover:scale-105 flex-1',
                mood === Number(lvl) ? 'border-[var(--primary)] bg-[var(--primary)]/10' : 'border-[var(--border)]'
              )}
            >
              <span className="text-2xl">{m.emoji}</span>
              <span className="text-[10px] capitalize text-[var(--muted-foreground)]">{m.label}</span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Main content area */}
      <motion.div variants={FADE_IN_UP}>
        <textarea
          className="w-full min-h-[280px] p-4 bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] text-sm leading-relaxed outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 resize-none transition-all"
          placeholder="Start writing your thoughts for today…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </motion.div>

      {/* Gratitude */}
      <motion.div variants={FADE_IN_UP} className="flex flex-col gap-2">
        <p className="text-sm font-medium">Gratitude <span className="text-[var(--muted-foreground)] font-normal">(3 things)</span></p>
        {gratitude.map((g, i) => (
          <Input
            key={i}
            placeholder={`I'm grateful for…`}
            value={g}
            onChange={(e) => updateGratitude(i, e.target.value)}
          />
        ))}
        {gratitude.length < 5 && (
          <button onClick={() => setGratitude((prev) => [...prev, ''])} className="text-xs text-[var(--primary)] hover:underline w-fit">+ Add another</button>
        )}
      </motion.div>

      {/* Tags */}
      <motion.div variants={FADE_IN_UP} className="flex flex-col gap-2">
        <p className="text-sm font-medium">Tags</p>
        <div className="flex gap-2">
          <Input placeholder="Add tag…" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addTag()} className="max-w-[200px]" />
          <Button variant="outline" size="md" onClick={addTag}>Add</Button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <Badge key={t} variant="secondary" size="sm" className="gap-1">
                {t}
                <button onClick={() => setTags((prev) => prev.filter((x) => x !== t))} className="ml-0.5 hover:text-[var(--destructive)]"><X className="size-2.5" /></button>
              </Badge>
            ))}
          </div>
        )}
      </motion.div>

      <motion.div variants={FADE_IN_UP} className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving || !content.trim()} leadingIcon={<Save className="size-4" />} size="lg">
          {isSaving ? 'Saving…' : 'Save Entry'}
        </Button>
      </motion.div>
    </motion.div>
  )
}
