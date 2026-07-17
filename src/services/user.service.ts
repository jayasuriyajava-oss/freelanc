import { cache } from 'react'
import { userRepository } from '@/repositories/user.repository'
import { logger } from '@/lib/logger'
import { ValidationError, NotFoundError } from '@/lib/errors'
import type { User, Prisma } from '@prisma/client'
import { db } from '@/lib/db'

export class UserService {
  /**
   * Cached fetch for current user profile by ID.
   * `cache` deduplicates requests for the same ID across components during a single server request.
   */
  public getUserProfile = cache(async (id: string): Promise<User> => {
    logger.debug(`Fetching user profile: ${id}`)
    return userRepository.findByIdOrThrow(id, 'User')
  })

  public async createUser(data: Prisma.UserCreateInput): Promise<User> {
    if (!data.email) {
      throw new ValidationError('Email is required')
    }

    const existingUser = await userRepository.findByEmail(data.email)
    if (existingUser) {
      throw new ValidationError('Email is already registered')
    }

    logger.info(`Creating new user: ${data.email}`)
    return userRepository.create(data)
  }

  /**
   * Complex operation demonstrating a transaction
   */
  public async deleteUserAndData(userId: string): Promise<void> {
    logger.info(`Deleting user and associated data: ${userId}`)
    
    // Check if exists
    await userRepository.findByIdOrThrow(userId, 'User')

    // Execute in transaction
    await db.$transaction(async (tx) => {
      // In a real scenario, you might do complex cascading logic here
      // if it wasn't handled by ON DELETE CASCADE in Prisma
      await tx.user.delete({ where: { id: userId } })
    })
    
    logger.info(`Successfully deleted user: ${userId}`)
  }

  public async getPaginatedUsers(page = 1, limit = 10, search?: string) {
    const skip = (page - 1) * limit
    
    const [users, total] = await Promise.all([
      search 
        ? userRepository.searchUsers(search, skip, limit)
        : userRepository.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' } }),
      search
        ? db.user.count({
            where: {
              OR: [{ name: { contains: search } }, { email: { contains: search } }],
            },
          })
        : userRepository.count(),
    ])

    return {
      items: users,
      meta: {
        page,
        limit,
        totalCount: total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: skip + limit < total,
        hasPreviousPage: page > 1,
      },
    }
  }
}

export const userService = new UserService()
