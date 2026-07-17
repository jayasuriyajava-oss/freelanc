'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { createJobPost } from '@/actions/jobs'
import { Loader2 } from 'lucide-react'
import { useToast } from '@/components/ui/toast'

const jobSchema = z.object({
  companyName: z.string().min(1, 'Company Name is required'),
  companyLogo: z.string().optional(),
  title: z.string().min(3, 'Job Title must be at least 3 characters'),
  employmentType: z.enum(['full-time', 'part-time', 'contract', 'freelance', 'internship']),
  workplaceType: z.enum(['remote', 'hybrid', 'onsite']),
  experienceLevel: z.enum(['entry', 'mid', 'senior', 'lead', 'executive']),
  salaryMin: z.string().optional(),
  salaryMax: z.string().optional(),
  currency: z.string().default('USD'),
  location: z.string().optional(),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  applicationLink: z.string().url().optional().or(z.literal('')),
  contactEmail: z.string().email().optional().or(z.literal('')),
  skills: z.string() // We will split by comma
})

type JobFormValues = z.infer<typeof jobSchema>

interface PostJobModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function PostJobModal({ open, onOpenChange, onSuccess }: PostJobModalProps) {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [saveDraftLoading, setSaveDraftLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<JobFormValues>({
    resolver: zodResolver(jobSchema) as any,
    defaultValues: {
      employmentType: 'full-time',
      workplaceType: 'remote',
      experienceLevel: 'mid',
      currency: 'USD',
    }
  })

  async function onSubmit(data: JobFormValues, status: 'published' | 'draft') {
    if (status === 'published') setIsSubmitting(true)
    else setSaveDraftLoading(true)

    try {
      const skillsArray = data.skills ? data.skills.split(',').map(s => s.trim()).filter(Boolean) : []
      
      await createJobPost({
        ...data,
        skills: skillsArray,
        status,
      } as any)

      toast({
        title: status === 'published' ? 'Job posted successfully!' : 'Draft saved!',
        variant: 'success'
      })
      onSuccess()
      onOpenChange(false)
    } catch (error: any) {
      toast({
        title: error.message || 'Something went wrong',
        variant: 'error'
      })
    } finally {
      setIsSubmitting(false)
      setSaveDraftLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => onOpenChange(false)}
      title="Post a Job"
      description="Find your next great hire. Fill out the details below."
      size="xl"
    >
      <form className="space-y-6 mt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="companyName">Company Name *</Label>
            <Input
              id="companyName"
              {...register('companyName')}
              error={errors.companyName?.message}
            />
            {errors.companyName && <p className="text-sm text-red-500">{errors.companyName.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="companyLogo">Company Logo URL</Label>
            <Input id="companyLogo" {...register('companyLogo')} placeholder="https://..." />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="title">Job Title *</Label>
            <Input
              id="title"
              {...register('title')}
              placeholder="e.g. Senior Frontend Engineer"
              error={errors.title?.message}
            />
            {errors.title && <p className="text-sm text-red-500">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="employmentType">Employment Type</Label>
            <select 
              id="employmentType" 
              {...register('employmentType')}
              className="w-full h-10 px-3 py-2 rounded-md border border-[var(--border)] bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] text-[var(--foreground)]"
            >
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="freelance">Freelance</option>
              <option value="internship">Internship</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="workplaceType">Workplace Type</Label>
            <select 
              id="workplaceType" 
              {...register('workplaceType')}
              className="w-full h-10 px-3 py-2 rounded-md border border-[var(--border)] bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] text-[var(--foreground)]"
            >
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">On-site</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="experienceLevel">Experience Level</Label>
            <select 
              id="experienceLevel" 
              {...register('experienceLevel')}
              className="w-full h-10 px-3 py-2 rounded-md border border-[var(--border)] bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] text-[var(--foreground)]"
            >
              <option value="entry">Entry Level</option>
              <option value="mid">Mid Level</option>
              <option value="senior">Senior</option>
              <option value="lead">Lead / Manager</option>
              <option value="executive">Executive</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location (if hybrid/onsite)</Label>
            <Input id="location" {...register('location')} placeholder="e.g. San Francisco, CA" />
          </div>

          <div className="space-y-2 flex gap-2 col-span-1 md:col-span-2 items-end">
            <div className="flex-1">
              <Label htmlFor="salaryMin">Min Salary</Label>
              <Input id="salaryMin" type="number" {...register('salaryMin')} placeholder="e.g. 100000" />
            </div>
            <div className="flex-1">
              <Label htmlFor="salaryMax">Max Salary</Label>
              <Input id="salaryMax" type="number" {...register('salaryMax')} placeholder="e.g. 150000" />
            </div>
            <div className="w-24">
              <Label htmlFor="currency">Currency</Label>
              <Input id="currency" {...register('currency')} defaultValue="USD" />
            </div>
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="skills">Skills (comma separated)</Label>
            <Input id="skills" {...register('skills')} placeholder="React, TypeScript, Next.js" />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="description">Job Description *</Label>
            <Textarea
              id="description"
              {...register('description')}
              rows={6}
              placeholder="Describe the role, responsibilities, and requirements..."
              variant={errors.description ? 'destructive' : 'default'}
            />
            {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="applicationLink">Application Link</Label>
            <Input id="applicationLink" {...register('applicationLink')} placeholder="https://..." />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="contactEmail">Contact Email (alternative)</Label>
            <Input id="contactEmail" type="email" {...register('contactEmail')} placeholder="hr@company.com" />
          </div>
        </div>

        <div className="flex justify-between mt-8 pt-6 border-t border-[var(--border)]">
          <Button 
            type="button" 
            variant="outline" 
            onClick={handleSubmit((d) => onSubmit(d as any, 'draft'))}
            disabled={saveDraftLoading || isSubmitting}
          >
            {saveDraftLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Save Draft
          </Button>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              type="button" 
              onClick={handleSubmit((d) => onSubmit(d as any, 'published'))}
              disabled={isSubmitting || saveDraftLoading}
            >
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Publish Job
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
