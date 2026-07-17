'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Plus, Library, Search, Link as LinkIcon, FileText, Globe, Star, MoreVertical, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardBody } from '@/components/ui/card'
import { Modal } from '@/components/ui/modal'
import { Dropdown } from '@/components/ui/dropdown'
import { EmptyState } from '@/components/ui/empty-state'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'
import { useAppStore } from '@/providers/app-store-provider'
import { KNOWLEDGE_TYPE_ICON } from '@/types/knowledge'
import type { KnowledgeItem, KnowledgeItemType } from '@/types/knowledge'

function KnowledgeCard({ item }: { item: KnowledgeItem }) {
  const { toggleFavorite, deleteKnowledgeItem } = useAppStore()
  const { toast } = useToast()

  return (
    <motion.div variants={FADE_IN_UP}>
      <Card isHoverable className="h-full flex flex-col group">
        <CardBody className="p-4 flex flex-col h-full gap-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xl" title={item.type}>{KNOWLEDGE_TYPE_ICON[item.type]}</span>
              <h3 className="font-semibold text-sm line-clamp-1">{item.title}</h3>
            </div>
            <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => toggleFavorite(item.id)} className={cn('p-1 rounded hover:bg-[var(--muted)]', item.isFavorited ? 'text-yellow-500' : 'text-[var(--muted-foreground)]')}>
                <Star className="size-4" fill={item.isFavorited ? 'currentColor' : 'none'} />
              </button>
              <Dropdown
                trigger={<button className="p-1 rounded hover:bg-[var(--muted)] text-[var(--muted-foreground)]"><MoreVertical className="size-4" /></button>}
                items={[
                  { value: 'delete', label: 'Delete item', destructive: true },
                ]}
                onSelect={(v) => { if (v === 'delete') { deleteKnowledgeItem(item.id); toast({ title: 'Item deleted' }) } }}
              />
            </div>
          </div>
          
          <p className="text-xs text-[var(--muted-foreground)] line-clamp-3 flex-1">{item.content}</p>

          {item.url && (
            <a href={item.url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-[var(--primary)] hover:underline mt-auto pt-2 w-fit">
              <ExternalLink className="size-3" /> Visit link
            </a>
          )}
          
          <div className="flex items-center gap-1.5 flex-wrap mt-2 pt-2 border-t border-[var(--border)]">
            {item.tags.map((t) => <Badge key={t} variant="outline" size="sm" className="text-[10px] px-1.5 py-0">{t}</Badge>)}
          </div>
        </CardBody>
      </Card>
    </motion.div>
  )
}

export default function KnowledgePage() {
  const { knowledge, addKnowledgeItem } = useAppStore()
  const { toast } = useToast()
  const [search, setSearch] = React.useState('')
  const [filterType, setFilterType] = React.useState<KnowledgeItemType | 'all'>('all')
  const [showNew, setShowNew] = React.useState(false)

  // New Item State
  const [title, setTitle] = React.useState('')
  const [content, setContent] = React.useState('')
  const [url, setUrl] = React.useState('')
  const [type, setType] = React.useState<KnowledgeItemType>('article')
  const [tagsStr, setTagsStr] = React.useState('')

  const filtered = knowledge.filter((k) => {
    const matchType = filterType === 'all' || k.type === filterType
    const matchSearch = !search || k.title.toLowerCase().includes(search.toLowerCase()) || k.content.toLowerCase().includes(search.toLowerCase()) || k.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
    return matchType && matchSearch
  })

  const handleCreate = () => {
    if (!title) return
    const item: KnowledgeItem = {
      id: Date.now().toString(),
      title, content, url: url || undefined, type,
      tags: tagsStr.split(',').map((t) => t.trim()).filter(Boolean),
      isFavorited: false,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    }
    addKnowledgeItem(item)
    toast({ title: 'Knowledge item added', variant: 'success' })
    setShowNew(false)
    setTitle(''); setContent(''); setUrl(''); setTagsStr('')
  }

  return (
    <motion.div variants={STAGGER_CHILDREN} initial="initial" animate="animate" className="flex flex-col gap-6">
      <motion.div variants={FADE_IN_UP} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">Knowledge Base</h1>
          <p className="text-[var(--muted-foreground)] mt-1">Your personal second brain and resource library.</p>
        </div>
        <Button leadingIcon={<Plus className="size-4" />} onClick={() => setShowNew(true)}>Add Resource</Button>
      </motion.div>

      <motion.div variants={FADE_IN_UP} className="flex flex-col sm:flex-row gap-3">
        <Input placeholder="Search knowledge base…" value={search} onChange={(e) => setSearch(e.target.value)} leadingIcon={<Search className="size-4" />} className="sm:max-w-xs" />
        <div className="flex gap-1.5 p-1 bg-[var(--muted)]/50 rounded-[var(--radius-lg)] w-fit">
          <button onClick={() => setFilterType('all')} className={cn('px-3 py-1.5 text-xs font-medium rounded-[var(--radius-md)] transition-all', filterType === 'all' ? 'bg-[var(--card)] shadow-sm' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]')}>All</button>
          {(['article', 'link', 'note', 'resource'] as KnowledgeItemType[]).map((t) => (
            <button key={t} onClick={() => setFilterType(t)} className={cn('px-3 py-1.5 text-xs font-medium rounded-[var(--radius-md)] transition-all capitalize', filterType === t ? 'bg-[var(--card)] shadow-sm' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]')}>
              {t}
            </button>
          ))}
        </div>
      </motion.div>

      {filtered.length === 0 ? (
        <EmptyState icon={<Library className="size-8" />} title="Library empty" description="Save articles, links, and notes to build your knowledge base." action={<Button onClick={() => setShowNew(true)} leadingIcon={<Plus className="size-4" />}>Add first item</Button>} />
      ) : (
        <motion.div variants={STAGGER_CHILDREN} className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((k) => <KnowledgeCard key={k.id} item={k} />)}
        </motion.div>
      )}

      <Modal open={showNew} onClose={() => setShowNew(false)} title="Add Resource">
        <div className="flex flex-col gap-4 mt-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Type</label>
            <div className="grid grid-cols-4 gap-2">
              {(Object.keys(KNOWLEDGE_TYPE_ICON) as KnowledgeItemType[]).map((t) => (
                <button key={t} onClick={() => setType(t)} className={cn('flex flex-col items-center gap-1 p-2 rounded-[var(--radius-md)] border-2 transition-colors', type === t ? 'border-[var(--primary)] bg-[var(--primary)]/5' : 'border-[var(--border)]')}>
                  <span className="text-xl">{KNOWLEDGE_TYPE_ICON[t]}</span>
                  <span className="text-[10px] capitalize font-medium">{t}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Title *</label>
            <Input placeholder="Resource title..." value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">URL (optional)</label>
            <Input placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Description / Summary</label>
            <textarea className="px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-[var(--radius-md)] text-sm outline-none focus:border-[var(--primary)] min-h-[80px] resize-none" value={content} onChange={(e) => setContent(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Tags (comma-separated)</label>
            <Input placeholder="react, design, productivity..." value={tagsStr} onChange={(e) => setTagsStr(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border)]">
            <Button variant="ghost" onClick={() => setShowNew(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!title}>Save Resource</Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  )
}
