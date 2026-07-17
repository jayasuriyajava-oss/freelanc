'use client'

import * as React from 'react'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Activity, Clock } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { STAGGER_CHILDREN, FADE_IN_UP } from '@/constants/motion'

export interface ActivityData {
  id: string
  text: string
  time: string
  icon: string | React.ReactNode
  xp: number
}

interface ActivityFeedProps {
  activities: ActivityData[]
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-3 border-b border-[var(--border)]/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-[var(--muted)]">
              <Activity className="size-4 text-[var(--foreground)]" />
            </div>
            <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
          </div>
          <Link href="/analytics">
            <Badge variant="ghost" size="sm" className="cursor-pointer hover:bg-[var(--muted)] transition-colors">
              See all
            </Badge>
          </Link>
        </div>
      </CardHeader>
      <CardBody className="pt-4">
        <motion.ul 
          className="flex flex-col relative"
          variants={STAGGER_CHILDREN}
          initial="initial"
          animate="animate"
        >
          {/* Vertical line connecting events */}
          <div className="absolute left-3.5 top-2 bottom-6 w-px bg-[var(--border)]" />
          
          {activities.map((a, i) => (
            <motion.li
              key={a.id}
              variants={FADE_IN_UP}
              className={cn(
                'flex items-start gap-4 py-3 text-sm relative',
                i < activities.length - 1 && 'border-[var(--border)]',
              )}
            >
              <span className="size-7 shrink-0 flex items-center justify-center rounded-full bg-[var(--card)] border border-[var(--border)] shadow-sm text-base z-10" aria-hidden="true">
                {a.icon}
              </span>
              <div className="flex-1 min-w-0 pt-1">
                <p className="text-[var(--foreground)] leading-snug truncate font-medium">{a.text}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
                    <Clock className="size-3" aria-hidden="true" />
                    {a.time}
                  </span>
                  {a.xp > 0 && (
                    <Badge variant="success" size="sm" dot className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-none">
                      +{a.xp} XP
                    </Badge>
                  )}
                </div>
              </div>
            </motion.li>
          ))}
          {activities.length === 0 && (
             <div className="text-center py-6 text-[var(--muted-foreground)] text-sm">
               No recent activity.
             </div>
          )}
        </motion.ul>
      </CardBody>
    </Card>
  )
}
