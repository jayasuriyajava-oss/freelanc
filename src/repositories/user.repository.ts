import { BaseRepository, type PrismaTx } from './base.repository'
import type { Prisma, User } from '@prisma/client'

export class UserRepository extends BaseRepository<'User'> {
  constructor() {
    super('user')
  }

  async findByEmail(email: string, tx?: PrismaTx): Promise<User | null> {
    return this.getClient(tx).findUnique({
      where: { email },
    })
  }

  async searchUsers(query: string, skip = 0, take = 10, tx?: PrismaTx): Promise<User[]> {
    return this.getClient(tx).findMany({
      where: {
        OR: [
          { name: { contains: query } },
          { email: { contains: query } },
        ],
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    })
  }
}

export const userRepository = new UserRepository()
