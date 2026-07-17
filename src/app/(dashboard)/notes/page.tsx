'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, FileText, Pin, Archive, MoreHorizontal } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardBody } from '@/components/ui/card'
import { Dropdown } from '@/components/ui/dropdown'
import { EmptyState } from '@/components/ui/empty-state'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'
import { useAppStore } from '@/providers/app-store-provider'
import { NOTE_COLOR_MAP } from '@/types/note'
import type { Note } from '@/types/note'

const COLOR_DOT: Record<string, string> = {
  default: 'bg-[var(--muted)]',
  red: 'bg-red-400',
  orange: 'bg-orange-400',
  yellow: 'bg-yellow-400',
  green: 'bg-green-400',
  blue: 'bg-blue-400',
  purple: 'bg-purple-400',
  pink: 'bg-pink-400',
}

function NoteCard({ note }: { note: Note }) {
  const { deleteNote, togglePinNote, updateNote } = useAppStore()
  const { toast } = useToast()
  const router = useRouter()
  const preview = note.content.slice(0, 160).replace(/#{1,6}\s/g, '').replace(/\*\*/g, '')

  return (
    <motion.div variants={FADE_IN_UP} whileHover={{ y: -2 }} className="group">
      <Card className={cn('cursor-pointer h-full transition-all', NOTE_COLOR_MAP[note.color as keyof typeof NOTE_COLOR_MAP] ?? NOTE_COLOR_MAP.default)}>
        <CardBody className="flex flex-col gap-2 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-sm line-clamp-1 flex-1">{note.title || 'Untitled'}</h3>
            <div className="flex items-center gap-1 shrink-0">
              {note.isPinned && <Pin className="size-3 text-[var(--primary)]" />}
              <Dropdown
                trigger={<button className="p-1 rounded hover:bg-black/10 text-[var(--muted-foreground)] opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}><MoreHorizontal className="size-3.5" /></button>}
                items={[
                  { value: 'open', label: 'Open note' },
                  { value: 'pin', label: note.isPinned ? 'Unpin' : 'Pin' },
                  { value: 'archive', label: 'Archive' },
                  { separator: true },
                  { value: 'delete', label: 'Delete', destructive: true },
                ]}
                onSelect={(v) => {
                  if (v === 'open') router.push(`/notes/${note.id}`)
                  if (v === 'pin') togglePinNote(note.id)
                  if (v === 'archive') { updateNote(note.id, { isArchived: true }); toast({ title: 'Note archived', variant: 'default' }) }
                  if (v === 'delete') { deleteNote(note.id); toast({ title: 'Note deleted', variant: 'default' }) }
                }}
              />
            </div>
          </div>
          <Link href={`/notes/${note.id}`} className="flex-1">
            {note.content ? (
              <p className="text-xs text-[var(--muted-foreground)] line-clamp-4 leading-relaxed">{preview}</p>
            ) : (
              <p className="text-xs text-[var(--muted-foreground)] italic">Empty note</p>
            )}
          </Link>
          <div className="flex items-center justify-between mt-auto pt-1">
            <div className="flex gap-1 flex-wrap">
              {note.tags.slice(0, 2).map((t) => <Badge key={t} variant="secondary" size="sm">{t}</Badge>)}
            </div>
            <p className="text-[10px] text-[var(--muted-foreground)]">{new Date(note.updatedAt).toLocaleDateString()}</p>
          </div>
        </CardBody>
      </Card>
    </motion.div>
  )
}

export default function NotesPage() {
  const { notes, addNote } = useAppStore()
  const router = useRouter()
  const [search, setSearch] = React.useState('')
  const [filterTag, setFilterTag] = React.useState<string | null>(null)

  const visible = notes.filter((n) => !n.isArchived)
  const pinned = visible.filter((n) => n.isPinned)
  const unpinned = visible.filter((n) => !n.isPinned)

  const allTags = Array.from(new Set(visible.flatMap((n) => n.tags)))

  const filter = (list: Note[]) => list.filter((n) => {
    const matchSearch = !search || n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase())
    const matchTag = !filterTag || n.tags.includes(filterTag)
    return matchSearch && matchTag
  })

  const handleNewNote = () => {
    const note: Note = {
      id: Date.now().toString(),
      title: '',
      content: '',
      tags: [],
      isPinned: false,
      isArchived: false,
      color: 'default',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    addNote(note)
    router.push(`/notes/${note.id}`)
  }

  return (
    <motion.div variants={STAGGER_CHILDREN} initial="initial" animate="animate" className="flex flex-col gap-6">
      <motion.div variants={FADE_IN_UP} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">Notes</h1>
          <p className="text-[var(--muted-foreground)] mt-1">{visible.length} notes</p>
        </div>
        <Button leadingIcon={<Plus className="size-4" />} onClick={handleNewNote}>New Note</Button>
      </motion.div>

      <motion.div variants={FADE_IN_UP} className="flex flex-col sm:flex-row gap-3">
        <Input placeholder="Search notes…" value={search} onChange={(e) => setSearch(e.target.value)} leadingIcon={<Search className="size-4" />} className="sm:max-w-xs" />
        {allTags.length > 0 && (
          <div className="flex gap-1.5 flex-wrap">
            {allTags.map((t) => (
              <button key={t} onClick={() => setFilterTag(filterTag === t ? null : t)}
                className={cn('px-2.5 py-1 text-xs rounded-full border transition-colors', filterTag === t ? 'bg-[var(--primary)] text-white border-[var(--primary)]' : 'border-[var(--border)] hover:border-[var(--primary)]')}>{t}</button>
            ))}
          </div>
        )}
      </motion.div>

      {visible.length === 0 ? (
        <EmptyState icon={<FileText className="size-8" />} title="No notes yet" description="Capture your ideas, thoughts, and knowledge." action={<Button onClick={handleNewNote} leadingIcon={<Plus className="size-4" />}>Create first note</Button>} />
      ) : (
        <>
          {filter(pinned).length > 0 && (
            <motion.div variants={FADE_IN_UP}>
              <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-3 flex items-center gap-1.5"><Pin className="size-3" /> Pinned</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filter(pinned).map((n) => <NoteCard key={n.id} note={n} />)}
              </div>
            </motion.div>
          )}
          {filter(unpinned).length > 0 && (
            <motion.div variants={FADE_IN_UP}>
              {filter(pinned).length > 0 && <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-3">All Notes</p>}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filter(unpinned).map((n) => <NoteCard key={n.id} note={n} />)}
              </div>
            </motion.div>
          )}
        </>
      )}
    </motion.div>
  )
}
