// src/pages/Users.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { api, endpoints } from '../utils/api';
import { useAppContext } from '../context/AppContext';
import { SkeletonUserCard } from '../components/ui/Skeleton';
import { InlineError } from '../components/ui/ErrorBoundary';
import { StaleIndicator } from '../components/ui/StaleIndicator';
import type { User } from '../types';

export const UsersPage: React.FC = () => {
  const { selectedUserId, selectUser } = useAppContext();

  const { data: users, loading, error, refetch, isStale } = useFetch<User[]>(
    endpoints.users(),
    () => api.get<User[]>(endpoints.users()),
    { staleTime: 60_000 },
  );

  return (
    <div className="page-enter">
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
          <h1 style={{ fontFamily: 'var(--serif)', fontWeight: 400, fontSize: '2rem' }}>Users</h1>
          <StaleIndicator isStale={isStale} loading={loading} />
        </div>
        <p style={{ color: 'var(--text2)', fontSize: '0.875rem' }}>
          Fetched with <code>useFetch</code> — 60s stale time. Click a user to select them, then navigate to Posts or Todos to see filtered data persist across routes.
        </p>
      </div>

      {error && <InlineError message={error} onRetry={refetch} />}

      {loading && !users && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
          {Array.from({ length: 6 }).map((_, i) => <SkeletonUserCard key={i} />)}
        </div>
      )}

      {users && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
          {users.map(user => {
            const isSelected = selectedUserId === user.id;
            return (
              <div
                key={user.id}
                onClick={() => selectUser(isSelected ? null : user.id)}
                style={{
                  background: 'var(--surface)',
                  border: `1.5px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: 12, padding: '1.25rem', cursor: 'pointer',
                  transition: 'all 0.18s ease', position: 'relative',
                  boxShadow: isSelected ? '0 0 0 3px var(--accent-glow)' : 'none',
                }}
              >
                {isSelected && (
                  <span style={{
                    position: 'absolute', top: 10, right: 10,
                    background: 'var(--accent)', color: '#fff',
                    borderRadius: 99, fontSize: '0.65rem', fontWeight: 700, padding: '0.15rem 0.5rem',
                  }}>Selected</span>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '0.85rem' }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: '50%',
                    background: `hsl(${user.id * 37}, 60%, 35%)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, color: '#fff', fontSize: '0.9rem', flexShrink: 0,
                  }}>{user.name.charAt(0)}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{user.name}</div>
                    <div style={{ color: 'var(--text3)', fontSize: '0.78rem', fontFamily: 'var(--mono)' }}>@{user.username}</div>
                  </div>
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text2)', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                  <div>✉️ {user.email}</div>
                  <div>🏢 {user.company.name}</div>
                  <div>📍 {user.address.city}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.85rem' }}>
                  <Link to={`/posts?userId=${user.id}`} onClick={e => e.stopPropagation()}
                    style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem', borderRadius: 6, background: 'var(--surface2)', border: '1px solid var(--border2)', color: 'var(--text2)' }}>
                    Posts →
                  </Link>
                  <Link to={`/todos?userId=${user.id}`} onClick={e => e.stopPropagation()}
                    style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem', borderRadius: 6, background: 'var(--surface2)', border: '1px solid var(--border2)', color: 'var(--text2)' }}>
                    Todos →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
