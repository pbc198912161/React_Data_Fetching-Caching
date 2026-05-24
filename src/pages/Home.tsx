// src/pages/Home.tsx
import React from 'react';
import { Link } from 'react-router-dom';

const features = [
  {
    icon: '🗄️', title: 'SWR-Style Caching', color: 'var(--accent)',
    desc: 'In-memory cache with stale-while-revalidate. Stale data shows instantly while fresh data fetches in the background. No loading spinners on repeat visits.',
    tag: 'src/utils/cache.ts',
  },
  {
    icon: '⚡', title: 'Reusable Fetch Hooks', color: 'var(--cyan)',
    desc: 'useFetch, usePaginatedFetch, and useInfiniteScroll hooks built from scratch. Each one caches results under a unique key and subscribes to cache updates.',
    tag: 'src/hooks/',
  },
  {
    icon: '✨', title: 'Optimistic Updates', color: 'var(--yellow)',
    desc: 'Toggle a todo and it updates instantly — no spinner. If the server fails, the UI automatically rolls back to the previous state. Powered by useMutation.',
    tag: 'src/hooks/useMutation.ts',
  },
  {
    icon: '📄', title: 'Pagination & Infinite Scroll', color: 'var(--green)',
    desc: 'Two separate patterns: traditional page-based pagination on the Posts page, and infinite scroll with IntersectionObserver on the Photos page.',
    tag: 'usePaginatedFetch · useInfiniteScroll',
  },
  {
    icon: '💾', title: 'Persisted State', color: '#a78bfa',
    desc: 'Selected user and favourite posts survive route changes via React Context, and survive page refreshes via localStorage. No state lost on navigation.',
    tag: 'src/context/AppContext.tsx',
  },
  {
    icon: '🛡️', title: 'Error Boundaries', color: 'var(--red)',
    desc: 'React Error Boundary catches thrown errors and shows a recovery UI. Inline error states handle fetch failures gracefully with retry buttons.',
    tag: 'src/components/ui/ErrorBoundary.tsx',
  },
];

export const HomePage: React.FC = () => (
  <div className="page-enter">
    {/* Hero */}
    <div style={{ textAlign: 'center', padding: '3rem 1rem 4rem' }}>
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 8,
        fontFamily: 'var(--mono)', fontSize: '0.72rem', letterSpacing: 2,
        textTransform: 'uppercase', color: 'var(--cyan)',
        background: 'rgba(34,211,238,0.07)', border: '1px solid rgba(34,211,238,0.2)',
        borderRadius: 99, padding: '0.35rem 1rem', marginBottom: '1.75rem',
      }}>
        <span>●</span> Frontend Development · Intermediate
      </div>

      <h1 style={{
        fontFamily: 'var(--serif)',
        fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
        fontWeight: 400, lineHeight: 1.05,
        letterSpacing: '-1px', marginBottom: '1.5rem',
      }}>
        React Data Fetching<br />
        <span style={{
          background: 'linear-gradient(90deg, var(--accent), var(--cyan))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>&amp; Caching</span>
      </h1>

      <p style={{
        color: 'var(--text2)', maxWidth: 560, margin: '0 auto 2.5rem',
        fontSize: '1.05rem', lineHeight: 1.7,
      }}>
        A React + TypeScript app demonstrating SWR-style caching, optimistic updates,
        pagination, infinite scroll, error boundaries, and persisted state —
        all built from scratch without external data-fetching libraries.
      </p>

      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        {[
          { to: '/users', label: '👥 Users', color: 'var(--accent)' },
          { to: '/posts', label: '📝 Posts', color: 'var(--cyan)' },
          { to: '/todos', label: '✅ Todos', color: 'var(--green)' },
          { to: '/cache', label: '🗄️ Cache Inspector', color: 'var(--yellow)' },
        ].map(link => (
          <Link key={link.to} to={link.to} style={{
            padding: '0.6rem 1.4rem', borderRadius: 8,
            background: 'var(--surface2)', border: '1px solid var(--border2)',
            color: link.color, fontWeight: 600, fontSize: '0.875rem',
            transition: 'all 0.15s ease',
          }}>
            {link.label}
          </Link>
        ))}
      </div>
    </div>

    {/* Features grid */}
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
      gap: '1.25rem',
    }}>
      {features.map(f => (
        <div key={f.title} style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 12, padding: '1.5rem',
          transition: 'border-color 0.2s ease, transform 0.2s ease',
        }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLDivElement).style.borderColor = f.color;
            (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-3px)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)';
            (e.currentTarget as HTMLDivElement).style.transform = 'none';
          }}
        >
          <div style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>{f.icon}</div>
          <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', fontSize: '1rem' }}>
            {f.title}
          </h3>
          <p style={{ color: 'var(--text2)', fontSize: '0.875rem', lineHeight: 1.6, marginBottom: '1rem' }}>
            {f.desc}
          </p>
          <code style={{ fontSize: '0.72rem' }}>{f.tag}</code>
        </div>
      ))}
    </div>
  </div>
);
