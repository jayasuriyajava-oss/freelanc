import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserId } from '@/lib/auth-server'
import type { PostCategory } from '@/types/community'
import { POST_CATEGORIES } from '@/types/community'

// ─── GET /api/community/posts ─────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  try {
    const currentUserId = await getCurrentUserId()
    const { searchParams } = new URL(req.url)

    const tab = searchParams.get('tab') ?? 'latest'
    const category = searchParams.get('category') as PostCategory | null
    const search = searchParams.get('search')
    const authorId = searchParams.get('authorId')
    const cursor = searchParams.get('cursor') ?? undefined
    const limit = Math.min(Number(searchParams.get('limit') ?? '20'), 50)

    // Build where clause
    const where: Record<string, unknown> = {}
    if (category) where.category = category
    if (authorId) where.authorId = authorId
    
    // Search in title, content, and tags
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
        { tags: { contains: search } },
      ]
    }

    if (tab === 'following' && currentUserId) {
      const follows = await db.follow.findMany({
        where: { followerId: currentUserId },
        select: { followingId: true },
      })
      const followingIds = follows.map((f) => f.followingId)
      where.authorId = { in: followingIds }
    }

    if (tab === 'recommended' && currentUserId) {
      // Get user's skills for category matching
      const userSkills = await db.userSkill.findMany({
        where: { userId: currentUserId },
        select: { name: true },
      })
      
      // Get followed users
      const follows = await db.follow.findMany({
        where: { followerId: currentUserId },
        select: { followingId: true },
      })
      const followingIds = follows.map((f) => f.followingId)
      
      // Build recommendation criteria
      const skillNames = userSkills.map(s => s.name.toLowerCase())
      const relevantCategories = POST_CATEGORIES
        .filter((cat: { value: string; label: string }) => skillNames.some(skill => cat.label.toLowerCase().includes(skill) || cat.value.includes(skill)))
        .map((cat: { value: string }) => cat.value)
      
      // Combine: followed users + relevant categories + high engagement
      where.OR = [
        { authorId: { in: followingIds } },
        ...(relevantCategories.length > 0 ? [{ category: { in: relevantCategories } }] : []),
        { viewCount: { gte: 10 } }, // High engagement posts
      ]
    }

    if (tab === 'saved' && currentUserId) {
      const bookmarks = await db.postBookmark.findMany({
        where: { userId: currentUserId },
        select: { postId: true },
      })
      where.id = { in: bookmarks.map((b) => b.postId) }
    }

    if (tab === 'mine' && currentUserId) {
      where.authorId = currentUserId
    }

    // Build orderBy
    const orderBy: Record<string, unknown> =
      tab === 'trending'
        ? { viewCount: 'desc' }
        : { createdAt: 'desc' }

    const posts = await db.post.findMany({
      where,
      orderBy,
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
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
        _count: {
          select: { likes: true, comments: true, bookmarks: true },
        },
        ...(currentUserId
          ? {
              likes: { where: { userId: currentUserId }, select: { id: true } },
              bookmarks: { where: { userId: currentUserId }, select: { id: true } },
            }
          : {}),
      },
    })

    const hasMore = posts.length > limit
    const data = hasMore ? posts.slice(0, limit) : posts
    const nextCursor = hasMore ? data[data.length - 1].id : null

    const serialized = data.map((post) => ({
      ...post,
      tags: JSON.parse(post.tags as string),
      isLiked: currentUserId
        ? (post as any).likes?.length > 0
        : false,
      isBookmarked: currentUserId
        ? (post as any).bookmarks?.length > 0
        : false,
      likes: undefined,
      bookmarks: undefined,
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString(),
    }))

    return NextResponse.json({ posts: serialized, nextCursor, total: serialized.length })
  } catch (error) {
    console.error('[GET /api/community/posts]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// ─── POST /api/community/posts ────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const currentUserId = await getCurrentUserId()
    if (!currentUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { title, content, imageUrl, category, tags } = body

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 })
    }

    const post = await db.post.create({
      data: {
        title: title?.trim() || null,
        content: content.trim(),
        imageUrl: imageUrl || null,
        category: category || 'general',
        tags: JSON.stringify(Array.isArray(tags) ? tags : []),
        authorId: currentUserId,
      },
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
      },
    })

    return NextResponse.json(
      {
        ...post,
        tags: JSON.parse(post.tags as string),
        isLiked: false,
        isBookmarked: false,
        createdAt: post.createdAt.toISOString(),
        updatedAt: post.updatedAt.toISOString(),
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('[POST /api/community/posts]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
