// ============================================================
// Task Types — Domain model for task management
// ============================================================

export type TaskStatus = 'todo' | 'in_progress' | 'completed' | 'cancelled'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface Task {
  id: string
  title: string
  description?: string
  status: TaskStatus
  priority: TaskPriority
  dueDate?: string
  completedAt?: string
  goalId?: string
  tags: string[]
  xpReward: number
  estimatedMinutes?: number
  actualMinutes?: number
  createdAt: string
  updatedAt: string
}

export type CreateTaskInput = Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'completedAt'>
export type UpdateTaskInput = Partial<CreateTaskInput>
