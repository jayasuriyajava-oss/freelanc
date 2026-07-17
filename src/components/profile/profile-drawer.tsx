'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useProfileStore } from '@/store/profile'
import { Drawer } from '@/components/ui/drawer'
import { createClient } from '@/lib/supabase/client'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { MessageSquare, UserPlus, Share, Flag, Edit, Loader2, Image as ImageIcon } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { AvatarUpload } from './avatar-upload'
import { createOrGetConversation } from '@/actions/messages'

export function ProfileDrawer() {
  const { isOpen, profileId, closeProfile } = useProfileStore()
  const [profile, setProfile] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSelf, setIsSelf] = useState(false)
  const [isMessaging, setIsMessaging] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)
  const [isFollowing, setIsFollowing] = useState(false)
  const [isFollowingLoading, setIsFollowingLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    async function loadProfile() {
      setIsLoading(true)
      const supabase = createClient()
      
      // Check if it's the current user
      const { data: { user } } = await supabase.auth.getUser()
      setIsSelf(user?.id === profileId)

      try {
        const res = await fetch(`/api/users/${profileId}`)
        if (res.ok) {
          const data = await res.json()
          setProfile(data)
          setIsFollowing(data.isFollowing)
        } else {
          // Fallback mock while API is being wired up
          setProfile({
            id: profileId,
            name: 'Community Member',
            username: null,
            bio: 'LifeQuest AI Community Member',
            location: null,
            website: null,
            avatarUrl: null,
            bannerUrl: null,
            _count: { followers: 0, following: 0 },
            level: 1,
            xp: 0,
            skills: []
          })
          setIsFollowing(false)
        }
      } catch {
        setProfile(null)
        setIsFollowing(false)
      } finally {
        setIsLoading(false)
      }
    }

    if (isOpen && profileId) {
      loadProfile()
    }
    return () => {
      setProfile(null)
      setIsFollowing(false)
    }
  }, [isOpen, profileId])

  async function handleMessage() {
    if (!profile?.id) return
    setIsMessaging(true)
    try {
      const conversationId = await createOrGetConversation(profile.id)
      closeProfile()
      router.push(`/messages?conv=${conversationId}`)
    } catch (e: any) {
      alert(e.message)
    } finally {
      setIsMessaging(false)
    }
  }

  async function handleConnect() {
    if (!profile?.id) return
    setIsConnecting(true)
    try {
      const { sendConnectionRequest } = await import('@/actions/connections')
      await sendConnectionRequest(profile.id)
      alert('Connection request sent!')
    } catch (e: any) {
      alert(e.message)
    } finally {
      setIsConnecting(false)
    }
  }

  async function handleFollow() {
    if (!profile?.id || isFollowingLoading) return
    setIsFollowingLoading(true)
    try {
      const res = await fetch(`/api/users/${profile.id}/follow`, {
        method: 'POST',
      })
      if (res.ok) {
        const data = await res.json()
        setIsFollowing(data.following)
        setProfile((prev: any) => {
          if (!prev) return prev
          const diff = data.following ? 1 : -1
          return {
            ...prev,
            _count: {
              ...prev._count,
              followers: Math.max(0, (prev._count?.followers ?? 0) + diff),
            },
          }
        })
      }
    } catch (e: any) {
      console.error(e)
    } finally {
      setIsFollowingLoading(false)
    }
  }


  if (!isOpen) return null

  return (
    <Drawer
      open={isOpen}
      onClose={closeProfile}
      placement="right"
      size="md"
    >
      {isLoading || !profile ? (
        <div className="space-y-4">
          <Skeleton className="h-48 w-full rounded-none" />
          <div className="px-6 space-y-4">
            <Skeleton className="h-24 w-24 rounded-full -mt-12 border-4 border-[var(--popover)]" />
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-20 w-full" />
          </div>
        </div>
      ) : (
        <div className="flex flex-col h-full overflow-hidden pb-6 relative">
          {/* Cover Photo */}
          <div className="h-40 w-full bg-gradient-to-r from-blue-600 to-indigo-600 relative group">
            {profile.bannerUrl && (
              <img src={profile.bannerUrl} alt="Cover" className="w-full h-full object-cover" />
            )}
            {isSelf && (
              <Button size="sm" variant="secondary" className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <ImageIcon className="w-4 h-4" />
              </Button>
            )}
          </div>

          {/* Profile Info */}
          <div className="px-6 flex-1 overflow-y-auto">
            <div className="flex justify-between items-start -mt-12 mb-4 relative">
              <div className="relative group">
                {isSelf ? (
                  <AvatarUpload
                    userId={profile.id}
                    name={profile.name}
                    currentUrl={profile.avatarUrl}
                    size="xl"
                    className="-mt-12"
                    onUploadComplete={(url) => setProfile({ ...profile, avatarUrl: url })}
                  />
                ) : (
                  <Avatar
                    src={profile.avatarUrl ?? undefined}
                    fallback={profile.name}
                    size="xl"
                    className="border-4 border-[var(--popover)] h-24 w-24 bg-primary text-primary-foreground text-2xl font-bold -mt-12"
                  />
                )}
              </div>
              <div className="mt-14 flex flex-wrap gap-2">
                {isSelf ? (
                  <Button variant="outline" size="sm">
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Profile
                  </Button>
                ) : (
                  <>
                    <Button 
                      size="sm" 
                      onClick={handleConnect}
                      disabled={isConnecting}
                    >
                      {isConnecting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UserPlus className="w-4 h-4 mr-2" />}
                      Connect
                    </Button>
                    <Button 
                      variant={isFollowing ? "secondary" : "outline"} 
                      size="sm" 
                      onClick={handleFollow} 
                      disabled={isFollowingLoading}
                    >
                      {isFollowingLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      {isFollowing ? 'Following' : 'Follow'}
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleMessage} disabled={isMessaging}>
                      {isMessaging ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <MessageSquare className="w-4 h-4 mr-2" />}
                      Message
                    </Button>
                  </>
                )}
              </div>
            </div>

            <div className="mb-6">
              <h1 className="text-2xl font-bold">{profile.name}</h1>
              <p className="text-[var(--muted-foreground)]">{profile.username ? `@${profile.username}` : ''}</p>
              
              <div className="flex gap-4 mt-2 text-sm">
                <div><span className="font-semibold text-[var(--foreground)]">{profile._count?.followers ?? 0}</span> <span className="text-[var(--muted-foreground)]">Followers</span></div>
                <div><span className="font-semibold text-[var(--foreground)]">{profile._count?.following ?? 0}</span> <span className="text-[var(--muted-foreground)]">Following</span></div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="font-semibold mb-2">About</h3>
                <p className="text-sm text-[var(--foreground)]/80 leading-relaxed">{profile.bio}</p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill: any) => (
                    <Badge key={skill.name} variant="secondary">
                      {skill.name}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center bg-[var(--muted)] p-4 rounded-lg">
                <div className="flex flex-col">
                  <span className="text-sm font-semibold">Level {profile.level}</span>
                  <span className="text-xs text-[var(--muted-foreground)]">{profile.xp} XP</span>
                </div>
                <Badge variant="default" className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0">
                  Pro Member
                </Badge>
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-[var(--border)] flex gap-2">
              <Button variant="ghost" className="flex-1">
                <Share className="w-4 h-4 mr-2" />
                Share
              </Button>
              {!isSelf && (
                <Button variant="ghost" className="flex-1 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20">
                  <Flag className="w-4 h-4 mr-2" />
                  Report
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </Drawer>
  )
}
