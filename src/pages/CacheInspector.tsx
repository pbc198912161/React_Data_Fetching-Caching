// src/pages/CacheInspector.tsx
import React, { useState, useEffect } from 'react';
import { getCacheKeys, getCache, clearCache, invalidateCache } from '../utils/cache';

export const CacheInspectorPage: React.FC = () => {
  const [keys, setKeys] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);

  const refresh = () => setKeys(getCacheKeys());

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 1000);
    return () => clearInterval(interval);
  }, []);

  const selectedEntry = selected ? getCache(selected) : null;
  const age = selectedEntry ? Math.round((Date.now() - selectedEntry.timestamp) / 1000) : 0;
  const isEntryFresh = selectedEntry ? Date.now() - selectedEntry.timestamp < selectedEntry.staleTime : false;

  return (
    <div className="page-enter">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: 'var(--serif)', fontWeight: 400, fontSize: '2rem', marginBottom: '0.5rem' }}>
          Cache Inspector
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: '0.875rem' }}>
          Live view of the in-memory cache. Navigate around the app and watch entries populate.
          The cache auto-refreshes every second. Entries show their age and freshness status.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Cache keys list */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{
            padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>
              Cache Keys
              <span style={{
                marginLeft: '0.5rem', background: 'var(--surface2)',
                borderRadius: 99, fontSize: '0.7rem', fontFamily: 'var(--mono)',
                padding: '0.1rem 0.5rem', color: 'var(--accent2)',
              }}>{keys.length}</span>
            </span>
            <button
              onClick={() => { clearCache(); setSelected(null); refresh(); }}
              style={{
                background: 'rgba(248,113,113,0.1)', color: 'var(--red)',
                border: '1px solid rgba(248,113,113,0.25)', borderRadius: 6,
                padding: '0.25rem 0.65rem', cursor: 'pointer',
                fontSize: '0.75rem', fontFamily: 'inherit',
              }}
            >Clear All</button>
          </div>

          {keys.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text3)', fontSize: '0.875rem' }}>
              Cache is empty. Navigate to Users, Posts, or Todos to populate it.
            </div>
          ) : (
            <div style={{ maxHeight: 420, overflowY: 'auto' }}>
              {keys.map(key => {
                const entry = getCache(key);
                const entryAge = entry ? Math.round((Date.now() - entry.timestamp) / 1000) : 0;
                const fresh = entry ? Date.now() - entry.timestamp < entry.staleTime : false;
                return (
                  <div
                    key={key}
                    onClick={() => setSelected(key === selected ? null : key)}
                    style={{
                      padding: '0.75rem 1.25rem', cursor: 'pointer',
                      borderBottom: '1px solid var(--border)',
                      background: selected === key ? 'var(--surface2)' : 'transparent',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem',
                      transition: 'background 0.12s ease',
                    }}
                  >
                    <span style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--cyan)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {key}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                      <span style={{ fontFamily: 'var(--mono)', fontSize: '0.65rem', color: 'var(--text3)' }}>{entryAge}s</span>
                      <span style={{
                        width: 7, height: 7, borderRadius: '50%', flexShrink: 0,
                        background: fresh ? 'var(--green)' : 'var(--yellow)',
                      }} title={fresh ? 'fresh' : 'stale'} />
                      <button
                        onClick={e => { e.stopPropagation(); invalidateCache(key); refresh(); }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)', fontSize: '0.75rem', padding: '0 2px' }}
                        title="Invalidate"
                      >✕</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Entry detail */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Entry Detail</span>
          </div>
          {!selected ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text3)', fontSize: '0.875rem' }}>
              Click a cache key to inspect its contents.
            </div>
          ) : (
            <div style={{ padding: '1.25rem', overflow: 'auto', maxHeight: 420 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
                {[
                  ['Key', selected],
                  ['Age', `${age}s`],
                  ['Stale time', `${selectedEntry?.staleTime ? selectedEntry.staleTime / 1000 : 0}s`],
                  ['Status', isEntryFresh ? '🟢 fresh' : '🟡 stale'],
                  ['Type', Array.isArray(selectedEntry?.data) ? `Array (${(selectedEntry?.data as unknown[]).length} items)` : typeof selectedEntry?.data],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <span style={{ fontFamily: 'var(--mono)', fontSize: '0.72rem', color: 'var(--text3)', width: 70, flexShrink: 0 }}>{label}</span>
                    <span style={{ fontFamily: 'var(--mono)', fontSize: '0.72rem', color: 'var(--text2)', wordBreak: 'break-all' }}>{String(value)}</span>
                  </div>
                ))}
              </div>
              <pre style={{
                background: 'var(--bg2)', borderRadius: 8, padding: '0.85rem',
                fontSize: '0.65rem', color: 'var(--text2)', overflow: 'auto',
                maxHeight: 250, fontFamily: 'var(--mono)', lineHeight: 1.6,
                border: '1px solid var(--border)',
              }}>
                {JSON.stringify(
                  Array.isArray(selectedEntry?.data)
                    ? (selectedEntry!.data as unknown[]).slice(0, 3)
                    : selectedEntry?.data,
                  null, 2,
                )}
                {Array.isArray(selectedEntry?.data) && (selectedEntry!.data as unknown[]).length > 3 && (
                  `\n… and ${(selectedEntry!.data as unknown[]).length - 3} more items`
                )}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
        {[
          { color: 'var(--green)', label: 'Fresh — within stale time, no network call needed' },
          { color: 'var(--yellow)', label: 'Stale — shown immediately, revalidating in background' },
        ].map(item => (
          <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: 'var(--text2)' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
};
