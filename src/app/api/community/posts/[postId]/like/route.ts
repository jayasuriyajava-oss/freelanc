import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserId } from '@/lib/auth-server'

type Params = { params: Promise<{ postId: string }> }

export async function POST(_req: NextRequest, { params }: Params) {
  try {
    const currentUserId = await getCurrentUserId()
    if (!currentUserId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { postId } = await params

    const existing = await db.postLike.findUnique({
      where: { postId_userId: { postId, userId: currentUserId } },
    })

    if (existing) {
      await db.postLike.delete({ where: { id: existing.id } })
      const count = await db.postLike.count({ where: { postId } })
      return NextResponse.json({ liked: false, count })
    } else {
      await db.postLike.create({ data: { postId, userId: currentUserId } })
      const count = await db.postLike.count({ where: { postId } })
      return NextResponse.json({ liked: true, count })
    }
  } catch (error) {
    console.error('[POST /api/community/posts/[postId]/like]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
