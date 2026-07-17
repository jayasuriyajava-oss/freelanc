import { workspaceRepository } from '@/repositories/workspace.repository'
import { userRepository } from '@/repositories/user.repository'
import { z } from 'zod'

export const createWorkspaceSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50),
  description: z.string().optional(),
  ownerId: z.string(),
})

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>

export const updateWorkspaceSchema = createWorkspaceSchema.partial()
export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>

export class WorkspaceService {
  async getWorkspace(id: string) {
    return workspaceRepository.findByIdOrThrow(id, 'Workspace')
  }

  async getUserWorkspaces(userId: string) {
    return workspaceRepository.findByOwner(userId)
  }

  async createWorkspace(data: CreateWorkspaceInput) {
    const validatedData = createWorkspaceSchema.parse(data)
    
    // Verify owner exists
    await userRepository.findByIdOrThrow(validatedData.ownerId, 'User')
    
    return workspaceRepository.create(validatedData)
  }

  async updateWorkspace(id: string, data: UpdateWorkspaceInput) {
    const validatedData = updateWorkspaceSchema.parse(data)
    await workspaceRepository.findByIdOrThrow(id, 'Workspace')
    return workspaceRepository.update(id, validatedData)
  }

  async deleteWorkspace(id: string) {
    await workspaceRepository.findByIdOrThrow(id, 'Workspace')
    return workspaceRepository.delete(id)
  }
}

export const workspaceService = new WorkspaceService()
