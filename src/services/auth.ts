// ─── Auth Service (Hackathon Demo Mode) ───────────────────────────────────────
// Email verification, OTP, and SMTP are DISABLED for the hackathon demo.
// Registration creates a user directly in SQLite and returns a session token.
// Restore full auth after the hackathon.

import type { User, LoginResponse } from '@/types/auth'

// Helper: encode a simple token from a user object
function encodeToken(userId: string): string {
  const payload = Buffer.from(JSON.stringify({ userId, iat: Date.now() })).toString('base64')
  return `token_${payload}`
}

export const AuthService = {
  // ─── Register ─────────────────────────────────────────────────────────────
  async signup(name: string, email: string, _password: string): Promise<LoginResponse> {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password: _password }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Registration failed')
    return data as LoginResponse
  },

  // ─── Login ─────────────────────────────────────────────────────────────────
  async login(email: string, password: string): Promise<LoginResponse> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Login failed')
    return data as LoginResponse
  },

  // ─── Get Current User ──────────────────────────────────────────────────────
  async getCurrentUser(_token?: string): Promise<User> {
    const res = await fetch('/api/auth/me')
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Unauthorized')
    return data.user as User
  },

  // ─── Stub methods for future restoration ──────────────────────────────────
  async resetPassword(_email: string): Promise<void> {
    // TODO: restore after hackathon
  },
  async verifyOTP(_email: string, _otp: string): Promise<void> {
    // TODO: restore after hackathon
  },
  async resendOTP(_email: string): Promise<void> {
    // TODO: restore after hackathon
  },
}
