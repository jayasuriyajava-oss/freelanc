// Simple in-memory cache implementation
// For production, this should be replaced with Redis

interface CacheItem<T> {
  value: T
  expiresAt: number
}

class CacheService {
  private cache = new Map<string, CacheItem<any>>()

  /**
   * Set a value in the cache with a TTL
   * @param key Cache key
   * @param value Value to cache
   * @param ttlSeconds Time to live in seconds
   */
  set<T>(key: string, value: T, ttlSeconds: number): void {
    const expiresAt = Date.now() + ttlSeconds * 1000
    this.cache.set(key, { value, expiresAt })
  }

  /**
   * Get a value from the cache
   * @param key Cache key
   * @returns The cached value, or null if it doesn't exist or has expired
   */
  get<T>(key: string): T | null {
    const item = this.cache.get(key)
    
    if (!item) return null

    if (Date.now() > item.expiresAt) {
      this.cache.delete(key)
      return null
    }

    return item.value as T
  }

  /**
   * Delete a value from the cache
   * @param key Cache key
   */
  delete(key: string): void {
    this.cache.delete(key)
  }

  /**
   * Clear the entire cache
   */
  clear(): void {
    this.cache.clear()
  }
}

export const cache = new CacheService()
