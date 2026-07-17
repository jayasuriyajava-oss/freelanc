import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/auth-server'
import { db } from '@/lib/db'

// GET /api/users/me
// Returns the authenticated user's basic profile (id, name, username, avatarUrl)
export async function GET() {
  try {
    const userId = await getCurrentUserId()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        avatarUrl: true,
        headline: true,
        role: true,
        level: true,
      },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json(user)
  } catch (error) {
    console.error('[GET /api/users/me]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
