'use client'

import * as React from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { TrendingUp, Users, Hash, Sparkles, Plus, Flame, Clock, UserCheck, Star, Bookmark, Search, X } from 'lucide-react'
import { PostComposer } from '@/components/community/post-composer'
import { Feed } from '@/components/community/feed'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { POST_CATEGORIES } from '@/types/community'
import type { UserProfile } from '@/types/layout'
import type { FeedTab, Post } from '@/types/community'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'

// ─── Types ────────────────────────────────────────────────────────────────────

interface TrendingTag {
  tag: string
  count: number
}

interface ActiveMember {
  id: string
  name: string | null
  username: string | null
  avatarUrl: string | null
  headline: string | null
  level: number
  _count: { posts: number; followers: number }
}

interface CommunityPageClientProps {
  userId: string | null
  userProfile?: UserProfile
  activeTab: FeedTab
  category: string | null
  search?: string | null
  trendingTags: TrendingTag[]
  activeMembers: ActiveMember[]
  totalPosts: number
}

// ─── Feed Tabs ────────────────────────────────────────────────────────────────

const FEED_TABS: { value: FeedTab; label: string; icon: React.ElementType }[] = [
  { value: 'latest',    label: 'Latest',    icon: Clock },
  { value: 'trending',  label: 'Trending',  icon: Flame },
  { value: 'following', label: 'Following', icon: UserCheck },
  { value: 'saved',     label: 'Saved',     icon: Bookmark },
  { value: 'mine',      label: 'My Posts',  icon: Star },
]

// ─── Right Sidebar ────────────────────────────────────────────────────────────

