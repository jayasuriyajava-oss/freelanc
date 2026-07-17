// ─── Recruitment Types ────────────────────────────────────────────────────────

export type JobType = 'full-time' | 'part-time' | 'contract' | 'internship' | 'freelance'
export type ExperienceLevel = 'entry' | 'mid' | 'senior' | 'lead' | 'executive'
export type ApplicationStatus = 'applied' | 'screening' | 'interview' | 'offer' | 'rejected' | 'withdrawn'

export interface Company {
  id: string
  name: string
  description: string | null
  logoUrl: string | null
  website: string | null
  industry: string | null
  size: string | null
  location: string | null
  isVerified: boolean
  _count: {
    jobPosts: number
  }
}

export interface JobPost {
  id: string
  title: string
  description: string
  requirements: string | null
  salaryMin: number | null
  salaryMax: number | null
  currency: string
  location: string | null
  isRemote: boolean
  jobType: JobType
  experienceLevel: ExperienceLevel
  skills: string[]
  isActive: boolean
  company: Company
  _count: {
    applications: number
  }
  hasApplied: boolean
  createdAt: string
  updatedAt: string
}

export interface JobApplication {
  id: string
  coverLetter: string | null
  resumeUrl: string | null
  status: ApplicationStatus
  job: JobPost
  createdAt: string
  updatedAt: string
}

export interface CreateJobInput {
  title: string
  description: string
  requirements?: string
  salaryMin?: number
  salaryMax?: number
  currency?: string
  location?: string
  isRemote?: boolean
  jobType: JobType
  experienceLevel: ExperienceLevel
  skills: string[]
  companyId: string
}

export interface ApplyJobInput {
  coverLetter?: string
  resumeUrl?: string
}
