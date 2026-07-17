import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserId } from '@/lib/auth-server'

type Params = { params: Promise<{ postId: string; commentId: string }> }

export async function POST(_req: NextRequest, { params }: Params) {
  try {
    const currentUserId = await getCurrentUserId()
    if (!currentUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { commentId } = await params

    const existingLike = await db.commentLike.findUnique({
      where: {
        commentId_userId: {
          commentId,
          userId: currentUserId,
        },
      },
    })

    if (existingLike) {
      await db.commentLike.delete({
        where: { id: existingLike.id },
      })
      const count = await db.commentLike.count({ where: { commentId } })
      return NextResponse.json({ liked: false, count })
    } else {
      await db.commentLike.create({
        data: {
          commentId,
          userId: currentUserId,
        },
      })
      const count = await db.commentLike.count({ where: { commentId } })
      return NextResponse.json({ liked: true, count })
    }
  } catch (error) {
    console.error('[POST /api/community/posts/[postId]/comments/[commentId]/like]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
