'use server'

import { revalidatePath } from 'next/cache'
import { userService } from '@/services/user.service'
import { AppError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import type { ApiResponse, PaginatedData } from '@/types/api'
import type { User, Prisma } from '@prisma/client'

/**
 * Utility to wrap service calls in standard API responses and handle errors
 */
async function handleAction<T>(action: () => Promise<T>): Promise<ApiResponse<T>> {
  try {
    const data = await action()
    return { success: true, data }
  } catch (error) {
    logger.error('Server Action Error:', error)
    if (error instanceof AppError) {
      return {
        success: false,
        error: { message: error.message, code: error.code, details: error.details },
      }
    }
    return {
      success: false,
      error: { message: 'An unexpected error occurred', code: 'INTERNAL_ERROR' },
    }
  }
}

// ─── Actions ──────────────────────────────────────────────────────────────────

export async function getUserProfile(id: string): Promise<ApiResponse<User>> {
  return handleAction(() => userService.getUserProfile(id))
}

export async function createUser(data: Prisma.UserCreateInput): Promise<ApiResponse<User>> {
  return handleAction(async () => {
    const user = await userService.createUser(data)
    revalidatePath('/dashboard/users') // Invalidate cached views of user list
    return user
  })
}

export async function deleteUser(id: string): Promise<ApiResponse<void>> {
  return handleAction(async () => {
    await userService.deleteUserAndData(id)
    revalidatePath('/dashboard/users')
  })
}

export async function getUsersList(
  page: number,
  limit: number,
  search?: string
): Promise<ApiResponse<PaginatedData<User>>> {
  return handleAction(() => userService.getPaginatedUsers(page, limit, search))
}
