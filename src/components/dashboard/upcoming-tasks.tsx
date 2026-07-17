'use client'

import * as React from 'react'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckSquare, ArrowRight, Plus } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

export interface TaskData {
  id: string
  title: string
  completed: boolean
  priority: 'low' | 'medium' | 'high'
}

interface UpcomingTasksProps {
  tasks: TaskData[]
}

export function UpcomingTasks({ tasks }: UpcomingTasksProps) {
  const completed = tasks.filter((t) => t.completed).length

  return (
    <Card className="h-full">
      <CardHeader className="pb-3 border-b border-[var(--border)]/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-[var(--muted)]">
              <CheckSquare className="size-4 text-[var(--foreground)]" />
            </div>
            <CardTitle className="text-base font-semibold">Today's Tasks</CardTitle>
          </div>
          <Link href="/tasks">
            <Badge variant="ghost" size="sm" className="gap-1 cursor-pointer hover:bg-[var(--muted)] transition-colors">
              {completed}/{tasks.length} <ArrowRight className="size-3" />
            </Badge>
          </Link>
        </div>
        <Progress value={completed} max={Math.max(1, tasks.length)} size="xs" className="mt-3" />
      </CardHeader>
      <CardBody className="pt-4">
        <ul className="flex flex-col gap-3">
          {tasks.map((task) => (
            <li key={task.id} className="flex items-center gap-3 text-sm group">
              <button
                className={cn(
                  'size-5 rounded flex items-center justify-center shrink-0 border transition-all',
                  task.completed
                    ? 'bg-[var(--success)] border-[var(--success)] text-[var(--success-foreground)]'
                    : 'border-[var(--border)] group-hover:border-[var(--primary)] text-transparent',
                )}
                aria-label={task.completed ? 'Completed' : 'Not completed'}
              >
                <svg className="size-3.5" viewBox="0 0 12 12" fill="none" aria-hidden="true" stroke="currentColor">
                  <path d="M2 6l3 3 5-5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <span className={cn('flex-1 truncate transition-all', task.completed && 'line-through text-[var(--muted-foreground)]')}>
                {task.title}
              </span>
              <Badge
                variant={
                  task.priority === 'high'
                    ? 'destructive'
                    : task.priority === 'medium'
                      ? 'warning'
                      : 'secondary'
                }
                size="sm"
                className="opacity-80 group-hover:opacity-100 transition-opacity"
              >
                {task.priority}
              </Badge>
            </li>
          ))}
          {tasks.length === 0 && (
            <div className="text-center py-4 text-[var(--muted-foreground)] text-sm">
              You're all caught up!
            </div>
          )}
        </ul>
        <Link href="/tasks/new">
          <Button variant="ghost" size="sm" className="w-full mt-4 gap-2 border border-dashed border-[var(--border)] hover:bg-[var(--muted)]/50">
            <Plus className="size-3.5" /> Add Task
          </Button>
        </Link>
      </CardBody>
    </Card>
  )
}
