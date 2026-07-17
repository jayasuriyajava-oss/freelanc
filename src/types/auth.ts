export type Role = 'ADMIN' | 'GUEST' | 'USER'

export interface User {
  id: string
  email: string
  name: string
  role: Role
  avatar?: string
  createdAt: string
  isEmailVerified: boolean
}

export interface AuthSession {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

export interface LoginResponse {
  user: User
  token: string
}

export interface AuthError {
  message: string
  code: string
}
