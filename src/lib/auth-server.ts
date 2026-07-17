// ─── Auth Server Utility ──────────────────────────────────────────────────────
// Extracts the current user ID from the request cookie/token.
// Used in all API routes that require authentication.

import { cookies } from 'next/headers'
import { isDemoMode, getDemoUserId } from '@/lib/demo-config'

/**
 * Decodes the auth-token cookie and returns the userId.
 * Returns null if not authenticated.
 * In demo mode, returns the demo user ID.
 */
export async function getCurrentUserId(): Promise<string | null> {
  // In demo mode, return demo user ID
  if (isDemoMode()) {
    return getDemoUserId()
  }

  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('auth-token')?.value
    if (!token || !token.startsWith('token_')) return null

    const payload = token.replace('token_', '')
    const decoded = JSON.parse(Buffer.from(payload, 'base64').toString('utf-8'))
    return decoded.userId ?? null
  } catch {
    return null
  }
}

/**
 * Same as getCurrentUserId but throws a 401 Response if unauthenticated.
 * Use this in routes that require auth.
 * In demo mode, always returns the demo user ID.
 */
export async function requireUserId(): Promise<string> {
  // In demo mode, return demo user ID without throwing
  if (isDemoMode()) {
    return getDemoUserId()
  }

  const userId = await getCurrentUserId()
  if (!userId) {
    throw new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }
  return userId
}
