import { tool } from 'ai'
import { z } from 'zod'
import { taskService } from '@/services/task.service'
import { workspaceService } from '@/services/workspace.service'

/**
 * AI Tool definitions
 */
export const aiTools = {
  getWorkspaceTasks: tool({
    description: 'Fetch tasks for a given workspace',
    inputSchema: z.object({
      workspaceId: z.string().describe('The ID of the workspace'),
      limit: z.number().optional().default(10).describe('Max number of tasks to fetch')
    }),
    execute: async ({ workspaceId, limit }) => {
      try {
        const tasks = await taskService.getTasksByWorkspace(workspaceId, 0, limit)
        return { success: true, tasks }
      } catch (e: any) {
        return { success: false, error: e.message }
      }
    },
  }),

  createTask: tool({
    description: 'Create a new task in a workspace',
    inputSchema: z.object({
      workspaceId: z.string().describe('The ID of the workspace'),
      title: z.string().describe('Title of the task'),
      description: z.string().optional().describe('Description of the task'),
      priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional().default('MEDIUM'),
    }),
    execute: async (data) => {
      try {
        const task = await taskService.createTask(data)
        return { success: true, task }
      } catch (e: any) {
        return { success: false, error: e.message }
      }
    }
  })
}

