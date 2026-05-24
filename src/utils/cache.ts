// src/utils/cache.ts
// ============================================================
//  IN-MEMORY CACHE
//  This is the core of our SWR-style data fetching system.
//
//  HOW IT WORKS:
//  1. First fetch → hits network, stores result in cache
//  2. Second fetch (same key, still fresh) → returns cache instantly
//  3. Second fetch (same key, stale) → returns stale data immediately,
//     then refetches in background (stale-while-revalidate pattern)
//  4. Cache is shared across the whole app via module singleton
//
//  WHY A MAP?
//  Map is faster than a plain object for frequent get/set,
//  and keys can be any string (including URLs with special chars).
// ============================================================

import type { CacheEntry, CacheStore } from '../types';

// Module-level singleton — shared across all hooks in the app
const cache: CacheStore = new Map();

// Subscribers: components that want to re-render when a key updates
const subscribers = new Map<string, Set<() => void>>();

/**
 * Store data in the cache under `key`.
 * Also notifies any subscribers watching that key.
 */
export function setCache<T>(key: string, data: T, staleTime = 30_000): void {
  cache.set(key, {
    data,
    timestamp: Date.now(),
    staleTime,
  } as CacheEntry<T>);

  // Notify all subscribers of this key that fresh data is available
  subscribers.get(key)?.forEach(cb => cb());
}

/**
 * Retrieve a cache entry. Returns null if not present.
 */
export function getCache<T>(key: string): CacheEntry<T> | null {
  return (cache.get(key) as CacheEntry<T>) ?? null;
}

/**
 * Check if a cache entry is still fresh (not yet stale).
 */
export function isFresh(key: string): boolean {
  const entry = cache.get(key);
  if (!entry) return false;
  return Date.now() - entry.timestamp < entry.staleTime;
}

/**
 * Check if a cache entry exists but is stale.
 */
export function isStale(key: string): boolean {
  const entry = cache.get(key);
  if (!entry) return false;
  return Date.now() - entry.timestamp >= entry.staleTime;
}

/**
 * Delete a specific key from the cache.
 * Use after mutations to force a fresh fetch.
 */
export function invalidateCache(key: string): void {
  cache.delete(key);
  subscribers.get(key)?.forEach(cb => cb());
}

/**
 * Invalidate all keys that start with a prefix.
 * e.g. invalidateCacheByPrefix('/posts') clears all post queries.
 */
export function invalidateCacheByPrefix(prefix: string): void {
  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) {
      cache.delete(key);
      subscribers.get(key)?.forEach(cb => cb());
    }
  }
}

/**
 * Subscribe to cache updates for a key.
 * Returns an unsubscribe function.
 */
export function subscribe(key: string, callback: () => void): () => void {
  if (!subscribers.has(key)) {
    subscribers.set(key, new Set());
  }
  subscribers.get(key)!.add(callback);
  return () => subscribers.get(key)?.delete(callback);
}

/**
 * Get all current cache keys (useful for debugging).
 */
export function getCacheKeys(): string[] {
  return Array.from(cache.keys());
}

/**
 * Clear the entire cache. Useful for logout or testing.
 */
export function clearCache(): void {
  cache.clear();
}
