// src/hooks/usePaginatedFetch.ts
// ============================================================
//  usePaginatedFetch — PAGE-BASED PAGINATION HOOK
//
//  Each page is cached separately under its own key:
//  "/posts?_page=1&_limit=10", "/posts?_page=2&_limit=10" etc.
//
//  This means navigating back to a previous page is instant
//  because it's already in the cache.
// ============================================================

import { useState, useCallback } from 'react';
import { useFetch } from './useFetch';
import type { PaginationState } from '../types';

interface UsePaginatedFetchOptions {
  initialPage?: number;
  limit?: number;
  staleTime?: number;
}

interface PaginatedResult<T> {
  data: T[];
  loading: boolean;
  error: string | null;
  pagination: PaginationState;
  goToPage: (page: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  refetch: () => void;
  isStale: boolean;
}

export function usePaginatedFetch<T>(
  baseKey: string,
  baseFetcher: (page: number, limit: number) => Promise<T[]>,
  total: number,
  options: UsePaginatedFetchOptions = {},
): PaginatedResult<T> {
  const { initialPage = 1, limit = 10, staleTime = 30_000 } = options;

  const [page, setPage] = useState(initialPage);

  // Key includes page + limit so each page is cached separately
  const key = `${baseKey}?_page=${page}&_limit=${limit}`;

  const fetcher = useCallback(
    () => baseFetcher(page, limit),
    [page, limit, baseFetcher],
  );

  const { data, loading, error, refetch, isStale } = useFetch<T[]>(
    key,
    fetcher,
    { staleTime },
  );

  const hasMore = page * limit < total;

  const goToPage = useCallback((newPage: number) => {
    const maxPage = Math.ceil(total / limit);
    setPage(Math.max(1, Math.min(newPage, maxPage)));
  }, [total, limit]);

  const nextPage = useCallback(() => goToPage(page + 1), [page, goToPage]);
  const prevPage = useCallback(() => goToPage(page - 1), [page, goToPage]);

  return {
    data: data ?? [],
    loading,
    error,
    pagination: { page, limit, total, hasMore },
    goToPage,
    nextPage,
    prevPage,
    refetch,
    isStale,
  };
}
