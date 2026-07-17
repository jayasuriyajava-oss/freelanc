import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Encode a simple demo token (restore JWT after hackathon)
function encodeToken(userId: string): string {
  const payload = Buffer.from(JSON.stringify({ userId, iat: Date.now() })).toString('base64')
  return `token_${payload}`
}

// POST /api/auth/register
// Hackathon demo: creates user immediately, returns session token, no email verification
export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json()

    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required' }, { status: 400 })
    }

    // Check if user already exists
    const existing = await db.user.findUnique({ where: { email } })
    if (existing) {
      // For demo: auto-login if account already exists
      const token = encodeToken(existing.id)
      const user = {
        id: existing.id,
        email: existing.email,
        name: existing.name,
        role: existing.role,
        createdAt: existing.createdAt.toISOString(),
        isEmailVerified: true,
        avatarUrl: existing.avatarUrl,
      }
      return NextResponse.json({ token, user })
    }

    // Create the user directly — no email verification for hackathon demo
    const newUser = await db.user.create({
      data: {
        email,
        name: name || email.split('@')[0],
        isEmailVerified: true, // Bypass email verification
        role: 'USER',
      },
    })

    const token = encodeToken(newUser.id)
    const user = {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      createdAt: newUser.createdAt.toISOString(),
      isEmailVerified: true,
      avatarUrl: null,
    }

    return NextResponse.json({ token, user })
  } catch (error) {
    console.error('[POST /api/auth/register]', error)
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 })
  }
}
