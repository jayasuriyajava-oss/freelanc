import { tool } from 'ai'
import { z } from 'zod'

// Lazy load services to prevent build-time database initialization
let taskService: any = null
let workspaceService: any = null

function getTaskService() {
  if (!taskService) {
    taskService = require('@/services/task.service').taskService
  }
  return taskService
}

function getWorkspaceService() {
  if (!workspaceService) {
    workspaceService = require('@/services/workspace.service').workspaceService
  }
  return workspaceService
}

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
        const service = getTaskService()
        const tasks = await service.getTasksByWorkspace(workspaceId, 0, limit)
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
        const service = getTaskService()
        const task = await service.createTask(data)
        return { success: true, task }
      } catch (e: any) {
        return { success: false, error: e.message }
      }
    }
  })
}

