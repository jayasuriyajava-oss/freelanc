import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserId } from '@/lib/auth-server'

type Params = { params: Promise<{ postId: string }> }

export async function POST(_req: NextRequest, { params }: Params) {
  try {
    const currentUserId = await getCurrentUserId()
    if (!currentUserId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { postId } = await params

    const existing = await db.postBookmark.findUnique({
      where: { postId_userId: { postId, userId: currentUserId } },
    })

    if (existing) {
      await db.postBookmark.delete({ where: { id: existing.id } })
      return NextResponse.json({ bookmarked: false })
    } else {
      await db.postBookmark.create({ data: { postId, userId: currentUserId } })
      return NextResponse.json({ bookmarked: true })
    }
  } catch (error) {
    console.error('[POST /api/community/posts/[postId]/bookmark]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
