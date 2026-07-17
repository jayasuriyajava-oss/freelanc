'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Heart, MessageCircle, Send, Loader2 } from 'lucide-react'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import type { PostComment } from '@/types/community'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return `${seconds}s ago`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
  return new Date(dateStr).toLocaleDateString()
}

// ─── Comment Item Component ───────────────────────────────────────────────────

interface CommentItemProps {
  comment: PostComment
  postId: string
  currentUserId: string | null
  onReply: (parentId: string, content: string) => Promise<PostComment | null>
}

function CommentItem({ comment, postId, currentUserId, onReply }: CommentItemProps) {
  const { toast } = useToast()
  const [liked, setLiked] = React.useState(comment.isLiked)
  const [likeCount, setLikeCount] = React.useState(comment._count.likes)
  const [isLiking, setIsLiking] = React.useState(false)
  const [showReplyForm, setShowReplyForm] = React.useState(false)
  const [replyContent, setReplyContent] = React.useState('')
  const [isReplying, setIsReplying] = React.useState(false)
  const [replies, setReplies] = React.useState<PostComment[]>(comment.replies || [])
  const [showReplies, setShowReplies] = React.useState(false)

  const handleLike = async () => {
    if (!currentUserId) {
      toast({ title: 'Sign in to like comments', variant: 'error' })
      return
    }
    if (isLiking) return
    setIsLiking(true)
    const prev = liked
    setLiked(!liked)
    setLikeCount((c) => c + (liked ? -1 : 1))
    try {
      const res = await fetch(`/api/community/posts/${postId}/comments/${comment.id}/like`, {
        method: 'POST',
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setLiked(data.liked)
      setLikeCount(data.count)
    } catch {
      setLiked(prev)
      setLikeCount((c) => c + (liked ? 1 : -1))
    } finally {
      setIsLiking(false)
    }
  }

  const submitReply = async () => {
    if (!replyContent.trim()) return
    setIsReplying(true)
    const newReply = await onReply(comment.id, replyContent)
    if (newReply) {
      setReplies((prev) => [...prev, newReply])
      setShowReplyForm(false)
      setReplyContent('')
      setShowReplies(true)
    }
    setIsReplying(false)
  }

  return (
    <motion.div variants={FADE_IN_UP} className="flex gap-3">
      <Avatar
        src={comment.author.avatarUrl ?? undefined}
        fallback={comment.author.name}
        size="sm"
        className="mt-1"
      />
      <div className="flex-1 min-w-0">
        <div className="bg-[var(--muted)]/50 rounded-[var(--radius-lg)] p-3">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold text-[var(--foreground)]">{comment.author.name}</span>
            {comment.author.level > 1 && (
              <span className="text-[10px] text-[var(--muted-foreground)]">Lv.{comment.author.level}</span>
            )}
            <span className="text-xs text-[var(--muted-foreground)] ml-auto shrink-0">{timeAgo(comment.createdAt)}</span>
          </div>
          <p className="text-sm text-[var(--foreground)] whitespace-pre-wrap">{comment.content}</p>
        </div>

        <div className="flex items-center gap-4 mt-1.5 ml-1">
          <button
            onClick={handleLike}
            className={cn(
              'flex items-center gap-1.5 text-xs font-medium transition-colors',
              liked ? 'text-red-500 hover:text-red-600' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            )}
          >
            <Heart className={cn('size-3.5', liked && 'fill-current')} />
            <span>{likeCount > 0 ? likeCount : 'Like'}</span>
          </button>
          
          <button
            onClick={() => setShowReplyForm(!showReplyForm)}
            className="flex items-center gap-1.5 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
          >
            <MessageCircle className="size-3.5" />
            <span>Reply</span>
          </button>
        </div>

        {/* Reply Form */}
        <AnimatePresence>
          {showReplyForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 overflow-hidden"
            >
              <div className="flex gap-3">
                <Textarea
                  placeholder={`Reply to ${comment.author.name}...`}
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  className="min-h-[80px] text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 mt-2">
                <Button size="sm" variant="ghost" onClick={() => setShowReplyForm(false)}>
                  Cancel
                </Button>
                <Button size="sm" onClick={submitReply} disabled={isReplying || !replyContent.trim()}>
                  {isReplying ? <Loader2 className="size-4 animate-spin" /> : 'Reply'}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Nested Replies */}
        {replies.length > 0 && (
          <div className="mt-2">
            {!showReplies && (
              <button
                onClick={() => setShowReplies(true)}
                className="text-xs font-medium text-[var(--primary)] hover:underline flex items-center gap-1"
              >
                <div className="w-4 h-[1px] bg-[var(--border)]" />
                Show {replies.length} repl{replies.length === 1 ? 'y' : 'ies'}
              </button>
            )}
            
            {showReplies && (
              <div className="flex flex-col gap-4 mt-3 pl-2 border-l-2 border-[var(--border)]/50 ml-1">
                {replies.map((reply) => (
                  <CommentItem
                    key={reply.id}
                    comment={reply}
                    postId={postId}
                    currentUserId={currentUserId}
                    onReply={onReply}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  )
}

// ─── Main Comments Section ────────────────────────────────────────────────────

export function CommentsSection({ postId, currentUserId }: { postId: string; currentUserId: string | null }) {
  const { toast } = useToast()
  const [comments, setComments] = React.useState<PostComment[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [newComment, setNewComment] = React.useState('')
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  React.useEffect(() => {
    async function fetchComments() {
      try {
        const res = await fetch(`/api/community/posts/${postId}/comments`)
        if (res.ok) {
          const data = await res.json()
          setComments(data.comments)
        }
      } catch (error) {
        console.error('Failed to load comments', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchComments()
  }, [postId])

  const handlePostComment = async () => {
    if (!currentUserId) {
      toast({ title: 'Sign in to comment', variant: 'error' })
      return
    }
    if (!newComment.trim()) return

    setIsSubmitting(true)
    try {
      const res = await fetch(`/api/community/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newComment }),
      })
      if (!res.ok) throw new Error()
      
      const created = await res.json()
      setComments((prev) => [created, ...prev])
      setNewComment('')
      toast({ title: 'Comment posted', variant: 'success' })
    } catch {
      toast({ title: 'Failed to post comment', variant: 'error' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReply = async (parentId: string, content: string) => {
    if (!currentUserId) {
      toast({ title: 'Sign in to reply', variant: 'error' })
      return null
    }
    try {
      const res = await fetch(`/api/community/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, parentId }),
      })
      if (!res.ok) throw new Error()
      
      const created = await res.json()
      toast({ title: 'Reply posted', variant: 'success' })
      return created
    } catch {
      toast({ title: 'Failed to post reply', variant: 'error' })
      return null
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="size-6 animate-spin text-[var(--muted-foreground)]" />
      </div>
    )
  }

  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] p-5 space-y-6">
      <h3 className="font-semibold text-lg text-[var(--foreground)]">
        Comments ({comments.length})
      </h3>

      {/* Composer */}
      <div className="flex gap-3">
        <div className="flex-1">
          <Textarea
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="min-h-[80px]"
          />
          <div className="flex justify-end mt-2">
            <Button
              onClick={handlePostComment}
              disabled={isSubmitting || !newComment.trim()}
              leadingIcon={isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            >
              Post Comment
            </Button>
          </div>
        </div>
      </div>

      {/* List */}
      <motion.div
        variants={STAGGER_CHILDREN}
        initial="initial"
        animate="animate"
        className="flex flex-col gap-6 mt-6"
      >
        {comments.map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            postId={postId}
            currentUserId={currentUserId}
            onReply={handleReply}
          />
        ))}
      </motion.div>
    </div>
  )
}
