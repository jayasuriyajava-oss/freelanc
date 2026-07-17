'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Plus, BookOpen, Search, ChevronLeft, ChevronRight, Pencil } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardBody } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'
import { useAppStore } from '@/providers/app-store-provider'
import { MOOD_CONFIG } from '@/types/journal'
import type { MoodLevel } from '@/types/journal'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

export default function JournalPage() {
  const { journal } = useAppStore()
  const [search, setSearch] = React.useState('')
  const today = new Date()
  const [viewDate, setViewDate] = React.useState({ year: today.getFullYear(), month: today.getMonth() })

  const entries = [...journal].sort((a, b) => b.date.localeCompare(a.date))

  const filtered = entries.filter((e) => {
    const matchesSearch = !search ||
      e.content.toLowerCase().includes(search.toLowerCase()) ||
      e.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
    return matchesSearch
  })

  const prevMonth = () => setViewDate((v) => v.month === 0 ? { year: v.year - 1, month: 11 } : { ...v, month: v.month - 1 })
  const nextMonth = () => setViewDate((v) => v.month === 11 ? { year: v.year + 1, month: 0 } : { ...v, month: v.month + 1 })

  const todayStr = today.toISOString().split('T')[0]
  const hasTodayEntry = entries.some((e) => e.date === todayStr && e.content.length > 0)

  return (
    <motion.div variants={STAGGER_CHILDREN} initial="initial" animate="animate" className="flex flex-col gap-6 max-w-4xl">
      {/* Header */}
      <motion.div variants={FADE_IN_UP} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">Journal</h1>
          <p className="text-[var(--muted-foreground)] mt-1">{entries.filter((e) => e.content.length > 0).length} entries · reflect, grow, remember.</p>
        </div>
        <Link href={hasTodayEntry ? `/journal/${entries.find((e) => e.date === todayStr)?.id ?? 'new'}` : '/journal/new'}>
          <Button leadingIcon={<Pencil className="size-4" />}>{hasTodayEntry ? "Today's Entry" : "Write Today"}</Button>
        </Link>
      </motion.div>

      {/* Month navigator */}
      <motion.div variants={FADE_IN_UP} className="flex items-center gap-3">
        <button onClick={prevMonth} className="p-1.5 rounded-[var(--radius-md)] hover:bg-[var(--muted)] transition-colors"><ChevronLeft className="size-4" /></button>
        <p className="text-sm font-semibold min-w-[130px] text-center">{MONTHS[viewDate.month]} {viewDate.year}</p>
        <button onClick={nextMonth} className="p-1.5 rounded-[var(--radius-md)] hover:bg-[var(--muted)] transition-colors"><ChevronRight className="size-4" /></button>
      </motion.div>

      {/* Search */}
      <motion.div variants={FADE_IN_UP}>
        <Input placeholder="Search journal…" value={search} onChange={(e) => setSearch(e.target.value)} leadingIcon={<Search className="size-4" />} className="max-w-xs" />
      </motion.div>

      {/* Entry list */}
      {filtered.length === 0 ? (
        <EmptyState icon={<BookOpen className="size-8" />} title="No entries found" description={search ? `No entries match "${search}"` : 'Start writing to track your journey.'} action={!search && <Link href="/journal/new"><Button leadingIcon={<Plus className="size-4" />}>Write first entry</Button></Link>} />
      ) : (
        <motion.div variants={STAGGER_CHILDREN} className="flex flex-col gap-3">
          {filtered.map((entry) => {
            const mood = entry.mood as { level: MoodLevel; emoji: string; label: string } | undefined
            const preview = entry.content.slice(0, 200).replace(/#{1,6}\s/g, '').replace(/\*\*/g, '')
            return (
              <motion.div key={entry.id} variants={FADE_IN_UP}>
                <Link href={`/journal/${entry.id}`}>
                  <Card isHoverable className="group cursor-pointer">
                    <CardBody>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-xs font-semibold text-[var(--muted-foreground)]">
                              {new Date(entry.date + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                            {mood && <span title={mood.label} className="text-lg">{mood.emoji}</span>}
                            {entry.date === todayStr && <Badge variant="primary" size="sm">Today</Badge>}
                          </div>
                          {entry.content.length > 0
                            ? <p className="text-sm text-[var(--foreground)] line-clamp-3 leading-relaxed">{preview}{entry.content.length > 200 ? '…' : ''}</p>
                            : <p className="text-sm text-[var(--muted-foreground)] italic">No content yet — tap to write.</p>
                          }
                          {entry.tags.length > 0 && (
                            <div className="flex gap-1.5 mt-2">
                              {entry.tags.map((t) => <Badge key={t} variant="secondary" size="sm">{t}</Badge>)}
                            </div>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-xs text-[var(--muted-foreground)]">{entry.wordCount} words</p>
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                </Link>
              </motion.div>
            )
          })}
        </motion.div>
      )}
    </motion.div>
  )
}
