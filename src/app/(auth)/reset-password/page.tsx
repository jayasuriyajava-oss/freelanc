'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

import { AuthLayout } from '@/components/layout/auth-layout'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'

// ─── Validation Schema ────────────────────────────────────────────────────────

const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>

// ─── Form Component ────────────────────────────────────────────────────────────

function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()

  const token = searchParams.get('token')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  const onSubmit = async (_data: ResetPasswordFormValues) => {
    try {
      // In production: call the real reset-password API with the token
      await new Promise((resolve) => setTimeout(resolve, 800))

      if (!token) {
        throw new Error('Invalid or expired reset link')
      }

      toast({
        title: 'Password updated!',
        description: 'You can now sign in with your new password.',
        variant: 'success',
      })
      router.push('/login')
    } catch (error) {
      toast({
        title: 'Reset failed',
        description: error instanceof Error ? error.message : 'An error occurred',
        variant: 'error',
      })
    }
  }

  const footer = (
    <span>
      Remember your password?{' '}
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
      title="Set new password"
      description="Choose a strong password for your account"
      footer={footer}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password">New Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            disabled={isSubmitting}
            error={errors.password?.message}
            {...register('password')}
          />
          <p className="text-xs text-[var(--muted-foreground)]">
            Min. 8 characters, one uppercase letter and one number
          </p>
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
          Update password
        </Button>
      </form>
    </AuthLayout>
  )
}

// ─── Page Component ────────────────────────────────────────────────────────────

export default function ResetPasswordPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--muted)]">
          Loading…
        </div>
      }
    >
      <ResetPasswordForm />
    </React.Suspense>
  )
}
