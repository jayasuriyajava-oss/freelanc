import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Encode a simple demo token (restore JWT after hackathon)
function encodeToken(userId: string): string {
  const payload = Buffer.from(JSON.stringify({ userId, iat: Date.now() })).toString('base64')
  return `token_${payload}`
}

// POST /api/auth/login
// Hackathon demo: finds user by email (no password check), returns session token
export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json()

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    const user = await db.user.findUnique({ where: { email } })

    // For demo: if user not found, create one on the fly
    const userRecord = user ?? await db.user.create({
      data: {
        email,
        name: email.split('@')[0],
        isEmailVerified: true,
        role: 'USER',
      }
    })

    const token = encodeToken(userRecord.id)
    return NextResponse.json({
      token,
      user: {
        id: userRecord.id,
        email: userRecord.email,
        name: userRecord.name,
        role: userRecord.role,
        createdAt: userRecord.createdAt.toISOString(),
        isEmailVerified: true,
        avatarUrl: userRecord.avatarUrl,
      },
    })
  } catch (error) {
    console.error('[POST /api/auth/login]', error)
    return NextResponse.json({ error: 'Login failed' }, { status: 500 })
  }
}
