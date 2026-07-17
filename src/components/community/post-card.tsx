'use client'

import * as React from 'react'
import Link from 'next/link'
import { Heart, MessageCircle, Bookmark, Share2, MoreHorizontal, Pencil, Trash2, Flag, X } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import { POST_CATEGORIES } from '@/types/community'
import type { Post } from '@/types/community'

// ─── Helpers ─────────────────────────────────────────────────────────────────

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return `${seconds}s ago`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
  return new Date(dateStr).toLocaleDateString()
}

function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface PostCardProps {
  post: Post
  currentUserId?: string | null
  onLike?: (postId: string) => void
  onBookmark?: (postId: string) => void
  onDelete?: (postId: string) => void
  compact?: boolean
  className?: string
}

// ─── Component ────────────────────────────────────────────────────────────────

export function PostCard({
  post,
  currentUserId,
  onLike,
  onBookmark,
  onDelete,
  compact = false,
  className,
}: PostCardProps) {
  const { toast } = useToast()
  const [liked, setLiked] = React.useState(post.isLiked)
  const [likeCount, setLikeCount] = React.useState(post._count.likes)
  const [bookmarked, setBookmarked] = React.useState(post.isBookmarked)
  const [isLiking, setIsLiking] = React.useState(false)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const menuRef = React.useRef<HTMLDivElement>(null)

  const category = POST_CATEGORIES.find((c) => c.value === post.category)
  const isOwner = currentUserId === post.authorId

  // Close menu on outside click
  React.useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (!currentUserId) {
      toast({ title: 'Sign in to like posts', variant: 'error' })
      return
    }
    if (isLiking) return
    setIsLiking(true)
    const prev = liked
    setLiked(!liked)
    setLikeCount((c) => c + (liked ? -1 : 1))
    try {
      const res = await fetch(`/api/community/posts/${post.id}/like`, { method: 'POST' })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setLiked(data.liked)
      setLikeCount(data.count)
      onLike?.(post.id)
    } catch {
      setLiked(prev)
      setLikeCount((c) => c + (liked ? 1 : -1))
    } finally {
      setIsLiking(false)
    }
  }

  const handleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (!currentUserId) {
      toast({ title: 'Sign in to save posts', variant: 'error' })
      return
    }
    setBookmarked((b) => !b)
    try {
      const res = await fetch(`/api/community/posts/${post.id}/bookmark`, { method: 'POST' })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setBookmarked(data.bookmarked)
      onBookmark?.(post.id)
    } catch {
      setBookmarked((b) => !b)
    }
  }

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault()
    await navigator.clipboard.writeText(`${window.location.origin}/community/${post.id}`)
    toast({ title: 'Link copied!', variant: 'success' })
  }

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (!confirm('Delete this post?')) return
    try {
      const res = await fetch(`/api/community/posts/${post.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      onDelete?.(post.id)
      toast({ title: 'Post deleted', variant: 'success' })
    } catch {
      toast({ title: 'Failed to delete post', variant: 'error' })
    }
  }

  return (
    <article
      className={cn(
        'group relative bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)]',
        'hover:border-[var(--ring)]/30 transition-all duration-[var(--duration-normal)]',
        'hover:shadow-lg hover:shadow-black/5',
        className
      )}
    >
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3 relative z-10">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href={`/profile/${post.author.id}`}
              onClick={(e) => e.stopPropagation()}
              className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] rounded-full"
            >
              <Avatar
                src={post.author.avatarUrl ?? undefined}
                fallback={post.author.name}
                size="sm"
              />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Link
                  href={`/profile/${post.author.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="font-semibold text-sm text-[var(--foreground)] hover:text-[var(--primary)] transition-colors truncate"
                >
                  {post.author.name}
                </Link>
                {post.author.level > 1 && (
                  <span className="text-xs font-medium text-[var(--muted-foreground)] shrink-0">
                    Lv.{post.author.level}
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--muted-foreground)] truncate">
                {post.author.headline ?? ''} · {timeAgo(post.createdAt)}
                {post.isEdited && ' · edited'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {category && (
              <Badge variant="secondary" size="sm">
                {category.emoji} {category.label}
              </Badge>
            )}
            <div className="relative" ref={menuRef}>
              <button
                onClick={(e) => { e.preventDefault(); setMenuOpen((o) => !o) }}
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-[var(--radius-md)] hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-all"
                aria-label="Post options"
              >
                <MoreHorizontal className="size-4" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-8 z-50 min-w-[160px] bg-[var(--popover)] border border-[var(--border)] rounded-[var(--radius-lg)] shadow-lg py-1 text-sm">
                  {isOwner ? (
                    <>
                      <Link
                        href={`/community/${post.id}/edit`}
                        className="flex items-center gap-2 px-3 py-2 text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors"
                        onClick={() => setMenuOpen(false)}
                      >
                        <Pencil className="size-3.5" /> Edit post
                      </Link>
                      <button
                        onClick={(e) => { setMenuOpen(false); handleDelete(e) }}
                        className="flex items-center gap-2 w-full px-3 py-2 text-[var(--destructive)] hover:bg-[var(--destructive)]/10 transition-colors"
                      >
                        <Trash2 className="size-3.5" /> Delete post
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={(e) => { e.preventDefault(); setMenuOpen(false); toast({ title: 'Report submitted', variant: 'success' }) }}
                      className="flex items-center gap-2 w-full px-3 py-2 text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors"
                    >
                      <Flag className="size-3.5" /> Report post
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        {post.title ? (
          <h2 className="font-bold text-base text-[var(--foreground)] mb-2 leading-snug">
            <Link
              href={`/community/${post.id}`}
              className="hover:text-[var(--primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] after:absolute after:inset-0 after:z-0"
            >
              {post.title}
            </Link>
          </h2>
        ) : (
          <Link
            href={`/community/${post.id}`}
            className="absolute inset-0 z-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] rounded-[var(--radius-xl)]"
            aria-label="View post details"
          />
        )}
        <p
          className={cn(
            'text-sm text-[var(--foreground)]/80 leading-relaxed',
            compact ? 'line-clamp-3' : 'line-clamp-6'
          )}
        >
          {post.content}
        </p>

        {/* Image */}
        {post.imageUrl && (
          <div className="mt-3 rounded-[var(--radius-lg)] overflow-hidden border border-[var(--border)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.imageUrl}
              alt="Post image"
              className="w-full h-48 object-cover"
              loading="lazy"
            />
          </div>
        )}

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {post.tags.slice(0, 5).map((tag) => {
              const isStatusTag = tag === 'open' || tag === 'solved'
              return (
                <span
                  key={tag}
                  className={cn(
                    "text-xs px-2 py-0.5 rounded-[var(--radius-full)] font-medium",
                    tag === 'open' ? 'text-orange-600 bg-orange-600/10 border border-orange-600/20' :
                    tag === 'solved' ? 'text-green-600 bg-green-600/10 border border-green-600/20' :
                    'text-[var(--primary)] bg-[var(--primary)]/10'
                  )}
                >
                  #{tag}
                </span>
              )
            })}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 px-5 pb-4 pt-1 border-t border-[var(--border)]/60 mt-1 relative z-10">
        <button
          onClick={handleLike}
          className={cn(
            'flex items-center gap-1.5 px-2.5 py-1.5 rounded-[var(--radius-md)] text-xs font-medium transition-all',
            liked
              ? 'text-red-500 bg-red-500/10 hover:bg-red-500/20'
              : 'text-[var(--muted-foreground)] hover:text-red-500 hover:bg-red-500/10'
          )}
          aria-label={liked ? 'Unlike' : 'Like'}
        >
          <Heart className={cn('size-4', liked && 'fill-current')} />
          <span>{formatCount(likeCount)}</span>
        </button>

        <Link
          href={`/community/${post.id}`}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[var(--radius-md)] text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] transition-all"
        >
          <MessageCircle className="size-4" />
          <span>{formatCount(post._count.comments)}</span>
        </Link>

        <button
          onClick={handleBookmark}
          className={cn(
            'flex items-center gap-1.5 px-2.5 py-1.5 rounded-[var(--radius-md)] text-xs font-medium transition-all',
            bookmarked
              ? 'text-[var(--primary)] bg-[var(--primary)]/10 hover:bg-[var(--primary)]/20'
              : 'text-[var(--muted-foreground)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10'
          )}
          aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark'}
        >
          <Bookmark className={cn('size-4', bookmarked && 'fill-current')} />
        </button>

        <button
          onClick={handleShare}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[var(--radius-md)] text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] transition-all"
          aria-label="Share post"
        >
          <Share2 className="size-4" />
        </button>

        <div className="ml-auto text-xs text-[var(--muted-foreground)]">
          {formatCount(post.viewCount)} views
        </div>
      </div>
    </article>
  )
}
