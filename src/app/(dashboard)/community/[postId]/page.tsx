import * as React from 'react'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { getCurrentUserId } from '@/lib/auth-server'
import { db } from '@/lib/db'
import { PostCard } from '@/components/community/post-card'
import { CommentsSection } from '@/components/community/comment-section'
import type { Post } from '@/types/community'

interface PostPageProps {
  params: Promise<{ postId: string }>
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { postId } = await params
  const post = await db.post.findUnique({
    where: { id: postId },
    select: { title: true, content: true },
  })

  if (!post) return { title: 'Post not found | LifeQuest AI' }

  return {
    title: `${post.title || 'Post'} | LifeQuest AI`,
    description: post.content.slice(0, 150) + '...',
  }
}

export default async function PostPage({ params }: PostPageProps) {
  const { postId } = await params
  const currentUserId = await getCurrentUserId()

  // This matches the logic in GET /api/community/posts/[postId]
  const postRaw = await db.post.findUnique({
    where: { id: postId },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          username: true,
          avatarUrl: true,
          headline: true,
          role: true,
          level: true,
        },
      },
      _count: { select: { likes: true, comments: true, bookmarks: true } },
      ...(currentUserId
        ? {
            likes: { where: { userId: currentUserId }, select: { id: true } },
            bookmarks: { where: { userId: currentUserId }, select: { id: true } },
          }
        : {}),
    },
  })

  if (!postRaw) {
    notFound()
  }

  const post: Post = {
    ...postRaw,
    tags: JSON.parse(postRaw.tags as string),
    isLiked: currentUserId
      ? (postRaw as any).likes?.length > 0
      : false,
    isBookmarked: currentUserId
      ? (postRaw as any).bookmarks?.length > 0
      : false,
    likes: undefined,
    bookmarks: undefined,
    createdAt: postRaw.createdAt.toISOString(),
    updatedAt: postRaw.updatedAt.toISOString(),
  } as unknown as Post

  // Increment view count server-side
  await db.post.update({ where: { id: postId }, data: { viewCount: { increment: 1 } } })

  return (
    <div className="max-w-3xl mx-auto py-6 space-y-6">
      <div>
        <Link
          href="/community"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors mb-4"
        >
          <ChevronLeft className="size-4" /> Back to Community
        </Link>
      </div>

      <PostCard post={post} currentUserId={currentUserId} />

      <CommentsSection postId={postId} currentUserId={currentUserId} />
    </div>
  )
}

