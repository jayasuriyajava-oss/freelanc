'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, MapPin, Briefcase, DollarSign, Clock, Building, ChevronDown, Check } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'

interface Company {
  id: string
  name: string
  logoUrl: string | null
  location: string | null
  isVerified: boolean
}

interface JobPost {
  id: string
  title: string
  jobType: string
  experienceLevel: string
  salaryMin: number | null
  salaryMax: number | null
  currency: string
  location: string | null
  isRemote: boolean
  skills: string[]
  company: Company
  createdAt: string
  hasApplied: boolean
}

function timeAgoShort(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 86400) return 'Today'
  if (seconds < 172800) return 'Yesterday'
  return `${Math.floor(seconds / 86400)}d ago`
}

function JobCard({ job }: { job: JobPost }) {
  const salaryText = job.salaryMin && job.salaryMax 
    ? `${job.currency}${job.salaryMin.toLocaleString()} - ${job.currency}${job.salaryMax.toLocaleString()}`
    : job.salaryMin ? `${job.currency}${job.salaryMin.toLocaleString()}+` : 'Not specified'

  return (
    <motion.div variants={FADE_IN_UP} className="bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] p-5 hover:border-[var(--primary)]/50 transition-colors group cursor-pointer">
      <div className="flex gap-4">
        {/* Company Logo */}
        <div className="size-12 rounded-lg bg-[var(--muted)] flex items-center justify-center shrink-0 border border-[var(--border)] overflow-hidden">
          {job.company.logoUrl ? (
            <img src={job.company.logoUrl} alt={job.company.name} className="w-full h-full object-cover" />
          ) : (
            <Building className="size-6 text-[var(--muted-foreground)]" />
          )}
        </div>
        
        {/* Job Details */}
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start gap-2">
            <div>
              <h3 className="text-lg font-semibold text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors truncate">
                {job.title}
              </h3>
              <p className="text-sm text-[var(--muted-foreground)] flex items-center gap-1.5 mt-0.5">
                {job.company.name} {job.company.isVerified && <span title="Verified"><Check className="size-3 text-[var(--success)]" /></span>}
              </p>
            </div>
            {job.hasApplied && (
              <Badge variant="secondary" className="shrink-0 bg-[var(--success)]/10 text-[var(--success)] hover:bg-[var(--success)]/20">
                Applied
              </Badge>
            )}
          </div>
          
          <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-xs text-[var(--muted-foreground)]">
            <div className="flex items-center gap-1">
              <MapPin className="size-3.5" /> {job.isRemote ? 'Remote' : job.location || 'Location not specified'}
            </div>
            <div className="flex items-center gap-1">
              <Briefcase className="size-3.5" /> <span className="capitalize">{job.jobType.replace('-', ' ')}</span>
            </div>
            <div className="flex items-center gap-1">
              <DollarSign className="size-3.5" /> {salaryText}
            </div>
            <div className="flex items-center gap-1">
              <Clock className="size-3.5" /> {timeAgoShort(job.createdAt)}
            </div>
          </div>
          
          <div className="flex flex-wrap gap-1.5 mt-4">
            {job.skills.slice(0, 5).map(skill => (
              <Badge key={skill} variant="outline" size="sm" className="font-normal text-xs">
                {skill}
              </Badge>
            ))}
            {job.skills.length > 5 && (
              <Badge variant="outline" size="sm" className="font-normal text-xs text-[var(--muted-foreground)]">
                +{job.skills.length - 5}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

import { PostJobModal } from '@/components/jobs/post-job-modal'

export default function JobsPage() {
  const [search, setSearch] = React.useState('')
  const [typeFilter, setTypeFilter] = React.useState('')
  const [jobs, setJobs] = React.useState<JobPost[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [isPostModalOpen, setIsPostModalOpen] = React.useState(false)

  const fetchJobs = React.useCallback(async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (typeFilter) params.set('type', typeFilter)
      
      const res = await fetch(`/api/jobs?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        setJobs(data.jobs)
      }
    } catch (error) {
      console.error('Failed to load jobs', error)
    } finally {
      setIsLoading(false)
    }
  }, [search, typeFilter])

  React.useEffect(() => {
    const timer = setTimeout(fetchJobs, 300)
    return () => clearTimeout(timer)
  }, [fetchJobs])

  return (
    <div className="max-w-5xl mx-auto py-6">
      <PostJobModal 
        open={isPostModalOpen} 
        onOpenChange={setIsPostModalOpen} 
        onSuccess={fetchJobs} 
      />

      {/* Header */}
      <motion.div variants={FADE_IN_UP} initial="initial" animate="animate" className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Opportunities</h1>
        <p className="text-[var(--muted-foreground)] mt-2 text-sm">
          Find your next role, gig, or co-founder in the LifeQuest AI community.
        </p>
      </motion.div>
      
      {/* Search & Filters */}
      <motion.div variants={FADE_IN_UP} initial="initial" animate="animate" className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1">
          <Input 
            placeholder="Search roles, skills, or companies..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leadingIcon={<Search className="size-4" />}
            className="w-full"
          />
        </div>
        <div className="flex gap-2">
          <select 
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-10 px-3 py-2 rounded-md border border-[var(--border)] bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] text-[var(--foreground)]"
          >
            <option value="">All Types</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="contract">Contract</option>
            <option value="freelance">Freelance</option>
            <option value="internship">Internship</option>
          </select>
          <Button variant="default" onClick={() => setIsPostModalOpen(true)}>Post a Job</Button>
        </div>
      </motion.div>
      
      {/* Job List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] p-5 h-36 animate-pulse" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-16 bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)]">
          <Briefcase className="size-12 text-[var(--muted-foreground)] mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold text-[var(--foreground)]">No opportunities found</h3>
          <p className="text-sm text-[var(--muted-foreground)] mt-1 max-w-md mx-auto">
            We couldn't find any roles matching your current search criteria. Try adjusting your filters or search terms.
          </p>
          <Button variant="outline" className="mt-6" onClick={() => { setSearch(''); setTypeFilter('') }}>
            Clear Filters
          </Button>
        </div>
      ) : (
        <motion.div variants={STAGGER_CHILDREN} initial="initial" animate="animate" className="space-y-4">
          {jobs.map(job => (
            <JobCard key={job.id} job={job} />
          ))}
        </motion.div>
      )}
    </div>
  )
}
