'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Flame, Star, Zap, Target } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/providers/auth-provider'
import { STAGGER_CHILDREN, FADE_IN_UP } from '@/constants/motion'
import dynamic from 'next/dynamic'

// Lazy load heavy components
const OverviewStats = dynamic(() => import('@/components/dashboard/overview-stats').then(mod => mod.OverviewStats), {
  loading: () => <div className="h-32 bg-[var(--card)]/40 rounded-[var(--radius-xl)] border border-[var(--border)]/50 animate-pulse" />
})

const AnalyticsChart = dynamic(() => import('@/components/dashboard/analytics-chart').then(mod => mod.AnalyticsChart), {
  ssr: false,
  loading: () => <div className="h-72 w-full flex items-center justify-center bg-[var(--card)]/40 rounded-[var(--radius-xl)] border border-[var(--border)]/50 text-[var(--muted-foreground)]">Loading chart...</div>
})

const ProjectProgress = dynamic(() => import('@/components/dashboard/project-progress').then(mod => mod.ProjectProgress), {
  loading: () => <div className="h-48 bg-[var(--card)]/40 rounded-[var(--radius-xl)] border border-[var(--border)]/50 animate-pulse" />
})

const UpcomingTasks = dynamic(() => import('@/components/dashboard/upcoming-tasks').then(mod => mod.UpcomingTasks), {
  loading: () => <div className="h-48 bg-[var(--card)]/40 rounded-[var(--radius-xl)] border border-[var(--border)]/50 animate-pulse" />
})

const ActivityFeed = dynamic(() => import('@/components/dashboard/activity-feed').then(mod => mod.ActivityFeed), {
  loading: () => <div className="h-64 bg-[var(--card)]/40 rounded-[var(--radius-xl)] border border-[var(--border)]/50 animate-pulse" />
})

const AIWidget = dynamic(() => import('@/components/dashboard/ai-widget').then(mod => mod.AIWidget), {
  ssr: false,
  loading: () => <div className="h-96 bg-[var(--card)]/40 rounded-[var(--radius-xl)] border border-[var(--border)]/50 animate-pulse" />
})

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_STATS = {
  level: 12,
  xp: 3240,
  xpToNextLevel: 4000,
  streak: 14,
  tasksCompleted: 3,
  tasksTotal: 7,
  goalsActive: 4,
  habitsCompleted: 5,
  habitsTotal: 6,
}

const MOCK_TODAY_TASKS: any[] = [
  { id: 't1', title: 'Morning workout', completed: true, priority: 'high' },
  { id: 't2', title: 'Read for 30 minutes', completed: true, priority: 'medium' },
  { id: 't3', title: 'Write journal entry', completed: false, priority: 'medium' },
  { id: 't4', title: 'Review flashcards', completed: true, priority: 'low' },
  { id: 't5', title: 'Meditation session', completed: false, priority: 'high' },
]

const MOCK_WEEKLY_PROGRESS = [
  { day: 'Mon', value: 80 },
  { day: 'Tue', value: 60 },
  { day: 'Wed', value: 100 },
  { day: 'Thu', value: 45 },
  { day: 'Fri', value: 90 },
  { day: 'Sat', value: 70 },
  { day: 'Sun', value: 30 },
]

const MOCK_PROJECTS = [
  { id: 'p1', name: 'Learn Spanish', completion: 65, tasksTotal: 20, tasksDone: 13, color: '#3b82f6' },
  { id: 'p2', name: 'Startup MVP', completion: 30, tasksTotal: 50, tasksDone: 15, color: '#a855f7' },
  { id: 'p3', name: 'Fitness Goals', completion: 80, tasksTotal: 10, tasksDone: 8, color: '#22c55e' },
]

const MOCK_ACTIVITY = [
  { id: 'a1', text: 'Completed "Morning Workout" task', time: '2h ago', icon: '✅', xp: 50 },
  { id: 'a2', text: 'Logged journal entry', time: '4h ago', icon: '📝', xp: 30 },
  { id: 'a3', text: 'Hit 14-day streak!', time: '6h ago', icon: '🔥', xp: 100 },
  { id: 'a4', text: 'Goal "Read 12 books" updated', time: '1d ago', icon: '🎯', xp: 0 },
  { id: 'a5', text: 'Completed all habits', time: '1d ago', icon: '⭐', xp: 75 },
]

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user } = useAuth()
  const stats = MOCK_STATS
  const firstName = user?.name?.split(' ')[0] ?? 'Hero'

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const statCards = [
    {
      icon: Flame,
      label: "Current Streak",
      value: stats.streak,
      sub: "days in a row",
      color: "text-orange-500",
    },
    {
      icon: Target,
      label: "Active Goals",
      value: stats.goalsActive,
      sub: "goals in progress",
      color: "text-purple-500",
    },
    {
      icon: Zap,
      label: "Habits Today",
      value: `${stats.habitsCompleted}/${stats.habitsTotal}`,
      sub: "habits completed",
      color: "text-green-500",
    }
  ]

  return (
    <motion.div
      variants={STAGGER_CHILDREN}
      initial="initial"
      animate="animate"
      className="flex flex-col gap-6 w-full max-w-7xl mx-auto"
    >
      {/* Header */}
      <motion.div variants={FADE_IN_UP} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--card)]/40 p-6 rounded-[var(--radius-2xl)] border border-[var(--border)]/50 shadow-sm backdrop-blur-sm">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)] tracking-tight">
            {greeting()}, {firstName}! 👋
          </h1>
          <p className="text-base text-[var(--muted-foreground)] mt-1">
            Here's your quest status for today. Keep up the momentum!
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="warning" size="md" className="gap-1.5 shadow-sm shadow-orange-500/20">
            <Flame className="size-4 animate-pulse" aria-hidden="true" />
            <span className="font-semibold">{stats.streak} day streak</span>
          </Badge>
          <Badge variant="secondary" size="md" className="gap-1.5 shadow-sm shadow-amber-500/20">
            <Star className="size-4 text-amber-500" aria-hidden="true" />
            <span className="font-semibold">{stats.xp.toLocaleString()} XP</span>
          </Badge>
        </div>
      </motion.div>

      {/* Main Stats Row */}
      <OverviewStats 
        level={stats.level} 
        xp={stats.xp} 
        xpToNextLevel={stats.xpToNextLevel} 
        stats={statCards} 
      />

      {/* Dynamic Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Left Column (Main Content) */}
        <div className="md:col-span-8 flex flex-col gap-6">
          {/* Recharts area chart */}
          <motion.div variants={FADE_IN_UP} className="h-72">
            <AnalyticsChart data={MOCK_WEEKLY_PROGRESS} />
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <motion.div variants={FADE_IN_UP}>
              <UpcomingTasks tasks={MOCK_TODAY_TASKS} />
            </motion.div>
            <motion.div variants={FADE_IN_UP}>
              <ProjectProgress projects={MOCK_PROJECTS} />
            </motion.div>
          </div>
        </div>

        {/* Right Column (Sidebar Widgets) */}
        <div className="md:col-span-4 flex flex-col gap-6">
          <motion.div variants={FADE_IN_UP} className="h-[400px]">
            <AIWidget />
          </motion.div>
          <motion.div variants={FADE_IN_UP} className="flex-1">
            <ActivityFeed activities={MOCK_ACTIVITY} />
          </motion.div>
        </div>
        
      </div>
    </motion.div>
  )
}
