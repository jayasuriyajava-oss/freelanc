'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import dynamic from 'next/dynamic'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'

// Lazy load chart components
const WeeklyBarChart = dynamic(() => import('@/components/dashboard/weekly-bar-chart').then(m => m.WeeklyBarChart), { 
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-[var(--muted-foreground)]">Loading chart...</div>
})

const TimePieChart = dynamic(() => import('@/components/dashboard/time-pie-chart').then(m => m.TimePieChart), { 
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-[var(--muted-foreground)]">Loading chart...</div>
})

const WEEKLY_DATA = [
  { name: 'Mon', tasks: 4, habits: 2 },
  { name: 'Tue', tasks: 3, habits: 3 },
  { name: 'Wed', tasks: 5, habits: 4 },
  { name: 'Thu', tasks: 2, habits: 2 },
  { name: 'Fri', tasks: 6, habits: 5 },
  { name: 'Sat', tasks: 4, habits: 1 },
  { name: 'Sun', tasks: 2, habits: 3 },
]

const PIE_DATA = [
  { name: 'Work', value: 400 },
  { name: 'Health', value: 300 },
  { name: 'Learning', value: 300 },
  { name: 'Personal', value: 200 },
]

export default function AnalyticsPage() {
  return (
    <motion.div
      variants={STAGGER_CHILDREN}
      initial="initial"
      animate="animate"
      className="flex flex-col gap-6 max-w-7xl mx-auto w-full"
    >
      <motion.div variants={FADE_IN_UP}>
        <h1 className="text-3xl font-bold text-[var(--foreground)] tracking-tight">Analytics</h1>
        <p className="text-muted-foreground mt-2">Deep dive into your productivity and habits.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Weekly Productivity Bar Chart */}
        <motion.div variants={FADE_IN_UP}>
          <Card className="h-96 bg-[var(--card)]/60 backdrop-blur-md">
            <CardHeader>
              <CardTitle>Weekly Output</CardTitle>
            </CardHeader>
            <CardBody className="h-[300px]">
              <WeeklyBarChart data={WEEKLY_DATA} />
            </CardBody>
          </Card>
        </motion.div>

        {/* Time Allocation Pie Chart */}
        <motion.div variants={FADE_IN_UP}>
          <Card className="h-96 bg-[var(--card)]/60 backdrop-blur-md">
            <CardHeader>
              <CardTitle>Time Allocation</CardTitle>
            </CardHeader>
            <CardBody className="h-[300px] flex items-center justify-center">
              <TimePieChart data={PIE_DATA} />
            </CardBody>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  )
}
