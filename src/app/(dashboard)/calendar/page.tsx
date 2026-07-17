'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardBody } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dropdown } from '@/components/ui/dropdown'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getDaysInMonth(year: number, month: number) {
  const date = new Date(year, month, 1)
  const days: { date: Date; isCurrentMonth: boolean }[] = []
  
  // Fill leading empty days from previous month
  const firstDay = date.getDay()
  for (let i = firstDay - 1; i >= 0; i--) {
    days.push({
      date: new Date(year, month, -i),
      isCurrentMonth: false
    })
  }
  
  // Current month days
  while (date.getMonth() === month) {
    days.push({
      date: new Date(date),
      isCurrentMonth: true
    })
    date.setDate(date.getDate() + 1)
  }
  
  // Fill trailing empty days for 6 rows grid
  const remaining = 42 - days.length
  for (let i = 1; i <= remaining; i++) {
    days.push({
      date: new Date(year, month + 1, i),
      isCurrentMonth: false
    })
  }
  
  return days
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// ─── Mock Events ──────────────────────────────────────────────────────────────

const MOCK_EVENTS = [
  { id: 'e1', title: 'Morning Workout', date: new Date().toISOString().split('T')[0], type: 'task', color: 'bg-blue-500' },
  { id: 'e2', title: 'Goal: Read 3 books', date: new Date().toISOString().split('T')[0], type: 'milestone', color: 'bg-purple-500' },
  { id: 'e3', title: 'Project Deadline', date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], type: 'goal', color: 'bg-destructive' },
  { id: 'e4', title: 'Weekly Review', date: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0], type: 'task', color: 'bg-amber-500' },
]

// ─── Component ───────────────────────────────────────────────────────────────

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = React.useState(new Date())
  const today = new Date()

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const days = React.useMemo(() => getDaysInMonth(year, month), [year, month])

  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))
  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const goToday = () => setCurrentDate(new Date())

  return (
    <motion.div
      variants={STAGGER_CHILDREN}
      initial="initial"
      animate="animate"
      className="flex flex-col gap-6 h-full"
    >
      {/* Header */}
      <motion.div variants={FADE_IN_UP} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)]">Calendar</h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">
            View your upcoming tasks, goals, and milestones.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={goToday}>
            Today
          </Button>
          <div className="flex items-center rounded-[var(--radius-md)] border border-[var(--border)] overflow-hidden">
            <button onClick={prevMonth} className="p-2 hover:bg-[var(--muted)] text-[var(--foreground)] transition-colors">
              <ChevronLeft className="size-4" />
            </button>
            <div className="px-4 py-1.5 text-sm font-medium border-x border-[var(--border)] min-w-[140px] text-center">
              {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </div>
            <button onClick={nextMonth} className="p-2 hover:bg-[var(--muted)] text-[var(--foreground)] transition-colors">
              <ChevronRight className="size-4" />
            </button>
          </div>
          <Dropdown
            trigger={
              <Button leadingIcon={<Plus className="size-4" />}>
                <span className="hidden sm:inline">Add Event</span>
              </Button>
            }
            items={[
              { label: 'New Task', value: 'task' },
              { label: 'New Goal', value: 'goal' },
            ]}
            align="end"
          />
        </div>
      </motion.div>

      {/* Calendar Grid */}
      <motion.div variants={FADE_IN_UP} className="flex-1 min-h-0">
        <Card className="h-full flex flex-col shadow-sm border-[var(--border)] overflow-hidden">
          {/* Weekdays Header */}
          <div className="grid grid-cols-7 border-b border-[var(--border)] bg-[var(--muted)]/30">
            {WEEKDAYS.map(day => (
              <div key={day} className="py-3 text-center text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">
                {day}
              </div>
            ))}
          </div>
          
          {/* Days Grid */}
          <CardBody className="flex-1 p-0 grid grid-cols-7 grid-rows-6">
            {days.map((dayObj, i) => {
              const dateStr = dayObj.date.toISOString().split('T')[0]
              const isToday = 
                dayObj.date.getDate() === today.getDate() &&
                dayObj.date.getMonth() === today.getMonth() &&
                dayObj.date.getFullYear() === today.getFullYear()
                
              const dayEvents = MOCK_EVENTS.filter(e => e.date === dateStr)

              return (
                <div
                  key={`${dateStr}-${i}`}
                  className={cn(
                    "min-h-[100px] border-r border-b border-[var(--border)] p-2 transition-colors",
                    !dayObj.isCurrentMonth && "bg-[var(--muted)]/20 text-[var(--muted-foreground)] opacity-50",
                    isToday && "bg-[var(--primary)]/5",
                    "hover:bg-[var(--muted)]/50"
                  )}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={cn(
                      "flex items-center justify-center size-7 text-sm font-medium rounded-full",
                      isToday ? "bg-[var(--primary)] text-white shadow-sm" : ""
                    )}>
                      {dayObj.date.getDate()}
                    </span>
                  </div>
                  
                  <div className="flex flex-col gap-1">
                    {dayEvents.map(event => (
                      <div 
                        key={event.id} 
                        className={cn("text-[10px] sm:text-xs px-1.5 py-1 rounded-sm text-white truncate cursor-pointer shadow-sm", event.color)}
                        title={event.title}
                      >
                        {event.title}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </CardBody>
        </Card>
      </motion.div>
    </motion.div>
  )
}
