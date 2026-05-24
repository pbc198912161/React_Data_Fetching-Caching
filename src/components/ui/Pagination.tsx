// src/components/ui/Pagination.tsx
import React from 'react';
import type { PaginationState } from '../../types';

interface PaginationProps {
  pagination: PaginationState;
  onNext: () => void;
  onPrev: () => void;
  onPage: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  pagination: { page, limit, total, hasMore },
  onNext, onPrev, onPage,
}) => {
  const totalPages = Math.ceil(total / limit);
  if (totalPages <= 1) return null;

  // Show at most 5 page buttons around the current page
  const getPageNumbers = () => {
    const delta = 2;
    const range: (number | '...')[] = [];
    for (let i = Math.max(2, page - delta); i <= Math.min(totalPages - 1, page + delta); i++) {
      range.push(i);
    }
    if (page - delta > 2)       range.unshift('...');
    if (page + delta < totalPages - 1) range.push('...');
    range.unshift(1);
    if (totalPages > 1) range.push(totalPages);
    return range;
  };

  const btnStyle = (active = false, disabled = false): React.CSSProperties => ({
    minWidth: 36, height: 36,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: 7, border: '1px solid',
    borderColor: active ? 'var(--accent)' : 'var(--border2)',
    background: active ? 'rgba(99,102,241,0.15)' : 'var(--surface)',
    color: active ? 'var(--accent2)' : disabled ? 'var(--text3)' : 'var(--text2)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.45 : 1,
    fontSize: '0.85rem', fontWeight: active ? 700 : 400,
    fontFamily: 'var(--mono)',
    transition: 'all 0.15s ease',
  });

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      gap: '4px', marginTop: '2rem', flexWrap: 'wrap',
    }}>
      <button style={btnStyle(false, page === 1)} onClick={onPrev} disabled={page === 1}>
        ←
      </button>

      {getPageNumbers().map((p, i) =>
        p === '...' ? (
          <span key={`dots-${i}`} style={{ color: 'var(--text3)', padding: '0 4px' }}>…</span>
        ) : (
          <button
            key={p}
            style={btnStyle(p === page)}
            onClick={() => onPage(p as number)}
          >
            {p}
          </button>
        ),
      )}

      <button style={btnStyle(false, !hasMore)} onClick={onNext} disabled={!hasMore}>
        →
      </button>

      <span style={{
        marginLeft: '0.75rem', fontSize: '0.75rem',
        color: 'var(--text3)', fontFamily: 'var(--mono)',
      }}>
        {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
      </span>
    </div>
  );
};
