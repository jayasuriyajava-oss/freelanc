import { BaseRepository, type PrismaTx } from './base.repository'
import type { Workspace } from '@prisma/client'

export class WorkspaceRepository extends BaseRepository<'Workspace'> {
  constructor() {
    super('workspace')
  }

  async findByOwner(ownerId: string, skip = 0, take = 50, tx?: PrismaTx): Promise<Workspace[]> {
    return this.getClient(tx).findMany({
      where: { ownerId },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    })
  }
}

export const workspaceRepository = new WorkspaceRepository()
