'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Trophy } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { FADE_IN_UP } from '@/constants/motion'

interface OverviewStatsProps {
  level: number
  xp: number
  xpToNextLevel: number
  stats: {
    icon: React.ElementType
    label: string
    value: string | number
    sub?: string
    color: string
  }[]
}

export function XPLevelCard({ level, xp, xpToNextLevel }: { level: number; xp: number; xpToNextLevel: number }) {
  return (
    <motion.div
      variants={FADE_IN_UP}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="col-span-2 flex flex-col gap-4 p-5 rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--card)]"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center size-12 rounded-[var(--radius-full)] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-lg shadow-[var(--primary)]/20">
            <Trophy className="size-5" aria-hidden="true" />
            <span className="absolute -bottom-1 -right-1 flex items-center justify-center size-5 rounded-[var(--radius-full)] bg-amber-400 text-[10px] font-bold text-black border-2 border-[var(--card)]">
              {level}
            </span>
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--foreground)]">Level {level}</p>
            <p className="text-xs text-[var(--muted-foreground)]">LifeQuest Hero</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-bold text-[var(--foreground)] tabular-nums">{xp.toLocaleString()} XP</p>
          <p className="text-xs text-[var(--muted-foreground)]">{(xpToNextLevel - xp).toLocaleString()} to next level</p>
        </div>
      </div>
      <Progress value={xp} max={xpToNextLevel} variant="default" size="md" showValue label="XP Progress" />
    </motion.div>
  )
}

export function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
  delay = 0,
}: {
  icon: React.ElementType
  label: string
  value: string | number
  sub?: string
  color: string
  delay?: number
}) {
  return (
    <motion.div
      variants={FADE_IN_UP}
      transition={{ duration: 0.4, delay }}
      className={cn(
        'flex flex-col gap-3 p-5 rounded-[var(--radius-xl)]',
        'border border-[var(--border)] bg-[var(--card)]',
        'hover:shadow-xl hover:-translate-y-1 transition-all duration-300'
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[var(--muted-foreground)]">{label}</span>
        <div className={cn('p-2 rounded-[var(--radius-lg)] bg-[var(--muted)]/50', color)}>
          <Icon className="size-4" aria-hidden="true" />
        </div>
      </div>
      <div>
        <p className="text-3xl font-bold text-[var(--foreground)] tabular-nums">{value}</p>
        {sub && <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  )
}

export function OverviewStats({ level, xp, xpToNextLevel, stats }: OverviewStatsProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <XPLevelCard level={level} xp={xp} xpToNextLevel={xpToNextLevel} />
      {stats.map((stat, i) => (
        <StatCard key={stat.label} {...stat} delay={0.15 + i * 0.05} />
      ))}
    </div>
  )
}
