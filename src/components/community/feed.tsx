'use client'

import * as React from 'react'
import { Loader2 } from 'lucide-react'
import { PostCard } from './post-card'
import type { Post, FeedTab } from '@/types/community'
import { EmptyState } from '@/components/ui/empty-state'

interface FeedProps {
  currentUserId: string | null
  activeTab: FeedTab
  category: string | null
  search?: string | null
  newPost?: Post | null
  authorId?: string
}

export function Feed({ currentUserId, activeTab, category, search, newPost, authorId }: FeedProps) {
  const [posts, setPosts] = React.useState<Post[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [isLoadingMore, setIsLoadingMore] = React.useState(false)
  const [nextCursor, setNextCursor] = React.useState<string | null>(null)
  const [hasMore, setHasMore] = React.useState(true)
  
  const observerRef = React.useRef<HTMLDivElement>(null)
  const observerTarget = React.useRef<HTMLDivElement>(null)

  const fetchPosts = React.useCallback(
    async (cursor?: string) => {
      try {
        if (!cursor) setIsLoading(true)
        else setIsLoadingMore(true)

        const params = new URLSearchParams()
        params.set('tab', activeTab)
        if (category) params.set('category', category)
        if (search) params.set('search', search)
        if (cursor) params.set('cursor', cursor)
        if (authorId) params.set('authorId', authorId)

        const res = await fetch(`/api/community/posts?${params.toString()}`)
        if (!res.ok) throw new Error()
        
        const data = await res.json()
        
        if (cursor) {
          setPosts((prev) => [...prev, ...data.posts])
        } else {
          setPosts(data.posts)
        }
        setNextCursor(data.nextCursor)
        setHasMore(data.nextCursor !== null)
      } catch (error) {
        console.error('Failed to fetch posts', error)
      } finally {
        setIsLoading(false)
        setIsLoadingMore(false)
      }
    },
    [activeTab, category, search, authorId]
  )

  React.useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  // Optimistically prepend new posts from parent
  React.useEffect(() => {
    if (newPost) {
      setPosts((prev) => [newPost, ...prev.filter((p) => p.id !== newPost.id)])
    }
  }, [newPost])

  const handleDeletePost = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId))
  }

  // Infinite scroll with Intersection Observer
  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore && !isLoading) {
          fetchPosts(nextCursor || undefined)
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    )

    if (observerTarget.current) {
      observer.observe(observerTarget.current)
    }

    return () => observer.disconnect()
  }, [hasMore, isLoadingMore, isLoading, nextCursor, fetchPosts])

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="size-6 animate-spin text-[var(--muted-foreground)]" />
      </div>
    )
  }

  if (posts.length === 0) {
    return (
      <EmptyState
        title="No posts found"
        description="There are no posts here yet. Be the first to share something!"
        icon="message-square"
      />
    )
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          currentUserId={currentUserId}
          onDelete={handleDeletePost}
        />
      ))}
      
      {/* Loading indicator for infinite scroll */}
      {isLoadingMore && (
        <div className="pt-4 pb-8 flex justify-center">
          <Loader2 className="size-5 animate-spin text-[var(--muted-foreground)]" />
        </div>
      )}
      
      {/* Observer target for infinite scroll */}
      {hasMore && !isLoadingMore && (
        <div ref={observerTarget} className="h-10" />
      )}
      
      {/* End of posts indicator */}
      {!hasMore && posts.length > 0 && (
        <div className="pt-4 pb-8 text-center">
          <p className="text-sm text-[var(--muted-foreground)]">You've reached the end</p>
        </div>
      )}
    </div>
  )
}
