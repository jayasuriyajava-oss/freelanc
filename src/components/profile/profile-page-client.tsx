'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { MapPin, Link as LinkIcon, MessageSquare, UserPlus, UserCheck, Calendar, Briefcase, GraduationCap, Code } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/toast'
import { Feed } from '@/components/community/feed'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'

interface ProfileData {
  id: string
  name: string | null
  username: string | null
  avatarUrl: string | null
  headline: string | null
  bio: string | null
  location: string | null
  website: string | null
  githubUrl: string | null
  linkedinUrl: string | null
  twitterUrl: string | null
  role: string
  level: number
  xp: number
  createdAt: string
  _count: { posts: number; followers: number; following: number }
  isFollowing: boolean
  skills: any[]
  experience: any[]
  education: any[]
  portfolio: any[]
}

interface ProfilePageClientProps {
  initialProfile: ProfileData
  currentUserId: string | null
}

export function ProfilePageClient({ initialProfile, currentUserId }: ProfilePageClientProps) {
  const { toast } = useToast()
  const [profile, setProfile] = React.useState(initialProfile)
  const [isFollowing, setIsFollowing] = React.useState(initialProfile.isFollowing)
  const [followerCount, setFollowerCount] = React.useState(initialProfile._count.followers)
  const [isLoadingFollow, setIsLoadingFollow] = React.useState(false)
  
  const isOwnProfile = currentUserId === profile.id

  const handleFollow = async () => {
    if (!currentUserId) {
      toast({ title: 'Sign in to follow users', variant: 'error' })
      return
    }
    
    setIsLoadingFollow(true)
    const prev = isFollowing
    setIsFollowing(!isFollowing)
    setFollowerCount(c => c + (isFollowing ? -1 : 1))
    
    try {
      const res = await fetch(`/api/users/${profile.id}/follow`, { method: 'POST' })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setIsFollowing(data.following)
    } catch {
      setIsFollowing(prev)
      setFollowerCount(c => c + (isFollowing ? 1 : -1))
      toast({ title: 'Failed to update follow status', variant: 'error' })
    } finally {
      setIsLoadingFollow(false)
    }
  }

  const joinDate = new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <div className="max-w-4xl mx-auto py-6 space-y-6">
      {/* Profile Header */}
      <motion.div variants={STAGGER_CHILDREN} initial="initial" animate="animate" className="bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] overflow-hidden">
        {/* Banner */}
        <div className="h-32 md:h-48 bg-gradient-to-r from-[var(--primary)]/20 to-[var(--primary)]/40 relative" />
        
        <div className="px-6 pb-6 relative">
          <div className="flex flex-col md:flex-row gap-4 md:gap-6 md:items-end -mt-12 md:-mt-16 mb-4">
            <Avatar
              src={profile.avatarUrl ?? undefined}
              fallback={profile.name ?? 'U'}
              className="w-24 h-24 md:w-32 md:h-32 border-4 border-[var(--card)] text-2xl md:text-4xl shadow-md"
            />
            
            <div className="flex-1 min-w-0 pb-2">
              <h1 className="text-2xl font-bold text-[var(--foreground)] truncate">{profile.name}</h1>
              <p className="text-[var(--muted-foreground)]">@{profile.username || profile.id.slice(0, 8)}</p>
            </div>
            
            <div className="flex gap-2 pb-2">
              {!isOwnProfile && (
                <>
                  <Button variant="outline" leadingIcon={<MessageSquare className="size-4" />}>
                    Message
                  </Button>
                  <Button 
                    variant={isFollowing ? 'outline' : 'default'}
                    onClick={handleFollow}
                    disabled={isLoadingFollow}
                    leadingIcon={isFollowing ? <UserCheck className="size-4" /> : <UserPlus className="size-4" />}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </Button>
                </>
              )}
              {isOwnProfile && (
                <Button variant="outline" onClick={() => window.location.href = '/settings/profile'}>
                  Edit Profile
                </Button>
              )}
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-[var(--foreground)]">{profile.headline}</p>
              {profile.bio && <p className="text-sm text-[var(--muted-foreground)] mt-2 whitespace-pre-wrap">{profile.bio}</p>}
            </div>
            
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--muted-foreground)]">
              {profile.location && (
                <div className="flex items-center gap-1.5">
                  <MapPin className="size-4" /> {profile.location}
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Calendar className="size-4" /> Joined {joinDate}
              </div>
              {profile.website && (
                <a href={profile.website} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-[var(--primary)] hover:underline">
                  <LinkIcon className="size-4" /> {new URL(profile.website).hostname}
                </a>
              )}
            </div>
            
            <div className="flex gap-6 pt-2 border-t border-[var(--border)]">
              <div className="flex flex-col">
                <span className="text-lg font-semibold text-[var(--foreground)]">{profile._count.posts}</span>
                <span className="text-xs text-[var(--muted-foreground)]">Posts</span>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-semibold text-[var(--foreground)]">{followerCount}</span>
                <span className="text-xs text-[var(--muted-foreground)]">Followers</span>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-semibold text-[var(--foreground)]">{profile._count.following}</span>
                <span className="text-xs text-[var(--muted-foreground)]">Following</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Profile Content */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_300px] gap-6 items-start">
        <div className="space-y-6">
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] p-5">
            <h3 className="font-semibold text-lg text-[var(--foreground)] mb-4">Recent Posts</h3>
            <Feed currentUserId={currentUserId} activeTab="latest" category={null} authorId={profile.id} />
          </div>
        </div>
        
        <div className="space-y-6">
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] p-5">
            <h3 className="font-semibold text-[var(--foreground)] mb-3">About</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Role</span>
                <span className="font-medium text-[var(--foreground)] capitalize">{profile.role.toLowerCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Level</span>
                <span className="font-medium text-[var(--foreground)]">{profile.level}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">XP</span>
                <span className="font-medium text-[var(--foreground)]">{profile.xp}</span>
              </div>
            </div>
          </div>
          
          {(profile.githubUrl || profile.linkedinUrl || profile.twitterUrl) && (
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] p-5">
              <h3 className="font-semibold text-[var(--foreground)] mb-3">Links</h3>
              <div className="flex gap-2">
                {profile.githubUrl && (
                  <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="p-2 bg-[var(--muted)] hover:bg-[var(--muted-foreground)]/20 rounded-md transition-colors text-[var(--foreground)]">
                    <LinkIcon className="size-4" />
                  </a>
                )}
                {profile.linkedinUrl && (
                  <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="p-2 bg-[var(--muted)] hover:bg-[var(--muted-foreground)]/20 rounded-md transition-colors text-[#0A66C2]">
                    <LinkIcon className="size-4" />
                  </a>
                )}
                {profile.twitterUrl && (
                  <a href={profile.twitterUrl} target="_blank" rel="noreferrer" className="p-2 bg-[var(--muted)] hover:bg-[var(--muted-foreground)]/20 rounded-md transition-colors text-[#1DA1F2]">
                    <LinkIcon className="size-4" />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
