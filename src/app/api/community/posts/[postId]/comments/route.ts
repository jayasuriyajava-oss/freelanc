import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserId } from '@/lib/auth-server'

type Params = { params: Promise<{ postId: string }> }

// ─── GET /api/community/posts/[postId]/comments ──────────────────────────────

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const currentUserId = await getCurrentUserId()
    const { postId } = await params
    const { searchParams } = new URL(req.url)
    
    // Pagination
    const cursor = searchParams.get('cursor')
    const limit = 20

    const comments = await db.comment.findMany({
      where: { postId, parentId: null }, // Top-level comments only
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: { id: true, name: true, username: true, avatarUrl: true, role: true, level: true },
        },
        _count: { select: { likes: true, replies: true } },
        replies: {
          orderBy: { createdAt: 'asc' },
          include: {
            author: {
              select: { id: true, name: true, username: true, avatarUrl: true, role: true, level: true },
            },
            _count: { select: { likes: true } },
            ...(currentUserId
              ? { likes: { where: { userId: currentUserId }, select: { id: true } } }
              : {}),
          },
        },
        ...(currentUserId
          ? { likes: { where: { userId: currentUserId }, select: { id: true } } }
          : {}),
      },
    })

    let nextCursor: string | null = null
    if (comments.length > limit) {
      const nextItem = comments.pop()
      nextCursor = nextItem!.id
    }

    const formattedComments = comments.map((c) => ({
      ...c,
      isLiked: currentUserId ? (c as any).likes?.length > 0 : false,
      likes: undefined,
      replies: c.replies?.map((r) => ({
        ...r,
        isLiked: currentUserId ? (r as any).likes?.length > 0 : false,
        likes: undefined,
        createdAt: r.createdAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
      })),
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    }))

    return NextResponse.json({ comments: formattedComments, nextCursor })
  } catch (error) {
    console.error('[GET /api/community/posts/[postId]/comments]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// ─── POST /api/community/posts/[postId]/comments ─────────────────────────────

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const currentUserId = await getCurrentUserId()
    if (!currentUserId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    
    const { postId } = await params
    const { content, parentId } = await req.json()

    if (!content?.trim()) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 })
    }

    // Verify post exists
    const post = await db.post.findUnique({ where: { id: postId } })
    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    // Verify parent comment exists if replying
    if (parentId) {
      const parent = await db.comment.findUnique({ where: { id: parentId } })
      if (!parent || parent.postId !== postId) {
        return NextResponse.json({ error: 'Parent comment not found' }, { status: 404 })
      }
    }

    const newComment = await db.comment.create({
      data: {
        content: content.trim(),
        postId,
        authorId: currentUserId,
        parentId: parentId || null,
      },
      include: {
        author: {
          select: { id: true, name: true, username: true, avatarUrl: true, role: true, level: true },
        },
        _count: { select: { likes: true, replies: true } },
      },
    })

    return NextResponse.json({
      ...newComment,
      isLiked: false,
      createdAt: newComment.createdAt.toISOString(),
      updatedAt: newComment.updatedAt.toISOString(),
    })
  } catch (error) {
    console.error('[POST /api/community/posts/[postId]/comments]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
