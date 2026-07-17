import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { isDemoMode } from '@/lib/demo-config'

// ─── HACKATHON DEMO MODE ──────────────────────────────────────────────────────
// When NEXT_PUBLIC_DEMO_MODE is enabled, authentication is bypassed
// and users are automatically redirected to the main app.

export function proxy(request: NextRequest) {
  // In demo mode, bypass all authentication
  if (isDemoMode()) {
    return NextResponse.next()
  }

  // Original authentication logic (disabled during hackathon)
  // Restore after hackathon if needed
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
