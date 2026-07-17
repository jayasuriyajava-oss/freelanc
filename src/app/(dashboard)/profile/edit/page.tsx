'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Save, Upload, User } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import { useAuth } from '@/providers/auth-provider'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'

// ─── Schema ───────────────────────────────────────────────────────────────────

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50),
  location: z.string().max(50).optional(),
  bio: z.string().max(200, 'Bio must be less than 200 characters').optional(),
})

type ProfileFormValues = z.infer<typeof profileSchema>

// ─── Component ───────────────────────────────────────────────────────────────

export default function EditProfilePage() {
  const router = useRouter()
  const { toast } = useToast()
  const { user } = useAuth()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || 'Jane Doe',
      location: 'San Francisco, CA',
      bio: 'Software engineer by day, aspiring marathon runner by night. Trying to build better habits one step at a time.',
    },
  })

  const onSubmit = async (data: ProfileFormValues) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 800))
      toast({ title: 'Profile updated!', variant: 'success' })
      router.push('/profile')
    } catch {
      toast({ title: 'Failed to update profile', variant: 'error' })
    }
  }

  return (
    <motion.div
      variants={STAGGER_CHILDREN}
      initial="initial"
      animate="animate"
      className="flex flex-col gap-6 max-w-2xl"
    >
      <motion.div variants={FADE_IN_UP}>
        <Link href="/profile">
          <Button variant="ghost" size="sm" leadingIcon={<ArrowLeft className="size-4" />}>
            Back to Profile
          </Button>
        </Link>
      </motion.div>

      <motion.div variants={FADE_IN_UP}>
        <h1 className="text-2xl font-bold text-[var(--foreground)]">Edit Profile</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-1">
          Update your personal information and public profile.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        <motion.div variants={FADE_IN_UP}>
          <Card>
            <CardHeader><CardTitle className="text-base">Avatar</CardTitle></CardHeader>
            <CardBody className="pt-0 flex flex-col sm:flex-row items-center gap-6">
              <div className="size-24 rounded-full bg-[var(--muted)] flex items-center justify-center border border-[var(--border)] overflow-hidden">
                {user?.avatar ? (
                  <Image src={user.avatar} alt={user.name} width={96} height={96} className="w-full h-full object-cover" />
                ) : (
                  <User className="size-10 text-[var(--muted-foreground)]" />
                )}
              </div>
              <div className="flex flex-col gap-2 items-center sm:items-start text-center sm:text-left">
                <Button type="button" variant="outline" size="sm" leadingIcon={<Upload className="size-4" />}>
                  Upload New Avatar
                </Button>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Recommended size: 256x256px. Max 2MB.
                </p>
              </div>
            </CardBody>
          </Card>
        </motion.div>

        <motion.div variants={FADE_IN_UP}>
          <Card>
            <CardHeader><CardTitle className="text-base">Basic Information</CardTitle></CardHeader>
            <CardBody className="pt-0 flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  value={user?.email || 'jane@example.com'}
                  disabled
                  className="bg-[var(--muted)]/50"
                />
                <p className="text-[10px] text-[var(--muted-foreground)]">
                  To change your email, please go to Account Settings.
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="name">Display Name <span className="text-[var(--destructive)]">*</span></Label>
                <Input
                  id="name"
                  error={errors.name?.message}
                  disabled={isSubmitting}
                  {...register('name')}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder="e.g. San Francisco, CA"
                  error={errors.location?.message}
                  disabled={isSubmitting}
                  {...register('location')}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  rows={4}
                  placeholder="Tell us a little bit about yourself..."
                  disabled={isSubmitting}
                  {...register('bio')}
                />
                <div className="flex justify-between items-center text-xs mt-1">
                  {errors.bio ? (
                    <span className="text-[var(--destructive)]">{errors.bio.message}</span>
                  ) : (
                    <span className="text-[var(--muted-foreground)]">Brief description for your profile.</span>
                  )}
                </div>
              </div>
            </CardBody>
          </Card>
        </motion.div>

        {/* Actions */}
        <motion.div variants={FADE_IN_UP} className="flex items-center justify-end gap-3">
          <Link href="/profile">
            <Button type="button" variant="outline" disabled={isSubmitting}>
              Cancel
            </Button>
          </Link>
          <Button type="submit" isLoading={isSubmitting} disabled={!isDirty} leadingIcon={<Save className="size-4" />}>
            Save Profile
          </Button>
        </motion.div>
      </form>
    </motion.div>
  )
}
