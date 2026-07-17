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
import { AuthService } from '@/services/auth'
// ─── Validation Schema ────────────────────────────────────────────────────────

const otpSchema = z.object({
  otp: z.string().length(6, 'OTP must be exactly 6 characters'),
})

type OTPFormValues = z.infer<typeof otpSchema>

// ─── Form Component ────────────────────────────────────────────────────────────

function VerifyEmailForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  
  const email = searchParams.get('email') || 'your email'

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OTPFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: '' },
  })

  const onSubmit = async (data: OTPFormValues) => {
    try {
      await AuthService.verifyOTP(email, data.otp)
      toast({
        title: 'Email verified!',
        description: 'You can now sign in to your account.',
        variant: 'success',
      })
      router.push('/login')
    } catch (error) {
      toast({
        title: 'Verification failed',
        description: error instanceof Error ? error.message : 'An error occurred',
        variant: 'error',
      })
    }
  }

  const handleResend = async () => {
    try {
      await AuthService.resendOTP(email)
      toast({
        title: 'OTP Resent',
        description: 'A new code has been sent to your email.',
        variant: 'info',
      })
    } catch {
      toast({
        title: 'Failed to resend',
        description: 'Please try again later.',
        variant: 'error',
      })
    }
  }

  const footer = (
    <div className="flex flex-col gap-2">
      <span>
        Didn&apos;t receive the code?{' '}
        <button
          type="button"
          onClick={handleResend}
          className="font-medium text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--ring)] rounded-[var(--radius-sm)]"
        >
          Click to resend
        </button>
      </span>
      <Link
        href="/login"
        className="font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--ring)] rounded-[var(--radius-sm)]"
      >
        Back to login
      </Link>
    </div>
  )

  return (
    <AuthLayout
      title="Verify your email"
      description={`We sent a 6-digit verification code to ${email}.`}
      footer={footer}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="otp">Verification Code</Label>
          <Input
            id="otp"
            placeholder="123456"
            maxLength={6}
            disabled={isSubmitting}
            error={errors.otp?.message}
            className="text-center tracking-widest text-lg font-mono placeholder:tracking-normal placeholder:font-sans"
            {...register('otp')}
          />
        </div>

        <Button type="submit" className="w-full mt-2" isLoading={isSubmitting}>
          Verify Account
        </Button>
      </form>
    </AuthLayout>
  )
}

// ─── Page Component ────────────────────────────────────────────────────────────

export default function VerifyEmailPage() {
  return (
    <React.Suspense fallback={<div className="p-8 text-center text-sm text-[var(--muted-foreground)]">Loading...</div>}>
      <VerifyEmailForm />
    </React.Suspense>
  )
}
