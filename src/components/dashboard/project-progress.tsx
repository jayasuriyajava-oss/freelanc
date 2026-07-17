'use client'

import * as React from 'react'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FolderKanban, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Progress } from '@/components/ui/progress'
import { motion } from 'framer-motion'
import { STAGGER_CHILDREN, FADE_IN_UP } from '@/constants/motion'

export interface ProjectData {
  id: string
  name: string
  completion: number
  tasksTotal: number
  tasksDone: number
  color: string
}

interface ProjectProgressProps {
  projects: ProjectData[]
}

export function ProjectProgress({ projects }: ProjectProgressProps) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-3 border-b border-[var(--border)]/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-[var(--muted)]">
              <FolderKanban className="size-4 text-[var(--foreground)]" />
            </div>
            <CardTitle className="text-base font-semibold">Active Projects</CardTitle>
          </div>
          <Link href="/projects">
            <Badge variant="ghost" size="sm" className="gap-1 cursor-pointer hover:bg-[var(--muted)] transition-colors">
              View All <ArrowRight className="size-3" />
            </Badge>
          </Link>
        </div>
      </CardHeader>
      <CardBody className="pt-4">
        <motion.div 
          className="flex flex-col gap-4"
          variants={STAGGER_CHILDREN}
          initial="initial"
          animate="animate"
        >
          {projects.map((project) => (
            <motion.div key={project.id} variants={FADE_IN_UP} className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: project.color }} />
                  <span className="text-sm font-medium text-[var(--foreground)]">{project.name}</span>
                </div>
                <span className="text-xs text-[var(--muted-foreground)]">
                  {project.tasksDone}/{project.tasksTotal} Tasks
                </span>
              </div>
              <Progress 
                value={project.completion} 
                max={100} 
                size="sm"
                className="bg-[var(--muted)]"
              />
            </motion.div>
          ))}
          {projects.length === 0 && (
             <div className="text-center py-6 text-[var(--muted-foreground)] text-sm">
               No active projects found.
             </div>
          )}
        </motion.div>
      </CardBody>
    </Card>
  )
}
