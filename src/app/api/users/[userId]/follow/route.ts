import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserId } from '@/lib/auth-server'

type Params = { params: Promise<{ userId: string }> }

export async function POST(_req: NextRequest, { params }: Params) {
  try {
    const currentUserId = await getCurrentUserId()
    if (!currentUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { userId } = await params
    
    if (currentUserId === userId) {
      return NextResponse.json({ error: 'Cannot follow yourself' }, { status: 400 })
    }

    const targetUser = await db.user.findUnique({ where: { id: userId } })
    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const existingFollow = await db.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: currentUserId,
          followingId: userId,
        },
      },
    })

    if (existingFollow) {
      // Unfollow
      await db.follow.delete({
        where: { id: existingFollow.id },
      })
      return NextResponse.json({ following: false })
    } else {
      // Follow
      await db.$transaction(async (tx) => {
        await tx.follow.create({
          data: {
            followerId: currentUserId,
            followingId: userId,
          },
        })
        
        // Create notification
        await tx.notification.create({
          data: {
            userId: userId,
            type: 'follow',
            title: 'New Follower',
            body: 'started following you',
            link: `/profile/${currentUserId}`,
            metadata: JSON.stringify({ sourceId: currentUserId })
          },
        })
      })
      
      return NextResponse.json({ following: true })
    }
  } catch (error) {
    console.error('[POST /api/users/[userId]/follow]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
