import { NextResponse } from 'next/server'
import { AppError } from './errors'
import { ZodError, z } from 'zod'
import { logger } from './logger'

/**
 * Standard API response wrapper
 */
export function createResponse<T>(data: T, status = 200, meta?: Record<string, any>) {
  return NextResponse.json({
    success: true,
    data,
    meta,
  }, { status })
}

/**
 * Global error handler for API routes
 */
export function handleError(error: unknown) {
  logger.error('API Error:', error instanceof Error ? error.message : error)

  if (error instanceof AppError) {
    return NextResponse.json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      }
    }, { status: error.status })
  }

  if (error instanceof ZodError) {
    return NextResponse.json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: (error as any).errors,
      }
    }, { status: 400 })
  }

  // Fallback for unhandled errors
  return NextResponse.json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
    }
  }, { status: 500 })
}

/**
 * Utility for parsing pagination params from the request URL
 */
export function getPaginationParams(url: string | URL) {
  const { searchParams } = new URL(url)
  const page = parseInt(searchParams.get('page') || '1', 10)
  const limit = parseInt(searchParams.get('limit') || '50', 10)
  
  const skip = (Math.max(1, page) - 1) * limit
  const take = Math.min(100, Math.max(1, limit))

  return { skip, take, page, limit }
}

