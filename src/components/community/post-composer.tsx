'use client'

import * as React from 'react'
import { Image as ImageIcon, Hash, Send, X, Loader2 } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Dropdown } from '@/components/ui/dropdown'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import { POST_CATEGORIES } from '@/types/community'
import type { PostCategory, Post } from '@/types/community'
import type { UserProfile } from '@/types/layout'

interface PostComposerProps {
  user: UserProfile
  onPostCreated?: (post: Post) => void
  className?: string
}

export function PostComposer({ user, onPostCreated, className }: PostComposerProps) {
  const { toast } = useToast()
  
  const [content, setContent] = React.useState('')
  const [title, setTitle] = React.useState('')
  const [category, setCategory] = React.useState<PostCategory>('general')
  const [tags, setTags] = React.useState<string[]>([])
  const [tagInput, setTagInput] = React.useState('')
  const [imageUrl, setImageUrl] = React.useState('')
  
  const [isExpanded, setIsExpanded] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [showImageInput, setShowImageInput] = React.useState(false)

  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      const newTag = tagInput.trim().toLowerCase().replace(/[^a-z0-9-]/g, '')
      if (newTag && !tags.includes(newTag) && tags.length < 5) {
        setTags([...tags, newTag])
      }
      setTagInput('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove))
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!content.trim()) return

    setIsSubmitting(true)
    try {
      const res = await fetch('/api/community/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim() || undefined,
          content: content.trim(),
          category,
          tags,
          imageUrl: imageUrl.trim() || undefined,
        }),
      })

      if (!res.ok) throw new Error()
      
      const newPost = await res.json()
      onPostCreated?.(newPost)
      
      // Reset form
      setContent('')
      setTitle('')
      setCategory('general')
      setTags([])
      setTagInput('')
      setImageUrl('')
      setIsExpanded(false)
      setShowImageInput(false)
      toast({ title: 'Post created!', variant: 'success' })
    } catch {
      toast({ title: 'Failed to create post', variant: 'error' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const categoryOptions = POST_CATEGORIES.map((c) => ({
    label: `${c.emoji} ${c.label}`,
    value: c.value,
  }))

  const selectedCategory = POST_CATEGORIES.find((c) => c.value === category)

  return (
    <div className={cn('bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] p-4 transition-all shadow-sm', className)}>
      <div className="flex gap-4">
        <Avatar src={user.avatar ?? undefined} fallback={user.name ?? 'User'} size="md" className="shrink-0 hidden sm:block" />
        
        <div className="flex-1 min-w-0 flex flex-col gap-3">
          {isExpanded && (
            <Input
              placeholder="Title (optional)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="font-medium text-lg border-transparent px-0 bg-transparent focus-visible:ring-0 focus-visible:border-transparent placeholder:text-[var(--muted-foreground)]/50"
            />
          )}

          <Textarea
            ref={textareaRef}
            placeholder={isExpanded ? "What do you want to talk about?" : "Share something with the community..."}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setIsExpanded(true)}
            className={cn(
              "resize-none border-transparent px-0 bg-transparent focus-visible:ring-0 focus-visible:border-transparent pb-0",
              !isExpanded && "min-h-[40px] py-2",
              isExpanded && "min-h-[80px]"
            )}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                handleSubmit()
              }
            }}
          />

          {isExpanded && (
            <div className="flex flex-col gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
              {/* Image Input */}
              {showImageInput && (
                <div className="flex gap-2">
                  <Input
                    placeholder="Image URL (e.g., https://...)"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="flex-1 text-sm"
                    autoFocus
                  />
                  <Button variant="ghost" size="sm" onClick={() => { setShowImageInput(false); setImageUrl('') }}>
                    <X className="size-4" />
                  </Button>
                </div>
              )}

              {imageUrl && (
                <div className="relative rounded-[var(--radius-lg)] overflow-hidden border border-[var(--border)] group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imageUrl} alt="Preview" className="w-full max-h-64 object-cover" />
                  <button
                    onClick={() => { setShowImageInput(false); setImageUrl('') }}
                    className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              )}

              {/* Tags Area */}
              <div className="flex flex-wrap items-center gap-2">
                {tags.map((tag) => (
                  <span key={tag} className="flex items-center gap-1 text-xs text-[var(--primary)] bg-[var(--primary)]/10 pl-2 pr-1 py-1 rounded-[var(--radius-full)] font-medium">
                    #{tag}
                    <button onClick={() => removeTag(tag)} className="p-0.5 hover:bg-black/10 rounded-full transition-colors"><X className="size-3" /></button>
                  </span>
                ))}
                {tags.length < 5 && (
                  <div className="flex items-center gap-1 relative text-[var(--muted-foreground)] focus-within:text-[var(--foreground)] transition-colors">
                    <Hash className="size-3.5 absolute left-2" />
                    <input
                      type="text"
                      placeholder="Add tag"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={handleAddTag}
                      className="text-xs bg-[var(--muted)] border-none rounded-[var(--radius-full)] pl-6 pr-3 py-1 w-24 focus:w-32 focus:outline-none focus:ring-1 focus:ring-[var(--ring)] transition-all"
                    />
                  </div>
                )}
              </div>

              {/* Toolbar */}
              <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
                <div className="flex items-center gap-1">
                  <Dropdown
                    trigger={
                      <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-[var(--muted-foreground)]">
                        {selectedCategory ? (
                          <><span>{selectedCategory.emoji}</span> <span>{selectedCategory.label}</span></>
                        ) : (
                          'Category'
                        )}
                      </Button>
                    }
                    items={categoryOptions}
                    value={category}
                    onSelect={(val) => setCategory(val as PostCategory)}
                  />

                  <Button
                    variant="ghost"
                    size="sm"
                    className="size-8 p-0 flex items-center justify-center text-[var(--muted-foreground)]"
                    onClick={() => setShowImageInput(true)}
                    title="Add Image URL"
                  >
                    <ImageIcon className="size-4" />
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 text-[var(--muted-foreground)]"
                    onClick={() => { setIsExpanded(false); setContent(''); setTitle(''); setTags([]); setImageUrl('') }}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    className="h-8 px-4 gap-1.5"
                    disabled={!content.trim() || isSubmitting}
                    onClick={handleSubmit}
                  >
                    {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-3.5" />}
                    Post
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
