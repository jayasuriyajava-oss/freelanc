'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Save } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardBody, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import { useAuth } from '@/providers/auth-provider'
import { FADE_IN_UP } from '@/constants/motion'

const accountSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50),
  email: z.string().email('Invalid email address'),
  language: z.string(),
  timezone: z.string(),
})

type AccountFormValues = z.infer<typeof accountSchema>

export default function AccountSettingsPage() {
  const { toast } = useToast()
  const { user } = useAuth()

  const { register, handleSubmit, formState: { errors, isSubmitting, isDirty } } = useForm<AccountFormValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      name: user?.name || 'Jane Doe',
      email: user?.email || 'jane@example.com',
      language: 'en-US',
      timezone: 'America/Los_Angeles',
    },
  })

  const onSubmit = async (_data: AccountFormValues) => {
    try {
      await new Promise(r => setTimeout(r, 600))
      toast({ title: 'Account updated successfully', variant: 'success' })
    } catch {
      toast({ title: 'Update failed', variant: 'error' })
    }
  }

  return (
    <motion.div variants={FADE_IN_UP} className="max-w-2xl">
      <form onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Account Information</CardTitle>
            <p className="text-sm text-[var(--muted-foreground)]">Update your account details and preferences.</p>
          </CardHeader>
          <CardBody className="flex flex-col gap-5 pt-0">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Display Name</Label>
              <Input id="name" {...register('name')} error={errors.name?.message} disabled={isSubmitting} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" {...register('email')} error={errors.email?.message} disabled={isSubmitting} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="language">Language</Label>
              <select id="language" {...register('language')} disabled={isSubmitting} className="flex h-10 w-full rounded-[var(--radius-md)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm ring-offset-[var(--background)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                <option value="en-US">English (US)</option>
                <option value="en-GB">English (UK)</option>
                <option value="es-ES">Spanish</option>
                <option value="fr-FR">French</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="timezone">Timezone</Label>
              <select id="timezone" {...register('timezone')} disabled={isSubmitting} className="flex h-10 w-full rounded-[var(--radius-md)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm ring-offset-[var(--background)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                <option value="America/Los_Angeles">Pacific Time (PT)</option>
                <option value="America/New_York">Eastern Time (ET)</option>
                <option value="Europe/London">Greenwich Mean Time (GMT)</option>
                <option value="Asia/Tokyo">Japan Standard Time (JST)</option>
              </select>
            </div>
          </CardBody>
          <CardFooter className="bg-[var(--muted)]/30 border-t border-[var(--border)] px-6 py-4 flex justify-end">
            <Button type="submit" isLoading={isSubmitting} disabled={!isDirty} leadingIcon={<Save className="size-4" />}>
              Save changes
            </Button>
          </CardFooter>
        </Card>
      </form>
    </motion.div>
  )
}
