// src/hooks/useMutation.ts
// ============================================================
//  useMutation — OPTIMISTIC UPDATES HOOK
//
//  WHAT IS AN OPTIMISTIC UPDATE?
//  Instead of waiting for the server to confirm a change,
//  we update the UI immediately as if it already succeeded.
//  If the server fails, we roll back to the previous state.
//
//  This makes the app feel instant — clicking "complete todo"
//  checks it off right away rather than spinning for 500ms.
//
//  FLOW:
//  1. User triggers mutation (e.g. toggles todo)
//  2. We save the current state as `previous`
//  3. We apply the optimistic update to the cache immediately
//  4. We send the real API request in the background
//  5a. If SUCCESS → keep the optimistic state, confirm it
//  5b. If FAILURE → restore `previous`, show error
// ============================================================

import { useState, useCallback } from 'react';
import type { MutationState } from '../types';
import { getCache, setCache, invalidateCache } from '../utils/cache';

interface UseMutationOptions<TData, TVariables> {
  /** Called before the mutation — return optimistic data */
  onMutate?: (variables: TVariables) => {
    cacheKey: string;
    optimisticData: TData;
  } | void;
  /** Called on success — good place to invalidate related cache keys */
  onSuccess?: (data: TData, variables: TVariables) => void;
  /** Called on error — receives error message and original variables */
  onError?: (error: string, variables: TVariables) => void;
  /** Always called after success or error */
  onSettled?: () => void;
}

export function useMutation<TData, TVariables = void>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options: UseMutationOptions<TData, TVariables> = {},
) {
  const [state, setState] = useState<MutationState<TData>>({
    status: 'idle',
    data: null,
    error: null,
  });


  const mutate = useCallback(
    async (variables: TVariables) => {
      setState({ status: 'loading', data: null, error: null });

      // ---- Step 1: Apply optimistic update ----
      let previousData: unknown = null;
      let optimisticCacheKey: string | null = null;

      if (options.onMutate) {
        const result = options.onMutate(variables);
        if (result) {
          optimisticCacheKey = result.cacheKey;
          // Save current cache state so we can roll back on error
          const current = getCache(result.cacheKey);
          previousData = current?.data ?? null;
          // Immediately update the cache with optimistic data
          setCache(result.cacheKey, result.optimisticData, 0); // staleTime=0 so it refetches
        }
      }

      // ---- Step 2: Fire the real API request ----
      try {
        const data = await mutationFn(variables);

        setState({ status: 'success', data, error: null });

        // Confirm the optimistic update (or let onSuccess invalidate & refetch)
        options.onSuccess?.(data, variables);
      } catch (err) {
        const message = (err as Error).message;

        // ---- Step 3: Roll back optimistic update on failure ----
        if (optimisticCacheKey && previousData !== null) {
          setCache(optimisticCacheKey, previousData, 30_000);
        } else if (optimisticCacheKey) {
          invalidateCache(optimisticCacheKey);
        }

        setState({ status: 'error', data: null, error: message });
        options.onError?.(message, variables);
      } finally {
        options.onSettled?.();
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mutationFn],
  );

  const reset = useCallback(() => {
    setState({ status: 'idle', data: null, error: null });
  }, []);

  return {
    mutate,
    reset,
    status:    state.status,
    data:      state.data,
    error:     state.error,
    isIdle:    state.status === 'idle',
    isLoading: state.status === 'loading',
    isSuccess: state.status === 'success',
    isError:   state.status === 'error',
  };
}
