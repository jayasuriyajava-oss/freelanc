import * as React from 'react'
import { Metadata } from 'next'
import { getCurrentUserId } from '@/lib/auth-server'
import { db } from '@/lib/db'
import { CommunityPageClient } from '@/components/community/community-page-client'
import type { UserProfile } from '@/types/layout'
import type { FeedTab } from '@/types/community'
import { DEMO_USER, isDemoMode } from '@/lib/demo-config'

export const metadata: Metadata = {
  title: 'Community | LifeQuest AI',
  description: 'Connect with professionals, share knowledge, and discover opportunities.',
}

export const dynamic = 'force-dynamic'

interface CommunityPageProps {
  searchParams: Promise<{ tab?: string; category?: string; search?: string }>
}

export default async function CommunityPage({ searchParams }: CommunityPageProps) {
  const resolvedParams = await searchParams
  const activeTab = (resolvedParams.tab as FeedTab) || 'latest'
  const category = resolvedParams.category || null
  const search = resolvedParams.search || null

  // In demo mode, use demo user and mock data
  if (isDemoMode()) {
    const userProfile: UserProfile = {
      name: DEMO_USER.name,
      email: DEMO_USER.email,
      avatar: DEMO_USER.avatarUrl,
      role: DEMO_USER.role,
    }

    return (
      <CommunityPageClient
        userId={DEMO_USER.id}
        userProfile={userProfile}
        activeTab={activeTab}
        category={category}
        search={search}
        trendingTags={[]}
        activeMembers={[]}
        totalPosts={0}
      />
    )
  }

  const userId = await getCurrentUserId()
  let userProfile: UserProfile | undefined

  if (userId) {
    const user = await db.user.findUnique({ where: { id: userId } })
    if (user) {
      userProfile = {
        name: user.name || 'User',
        email: user.email,
        avatar: user.avatarUrl ?? undefined,
        role: user.role,
      }
    }
  }

  // Trending tags — top 10 most used tags across recent posts
  const recentPosts = await db.post.findMany({
    take: 100,
    orderBy: { createdAt: 'desc' },
    select: { tags: true },
  })
  const tagFrequency: Record<string, number> = {}
  for (const post of recentPosts) {
    const tags: string[] = JSON.parse(post.tags as string)
    for (const tag of tags) {
      tagFrequency[tag] = (tagFrequency[tag] ?? 0) + 1
    }
  }
  const trendingTags = Object.entries(tagFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([tag, count]) => ({ tag, count }))

  // Active community members — recently posted
  const activeMembers = await db.user.findMany({
    where: {
      posts: { some: {} },
    },
    take: 6,
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      name: true,
      username: true,
      avatarUrl: true,
      headline: true,
      level: true,
      _count: { select: { posts: true, followers: true } },
    },
  })

  // Post count for context
  const totalPosts = await db.post.count()

  return (
    <CommunityPageClient
      userId={userId}
      userProfile={userProfile}
      activeTab={activeTab}
      category={category}
      search={search}
      trendingTags={trendingTags}
      activeMembers={activeMembers}
      totalPosts={totalPosts}
    />
  )
}
