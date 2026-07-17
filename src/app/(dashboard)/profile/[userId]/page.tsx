import * as React from 'react'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { getCurrentUserId } from '@/lib/auth-server'
import { ProfilePageClient } from '@/components/profile/profile-page-client'

interface ProfilePageProps {
  params: Promise<{ userId: string }>
}

export async function generateMetadata({ params }: ProfilePageProps): Promise<Metadata> {
  const { userId } = await params
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { name: true, username: true, headline: true },
  })

  if (!user) return { title: 'Profile not found | LifeQuest AI' }

  return {
    title: `${user.name} (@${user.username || userId.slice(0, 8)}) | LifeQuest AI`,
    description: user.headline || `Check out ${user.name}'s profile on LifeQuest AI.`,
  }
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { userId } = await params
  const currentUserId = await getCurrentUserId()

  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      username: true,
      avatarUrl: true,
      headline: true,
      bio: true,
      location: true,
      website: true,
      githubUrl: true,
      linkedinUrl: true,
      twitterUrl: true,
      role: true,
      level: true,
      xp: true,
      createdAt: true,
      _count: {
        select: {
          posts: true,
          followers: true,
          following: true,
        },
      },
      skills: true,
      workExperience: { orderBy: { startDate: 'desc' } },
      education: { orderBy: { startDate: 'desc' } },
      portfolio: { orderBy: { createdAt: 'desc' } },
    },
  })

  if (!user) {
    notFound()
  }

  let isFollowing = false
  if (currentUserId && currentUserId !== userId) {
    const follow = await db.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: currentUserId,
          followingId: userId,
        },
      },
    })
    isFollowing = !!follow
  }

  const profileData = {
    ...user,
    isFollowing,
    createdAt: user.createdAt.toISOString(),
    experience: user.workExperience.map((e: any) => ({
      ...e,
      startDate: e.startDate.toISOString(),
      endDate: e.endDate?.toISOString() || null,
      createdAt: e.createdAt.toISOString(),
      updatedAt: e.updatedAt.toISOString(),
    })),
    education: user.education.map((e: any) => ({
      ...e,
      startDate: e.startDate.toISOString(),
      endDate: e.endDate?.toISOString() || null,
      createdAt: e.createdAt.toISOString(),
      updatedAt: e.updatedAt.toISOString(),
    })),
    portfolio: user.portfolio.map((p: any) => ({
      ...p,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    })),
  }

  return (
    <ProfilePageClient 
      initialProfile={profileData} 
      currentUserId={currentUserId} 
    />
  )
}
