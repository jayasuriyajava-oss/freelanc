'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

import { AuthLayout } from '@/components/layout/auth-layout'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import { AuthService } from '@/services/auth'
import { isDemoMode } from '@/lib/demo-config'

// ─── Validation Schema ────────────────────────────────────────────────────────

const signupSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

type SignupFormValues = z.infer<typeof signupSchema>

// ─── Component ───────────────────────────────────────────────────────────────

export default function SignupPage() {
  const router = useRouter()
  const { toast } = useToast()

  // Redirect to community in demo mode
  useEffect(() => {
    if (isDemoMode()) {
      router.replace('/community')
    }
  }, [router])

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  })

  const onSubmit = async (data: SignupFormValues) => {
    try {
      const { token, user } = await AuthService.signup(data.name, data.email, data.password)
      // Set auth-token cookie and go directly to dashboard (demo mode — no email verification)
      document.cookie = `auth-token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`
      toast({ title: `Welcome, ${user.name}! 🚀`, variant: 'success' })
      window.location.href = '/dashboard'
    } catch (error) {
      toast({
        title: 'Signup failed',
        description: error instanceof Error ? error.message : 'An error occurred',
        variant: 'error',
      })
    }
  }

  const footer = (
    <span>
      Already have an account?{' '}
      <Link
        href="/login"
        className="font-medium text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--ring)] rounded-[var(--radius-sm)]"
      >
        Sign in
      </Link>
    </span>
  )

  return (
    <AuthLayout
      title="Create an account"
      description="Enter your details to get started"
      footer={footer}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            placeholder="John Doe"
            disabled={isSubmitting}
            error={errors.name?.message}
            {...register('name')}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            disabled={isSubmitting}
            error={errors.email?.message}
            {...register('email')}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            disabled={isSubmitting}
            error={errors.password?.message}
            {...register('password')}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="••••••••"
            disabled={isSubmitting}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
        </div>

        <Button type="submit" className="w-full mt-2" isLoading={isSubmitting}>
          Create account
        </Button>
      </form>
    </AuthLayout>
  )
}
