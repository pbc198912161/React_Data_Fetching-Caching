// src/types/index.ts
// ============================================================
//  SHARED TYPES
//  All API response shapes and application state types live
//  here. Centralising them means if the API changes, you
//  update one file and TypeScript tells you everywhere else
//  that needs to change.
// ============================================================

// ---- API Response Types ----

export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  website: string;
  company: { name: string; catchPhrase: string; bs: string };
  address: {
    street: string; suite: string; city: string; zipcode: string;
    geo: { lat: string; lng: string };
  };
}

export interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
}

export interface Comment {
  id: number;
  postId: number;
  name: string;
  email: string;
  body: string;
}

export interface Todo {
  id: number;
  userId: number;
  title: string;
  completed: boolean;
}

export interface Photo {
  id: number;
  albumId: number;
  title: string;
  url: string;
  thumbnailUrl: string;
}

// ---- Cache Types ----

/**
 * Each cache entry wraps the data with metadata so we know
 * when it was fetched and whether it's still fresh.
 */
export interface CacheEntry<T> {
  data: T;
  timestamp: number;      // Date.now() when fetched
  staleTime: number;      // ms until considered stale
}

export type CacheStore = Map<string, CacheEntry<unknown>>;

// ---- Fetch Hook State ----

/**
 * The shape returned by every useFetch* hook.
 * A discriminated union would be more strict but
 * this flat shape is simpler to destructure at call sites.
 */
export interface FetchState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  /** Manually re-trigger the fetch */
  refetch: () => void;
  /** Whether data exists but is stale (older than staleTime) */
  isStale: boolean;
}

// ---- Mutation Types ----

export type MutationStatus = 'idle' | 'loading' | 'success' | 'error';

export interface MutationState<T> {
  status: MutationStatus;
  data: T | null;
  error: string | null;
}

// ---- Pagination ----

export interface PaginationState {
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

// ---- Optimistic Update ----

/**
 * An item in the optimistic updates queue.
 * If the server call fails, we roll back using `previous`.
 */
export interface OptimisticUpdate<T> {
  id: string;
  optimistic: T;
  previous: T;
  status: 'pending' | 'confirmed' | 'rolled-back';
}
