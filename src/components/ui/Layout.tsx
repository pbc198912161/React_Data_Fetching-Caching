// src/components/ui/Layout.tsx
import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';

const NAV_ITEMS = [
  { to: '/',         label: 'Home',     icon: '⚡' },
  { to: '/users',    label: 'Users',    icon: '👥' },
  { to: '/posts',    label: 'Posts',    icon: '📝' },
  { to: '/todos',    label: 'Todos',    icon: '✅' },
  { to: '/photos',   label: 'Photos',   icon: '🖼️' },
  { to: '/cache',    label: 'Cache',    icon: '🗄️' },
];

export const Layout: React.FC = () => {
  const { selectedUserId, selectUser } = useAppContext();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* ---- Top Nav ---- */}
      <header style={{
        height: 'var(--nav-h)', background: 'var(--bg2)',
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center',
        padding: '0 1.5rem', gap: '1rem',
        position: 'sticky', top: 0, zIndex: 100,
        backdropFilter: 'blur(12px)',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          fontWeight: 800, fontSize: '1.05rem', letterSpacing: '-0.5px',
          marginRight: '1rem',
        }}>
          <span style={{
            width: 28, height: 28, borderRadius: 7,
            background: 'linear-gradient(135deg, #6366f1, #22d3ee)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.8rem',
          }}>R</span>
          <span>DataFetch</span>
        </div>

        {/* Desktop nav */}
        <nav style={{ display: 'flex', gap: '4px', flex: 1 }}>
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              style={({ isActive }) => ({
                padding: '0.4rem 0.85rem',
                borderRadius: 7,
                fontSize: '0.875rem',
                fontWeight: 500,
                color: isActive ? 'var(--text)' : 'var(--text2)',
                background: isActive ? 'var(--surface2)' : 'transparent',
                transition: 'all 0.15s ease',
                display: 'flex', alignItems: 'center', gap: '6px',
              })}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Selected user indicator */}
        {selectedUserId && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            background: 'var(--surface2)', border: '1px solid var(--border2)',
            borderRadius: 7, padding: '0.35rem 0.75rem',
            fontSize: '0.78rem', color: 'var(--text2)',
          }}>
            <span style={{
              width: 18, height: 18, borderRadius: '50%',
              background: 'var(--accent)', fontSize: '0.6rem',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: 700,
            }}>{selectedUserId}</span>
            <span>User {selectedUserId} selected</span>
            <button
              onClick={() => selectUser(null)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text3)', fontSize: '0.8rem', padding: '0 2px',
              }}
              title="Deselect user"
            >✕</button>
          </div>
        )}
      </header>

      {/* ---- Page Content ---- */}
      <main style={{
        flex: 1, maxWidth: 1200, width: '100%',
        margin: '0 auto', padding: '2rem 1.5rem',
      }}>
        <Outlet />
      </main>

      {/* ---- Footer ---- */}
      <footer style={{
        textAlign: 'center', padding: '1.25rem',
        borderTop: '1px solid var(--border)',
        color: 'var(--text3)', fontSize: '0.75rem',
        fontFamily: 'var(--mono)',
      }}>
        React Data Fetching & Caching ·{' '}
        <span style={{ color: 'var(--accent2)' }}>SWR Pattern</span> ·{' '}
        <span style={{ color: 'var(--cyan)' }}>Optimistic Updates</span> ·{' '}
        <span style={{ color: 'var(--green)' }}>TypeScript</span>
      </footer>
    </div>
  );
};
