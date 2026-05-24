// src/pages/Todos.tsx
import React, { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { useMutation } from '../hooks/useMutation';
import { api, endpoints } from '../utils/api';
import { useAppContext } from '../context/AppContext';
import { Skeleton } from '../components/ui/Skeleton';
import { InlineError } from '../components/ui/ErrorBoundary';
import { StaleIndicator } from '../components/ui/StaleIndicator';
import type { Todo } from '../types';

export const TodosPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const filterUserId = searchParams.get('userId') ? Number(searchParams.get('userId')) : null;
  const { toggleTodo, isTodoCompleted } = useAppContext();

  const key = filterUserId ? endpoints.userTodos(filterUserId) : endpoints.todos();

  const { data: todos, loading, error, refetch, isStale } = useFetch<Todo[]>(
    key,
    () => api.get<Todo[]>(key),
    { staleTime: 30_000 },
  );

  // useMutation for the toggle — demonstrates optimistic updates
  // Generic: <TData = Todo, TVariables = Todo>
  // onMutate must return { cacheKey, optimisticData: Todo } not Todo[]
  // so we store the full updated array as the cache value (which is Todo[])
  const { mutate: toggleMutate, isLoading: mutating } = useMutation<Todo, Todo>(
    (todo: Todo) => api.patch<Todo>(`/todos/${todo.id}`, { completed: !todo.completed }),
    {
      onMutate: (todo) => ({
        cacheKey: key,
        // optimisticData here is the NEW full array stored in the cache
        // We cast to Todo to satisfy the generic — the cache accepts unknown
        optimisticData: (todos?.map(t =>
          t.id === todo.id ? { ...t, completed: !t.completed } : t
        ) ?? []) as unknown as Todo,
      }),
    },
  );

  const handleToggle = useCallback((todo: Todo) => {
    toggleTodo(todo.id, todo.completed);
    toggleMutate(todo);
  }, [toggleTodo, toggleMutate]);

  const displayedTodos = todos ?? [];
  const completed = displayedTodos.filter(t => isTodoCompleted(t.id, t.completed)).length;

  return (
    <div className="page-enter">
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
          <h1 style={{ fontFamily: 'var(--serif)', fontWeight: 400, fontSize: '2rem' }}>Todos</h1>
          <StaleIndicator isStale={isStale} loading={loading} />
          {filterUserId && (
            <span style={{
              background: 'rgba(52,211,153,0.1)', color: 'var(--green)',
              border: '1px solid rgba(52,211,153,0.25)', borderRadius: 99,
              fontSize: '0.72rem', fontFamily: 'var(--mono)', padding: '0.2rem 0.65rem',
            }}>user #{filterUserId}</span>
          )}
        </div>
        <p style={{ color: 'var(--text2)', fontSize: '0.875rem' }}>
          Toggle any todo — it updates <strong style={{ color: 'var(--text)' }}>instantly</strong> with an optimistic update via <code>useMutation</code>.
          State persists across route changes via React Context.
          {displayedTodos.length > 0 && <span style={{ color: 'var(--text3)' }}> · {completed}/{displayedTodos.length} completed</span>}
        </p>
      </div>

      {error && <InlineError message={error} onRetry={refetch} />}

      {loading && !todos && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} height="52px" borderRadius={10} />
          ))}
        </div>
      )}

      {todos && (
        <>
          {/* Progress bar */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text2)' }}>Progress</span>
              <span style={{ fontSize: '0.78rem', fontFamily: 'var(--mono)', color: 'var(--green)' }}>
                {todos.length > 0 ? Math.round((completed / todos.length) * 100) : 0}%
              </span>
            </div>
            <div style={{ height: 5, background: 'var(--surface2)', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 99,
                background: 'linear-gradient(90deg, var(--accent), var(--green))',
                width: `${todos.length > 0 ? (completed / todos.length) * 100 : 0}%`,
                transition: 'width 0.4s ease',
              }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {todos.map(todo => {
              const isCompleted = isTodoCompleted(todo.id, todo.completed);
              return (
                <div
                  key={todo.id}
                  onClick={() => !mutating && handleToggle(todo)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.85rem',
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: 10, padding: '0.85rem 1rem', cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    opacity: mutating ? 0.7 : 1,
                    borderColor: isCompleted ? 'rgba(52,211,153,0.2)' : 'var(--border)',
                  }}
                >
                  {/* Custom checkbox */}
                  <div style={{
                    width: 20, height: 20, borderRadius: 6, flexShrink: 0,
                    border: `2px solid ${isCompleted ? 'var(--green)' : 'var(--border2)'}`,
                    background: isCompleted ? 'var(--green)' : 'transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.15s ease',
                    fontSize: '0.7rem', color: '#000', fontWeight: 700,
                  }}>
                    {isCompleted && '✓'}
                  </div>

                  <span style={{
                    flex: 1, fontSize: '0.875rem',
                    color: isCompleted ? 'var(--text3)' : 'var(--text)',
                    textDecoration: isCompleted ? 'line-through' : 'none',
                    transition: 'all 0.15s ease',
                    textTransform: 'capitalize',
                  }}>
                    {todo.title}
                  </span>

                  <span style={{
                    fontFamily: 'var(--mono)', fontSize: '0.65rem',
                    color: 'var(--text3)',
                  }}>#{todo.id}</span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
