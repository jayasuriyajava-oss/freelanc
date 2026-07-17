import { taskRepository } from '@/repositories/task.repository'
import { workspaceRepository } from '@/repositories/workspace.repository'
import { NotFoundError, ValidationError } from '@/lib/errors'
import { z } from 'zod'

export const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100),
  description: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).default('TODO'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
  dueDate: z.date().optional(),
  assigneeId: z.string().optional(),
  workspaceId: z.string(),
})

export type CreateTaskInput = z.input<typeof createTaskSchema>

export const updateTaskSchema = createTaskSchema.partial()
export type UpdateTaskInput = z.input<typeof updateTaskSchema>

export class TaskService {
  async getTask(id: string) {
    return taskRepository.findByIdOrThrow(id, 'Task')
  }

  async getTasksByWorkspace(workspaceId: string, skip?: number, take?: number) {
    // Verify workspace exists
    await workspaceRepository.findByIdOrThrow(workspaceId, 'Workspace')
    return taskRepository.findByWorkspace(workspaceId, skip, take)
  }

  async createTask(data: CreateTaskInput) {
    const validatedData = createTaskSchema.parse(data)
    
    // Verify workspace exists
    await workspaceRepository.findByIdOrThrow(validatedData.workspaceId, 'Workspace')
    
    return taskRepository.create(validatedData)
  }

  async updateTask(id: string, data: UpdateTaskInput) {
    const validatedData = updateTaskSchema.parse(data)
    await taskRepository.findByIdOrThrow(id, 'Task')
    return taskRepository.update(id, validatedData)
  }

  async deleteTask(id: string) {
    await taskRepository.findByIdOrThrow(id, 'Task')
    return taskRepository.delete(id)
  }
}

export const taskService = new TaskService()
