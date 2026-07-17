'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { requestSpace } from '@/actions/spaces'
import { Loader2, Globe, Lock, Users, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

const spaceSchema = z.object({
  name: z.string().min(3, 'Space name must be at least 3 characters').max(50),
  category: z.string().min(1, 'Please select a category'),
  description: z.string().min(10, 'Description must be at least 10 characters').max(500),
  purpose: z.string().min(10, 'Purpose must be at least 10 characters').max(300),
  visibility: z.enum(['public', 'private']),
  approvalRequired: z.boolean(),
  rules: z.string().optional(),
})

type SpaceFormValues = z.infer<typeof spaceSchema>

const CATEGORIES = [
  'Software Engineering', 'Artificial Intelligence', 'Web Development',
  'UI/UX Design', 'Mobile Development', 'Data Science', 'Cybersecurity',
  'DevOps & Cloud', 'Open Source', 'Career & Jobs', 'Entrepreneurship',
  'Gaming', 'Blockchain & Web3', 'Other'
]

interface RequestSpaceModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function RequestSpaceModal({ open, onOpenChange, onSuccess }: RequestSpaceModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<SpaceFormValues>({
    resolver: zodResolver(spaceSchema),
    defaultValues: {
      visibility: 'public',
      approvalRequired: false,
    }
  })

  const visibility = watch('visibility')
  const approvalRequired = watch('approvalRequired')

  async function onSubmit(data: SpaceFormValues) {
    setIsSubmitting(true)
    try {
      await requestSpace({
        name: data.name,
        category: data.category,
        description: data.description,
        purpose: data.purpose,
        visibility: data.visibility,
        approvalRequired: data.approvalRequired,
        rules: data.rules || '',
      })
      setSubmitted(true)
      onSuccess?.()
    } catch (error: any) {
      alert(error.message || 'Failed to submit request')
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleClose() {
    setSubmitted(false)
    onOpenChange(false)
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Request a Space"
      description="Create a dedicated community space. Our team will review your request within 48 hours."
      size="xl"
    >
      <AnimatePresence mode="wait">
        {submitted ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-4 py-10 text-center"
          >
            <div className="size-16 rounded-full bg-green-100 dark:bg-green-950 flex items-center justify-center">
              <CheckCircle className="size-8 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Request Submitted!</h3>
              <p className="text-sm text-[var(--muted-foreground)] mt-2 max-w-sm">
                Your space request is now <span className="font-medium text-amber-500">pending review</span>. 
                You'll be notified once it's approved.
              </p>
            </div>
            <Button onClick={handleClose} className="mt-2">Done</Button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-5 mt-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="space-name">Space Name *</Label>
                <Input
                  id="space-name"
                  {...register('name')}
                  placeholder="e.g. Next.js Enthusiasts"
                />
                {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="space-category">Category *</Label>
                <select
                  id="space-category"
                  {...register('category')}
                  className="w-full h-10 px-3 py-2 rounded-md border border-[var(--border)] bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] text-[var(--foreground)]"
                >
                  <option value="">Select a category...</option>
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                {errors.category && <p className="text-sm text-red-500">{errors.category.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Visibility</Label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setValue('visibility', 'public')}
                    className={cn(
                      'flex-1 flex items-center gap-2 justify-center px-3 py-2 rounded-md border text-sm transition-all',
                      visibility === 'public'
                        ? 'border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]'
                        : 'border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--foreground)]/30'
                    )}
                  >
                    <Globe className="size-4" /> Public
                  </button>
                  <button
                    type="button"
                    onClick={() => setValue('visibility', 'private')}
                    className={cn(
                      'flex-1 flex items-center gap-2 justify-center px-3 py-2 rounded-md border text-sm transition-all',
                      visibility === 'private'
                        ? 'border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]'
                        : 'border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--foreground)]/30'
                    )}
                  >
                    <Lock className="size-4" /> Private
                  </button>
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="space-description">Description *</Label>
                <Textarea
                  id="space-description"
                  {...register('description')}
                  rows={3}
                  placeholder="Describe what this space is about..."
                />
                {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="space-purpose">Purpose & Goals *</Label>
                <Textarea
                  id="space-purpose"
                  {...register('purpose')}
                  rows={2}
                  placeholder="What do you hope to achieve with this space?"
                />
                {errors.purpose && <p className="text-sm text-red-500">{errors.purpose.message}</p>}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="space-rules">Community Rules (optional, one per line)</Label>
                <Textarea
                  id="space-rules"
                  {...register('rules')}
                  rows={3}
                  placeholder="1. Be respectful&#10;2. No spam&#10;3. Stay on topic"
                />
              </div>

              <div className="md:col-span-2">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div
                    onClick={() => setValue('approvalRequired', !approvalRequired)}
                    className={cn(
                      'relative w-10 h-6 rounded-full transition-colors cursor-pointer',
                      approvalRequired ? 'bg-[var(--primary)]' : 'bg-[var(--muted)]'
                    )}
                  >
                    <span className={cn(
                      'absolute top-1 left-1 size-4 rounded-full bg-white shadow transition-transform',
                      approvalRequired ? 'translate-x-4' : 'translate-x-0'
                    )} />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-medium">
                      <Users className="size-4" /> Require Approval to Join
                    </div>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      Members must be approved before they can join this space
                    </p>
                  </div>
                </label>
              </div>
            </div>

            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg text-sm">
              <p className="text-amber-600 dark:text-amber-400 font-medium">📋 Review Process</p>
              <p className="text-amber-700/80 dark:text-amber-300/80 mt-1 text-xs">
                Spaces are reviewed by our team within 48 hours. You'll be notified by email and in-app when your space is approved or rejected.
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border)]">
              <Button type="button" variant="outline" onClick={handleClose}>Cancel</Button>
              <Button
                type="button"
                onClick={handleSubmit(onSubmit)}
                disabled={isSubmitting}
              >
                {isSubmitting && <Loader2 className="size-4 mr-2 animate-spin" />}
                Submit Request
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </Modal>
  )
}
