import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserId } from '@/lib/auth-server'

// ─── GET /api/notifications ───────────────────────────────────────────────────

export async function GET(_req: NextRequest) {
  try {
    const currentUserId = await getCurrentUserId()
    if (!currentUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const notifications = await db.notification.findMany({
      where: { userId: currentUserId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    })

    const sourceIds = [...new Set(
      notifications
        .map(n => JSON.parse(n.metadata || '{}').sourceId)
        .filter(Boolean)
    )] as string[]

    const sourceUsers = await db.user.findMany({
      where: { id: { in: sourceIds } },
      select: { id: true, name: true, avatarUrl: true },
    })

    const sourceUserMap = Object.fromEntries(sourceUsers.map(u => [u.id, u]))

    const formatted = notifications.map(n => {
      const sourceId = JSON.parse(n.metadata || '{}').sourceId
      return {
        id: n.id,
        type: n.type,
        title: n.title,
        description: n.body,
        read: n.isRead,
        timestamp: n.createdAt.toISOString(),
        href: n.link || undefined,
        sourceUser: sourceId ? sourceUserMap[sourceId] : undefined,
      }
    })

    return NextResponse.json({ notifications: formatted })
  } catch (error) {
    console.error('[GET /api/notifications]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// ─── PATCH /api/notifications ─────────────────────────────────────────────────
// Mark all as read

export async function PATCH(_req: NextRequest) {
  try {
    const currentUserId = await getCurrentUserId()
    if (!currentUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await db.notification.updateMany({
      where: { userId: currentUserId, isRead: false },
      data: { isRead: true },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[PATCH /api/notifications]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
