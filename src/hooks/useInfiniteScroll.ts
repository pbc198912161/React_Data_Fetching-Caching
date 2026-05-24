// src/hooks/useInfiniteScroll.ts
// ============================================================
//  useInfiniteScroll — INFINITE SCROLL HOOK
//
//  Uses IntersectionObserver to detect when the user scrolls
//  to the bottom sentinel element, then loads the next page.
//
//  All loaded items are accumulated in a single array — unlike
//  pagination which shows one page at a time.
//
//  Each page batch is still cached individually so if the user
//  refreshes or revisits, the first page loads from cache.
// ============================================================

import { useState, useCallback, useRef, useEffect } from 'react';
import { getCache, setCache, isFresh } from '../utils/cache';

interface UseInfiniteScrollOptions {
  limit?: number;
  staleTime?: number;
}

interface InfiniteScrollResult<T> {
  items: T[];
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  sentinelRef: React.RefObject<HTMLDivElement>;
  reset: () => void;
}

export function useInfiniteScroll<T>(
  baseKey: string,
  fetcher: (page: number, limit: number) => Promise<T[]>,
  options: UseInfiniteScrollOptions = {},
): InfiniteScrollResult<T> {
  const { limit = 10, staleTime = 60_000 } = options;

  const [items,       setItems]       = useState<T[]>([]);
  const [page,        setPage]        = useState(1);
  const [loading,     setLoading]     = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error,       setError]       = useState<string | null>(null);
  const [hasMore,     setHasMore]     = useState(true);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const mountedRef  = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // ---- Fetch one page ----
  const fetchPage = useCallback(async (pageNum: number) => {
    const key = `${baseKey}?_page=${pageNum}&_limit=${limit}`;

    // Check cache first
    if (isFresh(key)) {
      const cached = getCache<T[]>(key);
      if (cached) {
        if (!mountedRef.current) return;
        if (pageNum === 1) {
          setItems(cached.data);
        } else {
          setItems(prev => [...prev, ...cached.data]);
        }
        setHasMore(cached.data.length === limit);
        setLoading(false);
        setLoadingMore(false);
        return;
      }
    }

    try {
      const result = await fetcher(pageNum, limit);
      if (!mountedRef.current) return;

      setCache(key, result, staleTime);

      if (pageNum === 1) {
        setItems(result);
      } else {
        setItems(prev => [...prev, ...result]);
      }

      // If we got fewer items than the limit, there's no more data
      setHasMore(result.length === limit);
    } catch (err) {
      if (!mountedRef.current) return;
      setError((err as Error).message);
    } finally {
      if (mountedRef.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, [baseKey, limit, staleTime, fetcher]);

  // ---- Fetch first page on mount ----
  useEffect(() => {
    setLoading(true);
    fetchPage(1);
  }, [fetchPage]);

  // ---- IntersectionObserver watches the sentinel div ----
  useEffect(() => {
    if (!sentinelRef.current || !hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          setLoadingMore(true);
          const nextPage = page + 1;
          setPage(nextPage);
          fetchPage(nextPage);
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, page, fetchPage]);

  const reset = useCallback(() => {
    setItems([]);
    setPage(1);
    setLoading(true);
    setHasMore(true);
    setError(null);
    fetchPage(1);
  }, [fetchPage]);

  return { items, loading, loadingMore, error, hasMore, sentinelRef, reset };
}
