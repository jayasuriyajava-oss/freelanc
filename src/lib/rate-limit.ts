import { cache } from './cache'
import { AppError } from './errors'

interface RateLimitConfig {
  limit: number
  windowMs: number
}

export class RateLimitError extends AppError {
  constructor() {
    super('Too many requests, please try again later.', 'RATE_LIMIT_EXCEEDED', 429)
  }
}

/**
 * Simple in-memory rate limiter based on the cache service.
 * In a distributed production environment, replace this with a Redis-based rate limiter (e.g. @upstash/ratelimit)
 */
export async function rateLimit(identifier: string, config: RateLimitConfig = { limit: 10, windowMs: 10000 }) {
  const key = `ratelimit:${identifier}`
  
  const currentCount = cache.get<number>(key) || 0

  if (currentCount >= config.limit) {
    throw new RateLimitError()
  }

  // Determine TTL in seconds for cache (minimum 1)
  const ttlSeconds = Math.max(1, Math.ceil(config.windowMs / 1000))
  cache.set(key, currentCount + 1, ttlSeconds)

  return {
    success: true,
    limit: config.limit,
    remaining: config.limit - (currentCount + 1),
  }
}
