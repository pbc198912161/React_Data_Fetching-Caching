// src/pages/Posts.tsx
import React, { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePaginatedFetch } from '../hooks/usePaginatedFetch';
import { api } from '../utils/api';
import { useAppContext } from '../context/AppContext';
import { SkeletonCard } from '../components/ui/Skeleton';
import { InlineError } from '../components/ui/ErrorBoundary';
import { Pagination } from '../components/ui/Pagination';
import { StaleIndicator } from '../components/ui/StaleIndicator';
import type { Post } from '../types';

const LIMIT = 10;

export const PostsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const filterUserId = searchParams.get('userId') ? Number(searchParams.get('userId')) : null;
  const { toggleFavouritePost, isFavourite } = useAppContext();

  const baseKey = filterUserId ? `/posts?userId=${filterUserId}` : '/posts';

  const fetcher = useCallback(
    (page: number, limit: number) => {
      const url = filterUserId
        ? `/users/${filterUserId}/posts?_page=${page}&_limit=${limit}`
        : `/posts?_page=${page}&_limit=${limit}`;
      return api.get<Post[]>(url);
    },
    [filterUserId],
  );

  const { data: posts, loading, error, pagination, nextPage, prevPage, goToPage, refetch, isStale } =
    usePaginatedFetch<Post>(baseKey, fetcher, 100, { limit: LIMIT });

  return (
    <div className="page-enter">
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
          <h1 style={{ fontFamily: 'var(--serif)', fontWeight: 400, fontSize: '2rem' }}>Posts</h1>
          <StaleIndicator isStale={isStale} loading={loading} />
          {filterUserId && (
            <span style={{
              background: 'rgba(99,102,241,0.12)', color: 'var(--accent2)',
              border: '1px solid rgba(99,102,241,0.25)', borderRadius: 99,
              fontSize: '0.72rem', fontFamily: 'var(--mono)', padding: '0.2rem 0.65rem',
            }}>filtered: user #{filterUserId}</span>
          )}
        </div>
        <p style={{ color: 'var(--text2)', fontSize: '0.875rem' }}>
          Page-based pagination with <code>usePaginatedFetch</code> — each page cached separately.
          Go back to a previous page and it loads instantly. Star to favourite.
        </p>
      </div>

      {error && <InlineError message={error} onRetry={refetch} />}

      {loading && !posts.length && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {Array.from({ length: LIMIT }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {posts.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {posts.map(post => (
            <article key={post.id} style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 12, padding: '1.25rem',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <span style={{ fontFamily: 'var(--mono)', fontSize: '0.68rem', color: 'var(--text3)' }}>
                  #{post.id} · user {post.userId}
                </span>
                <button
                  onClick={() => toggleFavouritePost(post.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', lineHeight: 1, flexShrink: 0, opacity: isFavourite(post.id) ? 1 : 0.3 }}
                  title={isFavourite(post.id) ? 'Remove favourite' : 'Add favourite'}
                >⭐</button>
              </div>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', textTransform: 'capitalize', lineHeight: 1.4 }}>
                {post.title}
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text2)', lineHeight: 1.6 }}>
                {post.body.slice(0, 100)}…
              </p>
            </article>
          ))}
        </div>
      )}

      <Pagination pagination={pagination} onNext={nextPage} onPrev={prevPage} onPage={goToPage} />
    </div>
  );
};
