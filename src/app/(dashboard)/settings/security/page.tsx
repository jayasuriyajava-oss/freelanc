'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Save, ShieldAlert } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardBody, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import { FADE_IN_UP } from '@/constants/motion'

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

type PasswordFormValues = z.infer<typeof passwordSchema>

export default function SecuritySettingsPage() {
  const { toast } = useToast()

  const { register, handleSubmit, reset, formState: { errors, isSubmitting, isDirty } } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
  })

  const onSubmit = async (_data: PasswordFormValues) => {
    try {
      await new Promise(r => setTimeout(r, 600))
      toast({ title: 'Password updated successfully', variant: 'success' })
      reset()
    } catch {
      toast({ title: 'Failed to update password', variant: 'error' })
    }
  }

  return (
    <motion.div variants={FADE_IN_UP} className="max-w-2xl flex flex-col gap-6">
      <form onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Change Password</CardTitle>
            <p className="text-sm text-[var(--muted-foreground)]">Ensure your account is using a long, random password to stay secure.</p>
          </CardHeader>
          <CardBody className="pt-0 flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="currentPassword">Current Password</Label>
              <Input id="currentPassword" type="password" {...register('currentPassword')} error={errors.currentPassword?.message} disabled={isSubmitting} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="newPassword">New Password</Label>
              <Input id="newPassword" type="password" {...register('newPassword')} error={errors.newPassword?.message} disabled={isSubmitting} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <Input id="confirmPassword" type="password" {...register('confirmPassword')} error={errors.confirmPassword?.message} disabled={isSubmitting} />
            </div>
          </CardBody>
          <CardFooter className="bg-[var(--muted)]/30 border-t border-[var(--border)] px-6 py-4 flex justify-end">
            <Button type="submit" isLoading={isSubmitting} disabled={!isDirty} leadingIcon={<Save className="size-4" />}>
              Update password
            </Button>
          </CardFooter>
        </Card>
      </form>

      <Card className="border-destructive/20">
        <CardHeader>
          <CardTitle className="text-lg text-[var(--destructive)] flex items-center gap-2">
            <ShieldAlert className="size-5" />
            Danger Zone
          </CardTitle>
          <p className="text-sm text-[var(--muted-foreground)]">Permanently delete your account and all of your data.</p>
        </CardHeader>
        <CardBody className="pt-0 pb-6 flex items-center justify-between">
          <p className="text-sm">Once you delete your account, there is no going back. Please be certain.</p>
          <Button variant="destructive">Delete Account</Button>
        </CardBody>
      </Card>
    </motion.div>
  )
}
