// Demo Mode Configuration for Hackathon
// When NEXT_PUBLIC_DEMO_MODE is enabled, all authentication is bypassed
// and a demo user is automatically used.

export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === 'true'

export const DEMO_USER = {
  id: 'demo-user',
  name: 'Hackathon Demo',
  username: 'demo',
  email: 'demo@lifequest.ai',
  avatarUrl: '/avatars/demo.png',
  role: 'USER',
  isEmailVerified: true,
  level: 25,
  xp: 10000,
  createdAt: new Date().toISOString(),
} as const

export function getDemoUserId(): string {
  return DEMO_USER.id
}

export function isDemoMode(): boolean {
  return DEMO_MODE
}
