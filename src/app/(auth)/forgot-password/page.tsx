'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

import { AuthLayout } from '@/components/layout/auth-layout'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import { AuthService } from '@/services/auth'

// ─── Validation Schema ────────────────────────────────────────────────────────

const resetSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
})

type ResetFormValues = z.infer<typeof resetSchema>

// ─── Component ───────────────────────────────────────────────────────────────

export default function ForgotPasswordPage() {
  const router = useRouter()
  const { toast } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetFormValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = async (data: ResetFormValues) => {
    try {
      await AuthService.resetPassword(data.email)
      toast({
        title: 'Check your email',
        description: 'We have sent you a password reset link.',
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
      title="Reset password"
      description="Enter your email to receive a password reset link"
      footer={footer}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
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

        <Button type="submit" className="w-full mt-2" isLoading={isSubmitting}>
          Send reset link
        </Button>
      </form>
    </AuthLayout>
  )
}