function RightSidebar({
  trendingTags,
  activeMembers,
  totalPosts,
  category,
}: {
  trendingTags: TrendingTag[]
  activeMembers: ActiveMember[]
  totalPosts: number
  category: string | null
}) {
  return (
    <aside className="flex flex-col gap-4">
      {/* Stats */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] p-4">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="size-4 text-[var(--primary)]" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Community</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-2.5 rounded-[var(--radius-lg)] bg-[var(--muted)]/50">
            <p className="text-xl font-bold text-[var(--foreground)]">{totalPosts.toLocaleString()}</p>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">Posts</p>
          </div>
          <div className="text-center p-2.5 rounded-[var(--radius-lg)] bg-[var(--muted)]/50">
            <p className="text-xl font-bold text-[var(--foreground)]">{activeMembers.length}</p>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">Active</p>
          </div>
        </div>
      </div>

      {/* Browse by Category */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] p-4">
        <div className="flex items-center gap-2 mb-3">
          <Hash className="size-4 text-[var(--primary)]" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Browse Topics</h3>
        </div>
        <div className="flex flex-col gap-1">
          {POST_CATEGORIES.map((cat) => (
            <Link
              key={cat.value}
              href={`/community?category=${cat.value}`}
              className={cn(
                'flex items-center gap-2 px-2.5 py-1.5 rounded-[var(--radius-md)] text-sm transition-colors',
                category === cat.value
                  ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                  : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]'
              )}
            >
              <span>{cat.emoji}</span>
              <span className="flex-1 truncate">{cat.label}</span>
            </Link>
          ))}
          {category && (
            <Link
              href="/community"
              className="mt-1 text-xs text-[var(--primary)] hover:underline text-center"
            >
              Clear filter
            </Link>
          )}
        </div>
      </div>

      {/* Trending Tags */}
      {trendingTags.length > 0 && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] p-4">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="size-4 text-[var(--primary)]" />
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Trending Tags</h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {trendingTags.map(({ tag, count }) => (
              <Link key={tag} href={`/community?search=${tag}`}>
                <Badge variant="secondary" size="sm" className="cursor-pointer hover:bg-[var(--primary)]/10 hover:text-[var(--primary)] transition-colors">
                  #{tag}
                  <span className="text-[var(--muted-foreground)] ml-1">{count}</span>
                </Badge>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Active Members */}
      {activeMembers.length > 0 && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] p-4">
          <div className="flex items-center gap-2 mb-3">
            <Users className="size-4 text-[var(--primary)]" />
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Active Members</h3>
          </div>
          <div className="flex flex-col gap-2.5">
            {activeMembers.slice(0, 5).map((member) => (
              <Link
                key={member.id}
                href={`/profile/${member.id}`}
                className="flex items-center gap-2.5 group"
              >
                <Avatar
                  src={member.avatarUrl ?? undefined}
                  fallback={member.name ?? 'U'}
                  size="sm"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors truncate">
                    {member.name}
                  </p>
                  <p className="text-[10px] text-[var(--muted-foreground)] truncate">
                    {member.headline ?? `${member._count.posts} posts · Lv.${member.level}`}
                  </p>
                </div>
              </Link>
            ))}
          </div>
          <Link
            href="/community?tab=trending"
            className="block text-xs text-[var(--primary)] hover:underline text-center mt-3"
          >
            See more members
          </Link>
        </div>
      )}
    </aside>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function CommunityPageClient({
  userId,
  userProfile,
  activeTab,
  category,
  search,
  trendingTags,
  activeMembers,
  totalPosts,
}: CommunityPageClientProps) {
  const [newPost, setNewPost] = React.useState<Post | null>(null)
  const [searchQuery, setSearchQuery] = React.useState(search || '')

  const handlePostCreated = (post: Post) => {
    setNewPost(post)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams(window.location.search)
    if (searchQuery.trim()) {
      params.set('search', searchQuery.trim())
    } else {
      params.delete('search')
    }
    params.set('tab', activeTab)
    if (category) params.set('category', category)
    window.history.pushState({}, '', `/community?${params.toString()}`)
    window.location.reload()
  }

  const clearSearch = () => {
    setSearchQuery('')
    const params = new URLSearchParams(window.location.search)
    params.delete('search')
    params.set('tab', activeTab)
    if (category) params.set('category', category)
    window.history.pushState({}, '', `/community?${params.toString()}`)
    window.location.reload()
  }

  return (
    <div className="max-w-6xl mx-auto py-6">
      {/* Page Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Community</h1>
            <p className="text-[var(--muted-foreground)] mt-1 text-sm">
              Connect, collaborate, and solve problems together.
            </p>
          </div>
          <button
            onClick={() => document.getElementById('post-composer-trigger')?.click()}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--primary)] text-[var(--primary-foreground)] rounded-[var(--radius-lg)] text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <Plus className="size-4" />
            New Post
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <form onSubmit={handleSearch} className="relative">
          <Input
            placeholder="Search posts by title, content, or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leadingIcon={<Search className="size-4" />}
            className="w-full pr-20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-12 top-1/2 -translate-y-1/2 p-1.5 rounded-md hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-colors"
            >
              <X className="size-4" />
            </button>
          )}
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-[var(--primary)] text-[var(--primary-foreground)] rounded-md text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Search
          </button>
        </form>
      </div>

      {/* Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 items-start">
        {/* ── Left: Feed ─────────────────────────────────────── */}
        <div className="flex flex-col gap-4 min-w-0">
          {/* Post Composer */}
          {userProfile && (
            <div>
              <PostComposer user={userProfile} onPostCreated={handlePostCreated} />
            </div>
          )}

          {/* Tabs */}
          <div>
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] p-1 flex gap-1 overflow-x-auto">
              {FEED_TABS.map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.value
                return (
                  <Link
                    key={tab.value}
                    href={`/community?tab=${tab.value}${category ? `&category=${category}` : ''}`}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-lg)] text-sm font-medium transition-all whitespace-nowrap',
                      isActive
                        ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                        : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]'
                    )}
                  >
                    <Icon className="size-3.5" />
                    {tab.label}
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Category active filter chip */}
          {category && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--muted-foreground)]">Filtering by:</span>
              <Link href={`/community?tab=${activeTab}`} className="flex items-center gap-1">
                <Badge variant="secondary" size="sm" className="cursor-pointer hover:bg-[var(--destructive)]/10 hover:text-[var(--destructive)] transition-colors">
                  {POST_CATEGORIES.find(c => c.value === category)?.emoji}{' '}
                  {POST_CATEGORIES.find(c => c.value === category)?.label ?? category}
                  {' ×'}
                </Badge>
              </Link>
            </div>
          )}

          {/* Feed */}
          <Feed currentUserId={userId} activeTab={activeTab} category={category} search={search} newPost={newPost} />
        </div>

        {/* ── Right: Sidebar ─────────────────────────────────── */}
        <div className="hidden lg:block sticky top-6">
          <RightSidebar
            trendingTags={trendingTags}
            activeMembers={activeMembers}
            totalPosts={totalPosts}
            category={category}
          />
        </div>
      </div>
    </div>
  )
}
