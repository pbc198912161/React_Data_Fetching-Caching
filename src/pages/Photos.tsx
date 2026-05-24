// src/pages/Photos.tsx
import React, { useCallback } from 'react';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { api } from '../utils/api';
import { InlineError } from '../components/ui/ErrorBoundary';
import { Skeleton } from '../components/ui/Skeleton';
import type { Photo } from '../types';

export const PhotosPage: React.FC = () => {
  const fetcher = useCallback(
    (page: number, limit: number) =>
      api.get<Photo[]>(`/photos?_page=${page}&_limit=${limit}`),
    [],
  );

  const { items: photos, loading, loadingMore, error, hasMore, sentinelRef, reset } =
    useInfiniteScroll<Photo>('/photos-infinite', fetcher, { limit: 20 });

  return (
    <div className="page-enter">
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
          <h1 style={{ fontFamily: 'var(--serif)', fontWeight: 400, fontSize: '2rem' }}>Photos</h1>
          <span style={{
            background: 'rgba(167,139,250,0.1)', color: '#a78bfa',
            border: '1px solid rgba(167,139,250,0.25)', borderRadius: 99,
            fontSize: '0.72rem', fontFamily: 'var(--mono)', padding: '0.2rem 0.65rem',
          }}>{photos.length} loaded</span>
        </div>
        <p style={{ color: 'var(--text2)', fontSize: '0.875rem' }}>
          Infinite scroll powered by <code>IntersectionObserver</code> in <code>useInfiniteScroll</code>.
          Scroll to the bottom to load more. Each page batch is cached — refresh reuses the first page from cache.
        </p>
      </div>

      {error && <InlineError message={error} onRetry={reset} />}

      {loading && !photos.length && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.75rem' }}>
          {Array.from({ length: 20 }).map((_, i) => (
            <Skeleton key={i} height="150px" borderRadius={10} />
          ))}
        </div>
      )}

      {photos.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.75rem' }}>
          {photos.map(photo => (
            <div key={photo.id} style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 10, overflow: 'hidden',
              transition: 'transform 0.15s ease, border-color 0.15s ease',
            }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLDivElement).style.transform = 'scale(1.03)';
                (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border2)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLDivElement).style.transform = 'none';
                (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)';
              }}
            >
              <img
                src={photo.thumbnailUrl}
                alt={photo.title}
                loading="lazy"
                style={{ width: '100%', height: 150, objectFit: 'cover', display: 'block' }}
              />
              <div style={{ padding: '0.5rem 0.6rem' }}>
                <p style={{
                  fontSize: '0.68rem', color: 'var(--text3)',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {photo.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sentinel — IntersectionObserver watches this div */}
      <div ref={sentinelRef} style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '1rem' }}>
        {loadingMore && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text2)', fontSize: '0.875rem' }}>
            <span style={{
              width: 20, height: 20, borderRadius: '50%',
              border: '2px solid var(--border2)', borderTopColor: 'var(--accent)',
              animation: 'spin 0.7s linear infinite', display: 'inline-block',
            }} />
            Loading more…
          </div>
        )}
        {!hasMore && photos.length > 0 && (
          <span style={{ color: 'var(--text3)', fontSize: '0.8rem', fontFamily: 'var(--mono)' }}>
            — end of results ({photos.length} photos) —
          </span>
        )}
      </div>
    </div>
  );
};
