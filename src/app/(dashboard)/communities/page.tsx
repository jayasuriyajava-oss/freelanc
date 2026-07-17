'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Code2, Sparkles, Layout, Database, Smartphone, Palette, Globe, Shield, Users, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'
import { RequestSpaceModal } from '@/components/communities/request-space-modal'

const SPACES = [
  { id: 'programming', name: 'Software Engineering', icon: Code2, members: 12400, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { id: 'ai', name: 'Artificial Intelligence', icon: Sparkles, members: 9800, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  { id: 'web', name: 'Web Development', icon: Globe, members: 15200, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  { id: 'design', name: 'UI/UX Design', icon: Palette, members: 8400, color: 'text-pink-500', bg: 'bg-pink-500/10' },
  { id: 'mobile', name: 'Mobile Dev', icon: Smartphone, members: 6300, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  { id: 'data', name: 'Data Science', icon: Database, members: 7100, color: 'text-cyan-500', bg: 'bg-cyan-500/10' },
  { id: 'security', name: 'Cybersecurity', icon: Shield, members: 4200, color: 'text-red-500', bg: 'bg-red-500/10' },
  { id: 'startup', name: 'Founders & Startups', icon: Layout, members: 5500, color: 'text-amber-500', bg: 'bg-amber-500/10' },
]

export default function CommunitiesPage() {
  const [spaceModalOpen, setSpaceModalOpen] = React.useState(false)

  return (
    <div className="max-w-5xl mx-auto py-6">
      <RequestSpaceModal
        open={spaceModalOpen}
        onOpenChange={setSpaceModalOpen}
      />

      {/* Header */}
      <motion.div variants={FADE_IN_UP} initial="initial" animate="animate" className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Global Communities</h1>
        <p className="text-[var(--muted-foreground)] mt-2 text-sm">
          Join specialized spaces to collaborate, solve problems, and network with peers.
        </p>
      </motion.div>
      
      {/* Spaces Grid */}
      <motion.div variants={STAGGER_CHILDREN} initial="initial" animate="animate" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {SPACES.map((space) => {
          const Icon = space.icon
          return (
            <Link key={space.id} href={`/community?category=${space.id}`}>
              <motion.div
                variants={FADE_IN_UP}
                className="group bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)]/50 rounded-[var(--radius-xl)] p-5 transition-all cursor-pointer h-full flex flex-col hover:shadow-lg hover:shadow-black/5"
              >
                <div className={`size-12 rounded-xl ${space.bg} flex items-center justify-center mb-4`}>
                  <Icon className={`size-6 ${space.color}`} />
                </div>
                
                <h3 className="font-semibold text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors mb-1">
                  {space.name}
                </h3>
                
                <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] mt-auto pt-4">
                  <Users className="size-3.5" />
                  <span>{space.members.toLocaleString()} members</span>
                </div>
              </motion.div>
            </Link>
          )
        })}
      </motion.div>
      
      {/* Create Space Banner */}
      <motion.div variants={FADE_IN_UP} initial="initial" animate="animate" className="mt-8 bg-gradient-to-r from-[var(--primary)]/10 to-transparent border border-[var(--border)] rounded-[var(--radius-xl)] p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-bold text-[var(--foreground)]">Want to start your own community?</h2>
          <p className="text-[var(--muted-foreground)] mt-1">Create a dedicated space for your niche, team, or project.</p>
        </div>
        <button
          onClick={() => setSpaceModalOpen(true)}
          className="shrink-0 flex items-center gap-2 px-6 py-2.5 bg-[var(--primary)] text-[var(--primary-foreground)] rounded-[var(--radius-lg)] font-medium hover:opacity-90 transition-opacity"
        >
          Request a Space <ArrowRight className="size-4" />
        </button>
      </motion.div>
    </div>
  )
}

