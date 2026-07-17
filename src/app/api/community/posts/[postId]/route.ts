import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserId } from '@/lib/auth-server'

type Params = { params: Promise<{ postId: string }> }

// ─── GET /api/community/posts/[postId] ───────────────────────────────────────

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const currentUserId = await getCurrentUserId()
    const { postId } = await params

    const post = await db.post.findUnique({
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

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    // Increment view count
    await db.post.update({ where: { id: postId }, data: { viewCount: { increment: 1 } } })

    return NextResponse.json({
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
    })
  } catch (error) {
    console.error('[GET /api/community/posts/[postId]]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// ─── PATCH /api/community/posts/[postId] ─────────────────────────────────────

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const currentUserId = await getCurrentUserId()
    if (!currentUserId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { postId } = await params

    const post = await db.post.findUnique({ where: { id: postId } })
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    if (post.authorId !== currentUserId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const { title, content, imageUrl, category, tags } = await req.json()

    const updated = await db.post.update({
      where: { id: postId },
      data: {
        ...(title !== undefined ? { title: title?.trim() || null } : {}),
        ...(content !== undefined ? { content: content.trim(), isEdited: true } : {}),
        ...(imageUrl !== undefined ? { imageUrl: imageUrl || null } : {}),
        ...(category !== undefined ? { category } : {}),
        ...(tags !== undefined ? { tags: JSON.stringify(Array.isArray(tags) ? tags : []) } : {}),
      },
      include: {
        author: {
          select: { id: true, name: true, username: true, avatarUrl: true, headline: true, role: true, level: true },
        },
        _count: { select: { likes: true, comments: true, bookmarks: true } },
      },
    })

    return NextResponse.json({
      ...updated,
      tags: JSON.parse(updated.tags as string),
      isLiked: false,
      isBookmarked: false,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    })
  } catch (error) {
    console.error('[PATCH /api/community/posts/[postId]]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// ─── DELETE /api/community/posts/[postId] ────────────────────────────────────

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const currentUserId = await getCurrentUserId()
    if (!currentUserId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { postId } = await params

    const post = await db.post.findUnique({ where: { id: postId } })
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 })

    const user = await db.user.findUnique({ where: { id: currentUserId } })
    if (post.authorId !== currentUserId && user?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    await db.post.delete({ where: { id: postId } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[DELETE /api/community/posts/[postId]]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
