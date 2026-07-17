// ============================================================
// Goal Types — Domain model for goal tracking
// ============================================================

export type GoalStatus = 'not_started' | 'in_progress' | 'completed' | 'paused' | 'cancelled'
export type GoalPriority = 'low' | 'medium' | 'high'
export type GoalCategory =
  | 'health'
  | 'fitness'
  | 'learning'
  | 'career'
  | 'finance'
  | 'relationships'
  | 'creativity'
  | 'mindfulness'
  | 'other'

export interface GoalMilestone {
  id: string
  title: string
  completed: boolean
  dueDate?: string
}

export interface Goal {
  id: string
  title: string
  description?: string
  category: GoalCategory
  priority: GoalPriority
  status: GoalStatus
  progress: number // 0–100
  xpReward: number
  startDate: string
  dueDate?: string
  completedAt?: string
  milestones: GoalMilestone[]
  taskIds: string[]
  tags: string[]
  createdAt: string
  updatedAt: string
}

export type CreateGoalInput = Omit<Goal, 'id' | 'createdAt' | 'updatedAt' | 'completedAt' | 'progress'>
export type UpdateGoalInput = Partial<CreateGoalInput>
