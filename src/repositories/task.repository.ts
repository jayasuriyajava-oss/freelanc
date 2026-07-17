import { BaseRepository, type PrismaTx } from './base.repository'
import type { Task } from '@prisma/client'

export class TaskRepository extends BaseRepository<'Task'> {
  constructor() {
    super('task')
  }

  async findByWorkspace(workspaceId: string, skip = 0, take = 50, tx?: PrismaTx): Promise<Task[]> {
    return this.getClient(tx).findMany({
      where: { workspaceId },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: { assignee: true },
    })
  }

  async findByAssignee(assigneeId: string, skip = 0, take = 50, tx?: PrismaTx): Promise<Task[]> {
    return this.getClient(tx).findMany({
      where: { assigneeId },
      skip,
      take,
      orderBy: { dueDate: 'asc' },
    })
  }
}

export const taskRepository = new TaskRepository()
