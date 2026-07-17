// ─── Profile Types ────────────────────────────────────────────────────────────

export interface UserSkill {
  id: string
  name: string
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert'
  endorsed: number
}

export interface WorkExperience {
  id: string
  company: string
  title: string
  location: string | null
  startDate: string
  endDate: string | null
  isCurrent: boolean
  description: string | null
  logoUrl: string | null
}

export interface Education {
  id: string
  institution: string
  degree: string | null
  field: string | null
  startDate: string
  endDate: string | null
  isCurrent: boolean
  grade: string | null
  description: string | null
  logoUrl: string | null
}

export interface Portfolio {
  id: string
  title: string
  description: string | null
  url: string | null
  imageUrl: string | null
  tags: string[]
  isFeatured: boolean
}

export interface PublicProfile {
  id: string
  name: string
  username: string | null
  avatarUrl: string | null
  bannerUrl: string | null
  bio: string | null
  headline: string | null
  location: string | null
  website: string | null
  githubUrl: string | null
  linkedinUrl: string | null
  twitterUrl: string | null
  role: string
  level: number
  xp: number
  isRecruiter: boolean
  skills: UserSkill[]
  workExperience: WorkExperience[]
  education: Education[]
  portfolio: Portfolio[]
  _count: {
    posts: number
    followers: number
    following: number
  }
  isFollowing: boolean
  createdAt: string
}
