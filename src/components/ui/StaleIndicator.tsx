// src/components/ui/StaleIndicator.tsx
import React from 'react';

interface StaleIndicatorProps {
  isStale: boolean;
  loading: boolean;
}

/**
 * Shows a small badge indicating the data freshness state.
 * This makes the SWR behaviour visible so you can see it working.
 */
export const StaleIndicator: React.FC<StaleIndicatorProps> = ({ isStale, loading }) => {
  if (!isStale && !loading) return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      fontSize: '0.68rem', fontFamily: 'var(--mono)',
      color: 'var(--green)',
      background: 'rgba(52,211,153,0.08)',
      border: '1px solid rgba(52,211,153,0.2)',
      borderRadius: 99, padding: '0.18rem 0.6rem',
    }}>
      <span style={{
        width: 5, height: 5, borderRadius: '50%',
        background: 'var(--green)', display: 'inline-block',
      }} />
      fresh
    </span>
  );

  if (isStale && loading) return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      fontSize: '0.68rem', fontFamily: 'var(--mono)',
      color: 'var(--yellow)',
      background: 'rgba(251,191,36,0.08)',
      border: '1px solid rgba(251,191,36,0.2)',
      borderRadius: 99, padding: '0.18rem 0.6rem',
    }}>
      <span style={{
        width: 6, height: 6, borderRadius: '50%',
        border: '1.5px solid var(--yellow)',
        borderTopColor: 'transparent',
        display: 'inline-block',
        animation: 'spin 0.7s linear infinite',
      }} />
      revalidating
    </span>
  );

  if (loading) return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      fontSize: '0.68rem', fontFamily: 'var(--mono)',
      color: 'var(--accent2)',
      background: 'rgba(99,102,241,0.08)',
      border: '1px solid rgba(99,102,241,0.2)',
      borderRadius: 99, padding: '0.18rem 0.6rem',
    }}>
      <span style={{
        width: 6, height: 6, borderRadius: '50%',
        border: '1.5px solid var(--accent2)',
        borderTopColor: 'transparent',
        display: 'inline-block',
        animation: 'spin 0.7s linear infinite',
      }} />
      fetching
    </span>
  );

  return null;
};
