// src/hooks/useFetch.ts
// ============================================================
//  useFetch — CORE DATA FETCHING HOOK
//
//  Implements the SWR (Stale-While-Revalidate) pattern:
//  1. If cache is FRESH  → return cached data, no network call
//  2. If cache is STALE  → return stale data immediately (fast!)
//                          then fetch fresh data in background
//  3. If cache is EMPTY  → show loading, fetch, store in cache
//
//  This means the UI never shows a loading spinner for data
//  the user has already seen — it shows the old data instantly
//  and silently updates it in the background.
// ============================================================

import { useState, useEffect, useCallback, useRef } from 'react';
import type { FetchState } from '../types';
import {
  getCache, setCache, isFresh, isStale, subscribe,
} from '../utils/cache';

interface UseFetchOptions {
  /** ms until data is considered stale. Default 30s */
  staleTime?: number;
  /** Whether to skip the fetch entirely */
  enabled?: boolean;
  /** Called when fetch succeeds */
  onSuccess?: (data: unknown) => void;
  /** Called when fetch fails */
  onError?: (error: string) => void;
}

export function useFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: UseFetchOptions = {},
): FetchState<T> {
  const {
    staleTime = 30_000,
    enabled = true,
    onSuccess,
    onError,
  } = options;

  // ---- State ----
  // We initialise from cache immediately — this is what makes
  // the SWR pattern feel instant on repeat visits.
  const cached = getCache<T>(key);
  const [data,    setData]    = useState<T | null>(cached?.data ?? null);
  const [loading, setLoading] = useState<boolean>(!cached && enabled);
  const [error,   setError]   = useState<string | null>(null);
  const [isStaleData, setIsStaleData] = useState(isStale(key));

  // Track if component is still mounted to avoid state updates after unmount
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // ---- Core Fetch Function ----
  const fetchData = useCallback(
    async (background = false) => {
      // background=true means we already have stale data to show —
      // don't show a loading spinner, just silently refetch
      if (!background) setLoading(true);
      setError(null);

      try {
        const result = await fetcher();

        if (!mountedRef.current) return;

        setCache(key, result, staleTime);
        setData(result);
        setIsStaleData(false);
        onSuccess?.(result);
      } catch (err) {
        if (!mountedRef.current) return;
        const message = (err as Error).message;
        setError(message);
        onError?.(message);
      } finally {
        if (mountedRef.current) setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, staleTime],
  );

  // ---- Effect: Fetch on mount / key change ----
  useEffect(() => {
    if (!enabled) return;

    if (isFresh(key)) {
      // Cache hit and still fresh — no network call needed
      const entry = getCache<T>(key);
      if (entry) setData(entry.data);
      setLoading(false);
      return;
    }

    if (isStale(key)) {
      // Stale data exists — show it immediately, fetch in background
      const entry = getCache<T>(key);
      if (entry) setData(entry.data);
      setIsStaleData(true);
      fetchData(true); // background refetch
      return;
    }

    // No cache at all — full loading fetch
    fetchData(false);
  }, [key, enabled, fetchData]);

  // ---- Subscribe to cache updates ----
  // If another hook fetches the same key, we update automatically
  useEffect(() => {
    const unsubscribe = subscribe(key, () => {
      const entry = getCache<T>(key);
      if (entry && mountedRef.current) {
        setData(entry.data);
        setIsStaleData(false);
      }
    });
    return unsubscribe;
  }, [key]);

  const refetch = useCallback(() => fetchData(false), [fetchData]);

  return { data, loading, error, refetch, isStale: isStaleData };
}
