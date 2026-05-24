// src/components/ui/Skeleton.tsx
import React from 'react';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = '1em',
  borderRadius = 6,
  className = '',
}) => (
  <span
    className={`skeleton ${className}`}
    style={{ display: 'block', width, height, borderRadius }}
    aria-hidden="true"
  />
);

// ---- Preset skeletons ----

export const SkeletonText: React.FC<{ lines?: number }> = ({ lines = 3 }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
    {Array.from({ length: lines }).map((_, i) => (
      <Skeleton
        key={i}
        height="0.9em"
        width={i === lines - 1 ? '65%' : '100%'}
      />
    ))}
  </div>
);

export const SkeletonCard: React.FC = () => (
  <div style={{
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    padding: '1.25rem',
  }}>
    <div style={{ marginBottom: '0.75rem' }}><Skeleton height="1rem" width="60%" /></div>
    <SkeletonText lines={3} />
    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
      <Skeleton height="1.6rem" width="4rem" borderRadius={99} />
      <Skeleton height="1.6rem" width="4rem" borderRadius={99} />
    </div>
  </div>
);

export const SkeletonUserCard: React.FC = () => (
  <div style={{
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    padding: '1.25rem',
    display: 'flex',
    gap: '1rem',
    alignItems: 'flex-start',
  }}>
    <Skeleton width={44} height={44} borderRadius="50%" />
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <Skeleton height="1rem" width="55%" />
      <Skeleton height="0.8rem" width="40%" />
      <Skeleton height="0.8rem" width="70%" />
    </div>
  </div>
);
