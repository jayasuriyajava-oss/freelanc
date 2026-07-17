import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/auth-server'
import { db } from '@/lib/db'
import { DEMO_USER, isDemoMode } from '@/lib/demo-config'

// GET /api/auth/me
// Returns the current session user based on auth-token cookie
export async function GET() {
  try {
    // In demo mode, return demo user directly
    if (isDemoMode()) {
      return NextResponse.json({
        user: {
          ...DEMO_USER,
          createdAt: new Date().toISOString(),
        }
      })
    }

    const userId = await getCurrentUserId()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
        isEmailVerified: true,
      },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({
      user: {
        ...user,
        createdAt: user.createdAt.toISOString(),
      }
    })
  } catch (error: any) {
    console.error('[GET /api/auth/me]', error)
    // Handle database not configured error
    if (error.message?.includes('DATABASE_URL')) {
      return NextResponse.json({ error: 'Database not configured' }, { status: 503 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
