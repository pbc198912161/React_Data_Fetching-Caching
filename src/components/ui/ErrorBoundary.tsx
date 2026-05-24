// src/components/ui/ErrorBoundary.tsx
// ============================================================
//  ERROR BOUNDARY
//  React class component that catches JavaScript errors
//  anywhere in its child component tree and displays a
//  fallback UI instead of crashing the whole page.
//
//  WHY A CLASS COMPONENT?
//  Error boundaries MUST be class components — there's no
//  hook equivalent. This is one of the few remaining reasons
//  to use class components in modern React.
// ============================================================

import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Custom fallback — receives the error and a reset function */
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  // Runs when a descendant throws — updates state to trigger fallback
  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  // Good place to log errors to an error reporting service
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  reset = () => this.setState({ hasError: false, error: null });

  render() {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.reset);
      }

      return (
        <div style={{
          background: 'rgba(248,113,113,0.07)',
          border: '1px solid rgba(248,113,113,0.3)',
          borderRadius: 12,
          padding: '2rem',
          textAlign: 'center',
          margin: '2rem 0',
        }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>💥</div>
          <h3 style={{ color: '#f87171', marginBottom: '0.5rem' }}>
            Something went wrong
          </h3>
          <p style={{ color: 'var(--text2)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
            {this.state.error.message}
          </p>
          <button
            onClick={this.reset}
            style={{
              background: 'var(--accent)',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              padding: '0.55rem 1.25rem',
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontWeight: 600,
              fontSize: '0.875rem',
            }}
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// ---- Inline error display (for hook-level errors, not thrown errors) ----
interface InlineErrorProps {
  message: string;
  onRetry?: () => void;
}

export const InlineError: React.FC<InlineErrorProps> = ({ message, onRetry }) => (
  <div style={{
    background: 'rgba(248,113,113,0.07)',
    border: '1px solid rgba(248,113,113,0.25)',
    borderRadius: 10,
    padding: '1.25rem 1.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '1rem',
    flexWrap: 'wrap',
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <span style={{ fontSize: '1.1rem' }}>⚠️</span>
      <span style={{ color: '#f87171', fontSize: '0.875rem' }}>{message}</span>
    </div>
    {onRetry && (
      <button
        onClick={onRetry}
        style={{
          background: 'rgba(248,113,113,0.15)',
          color: '#f87171',
          border: '1px solid rgba(248,113,113,0.3)',
          borderRadius: 6,
          padding: '0.35rem 0.85rem',
          cursor: 'pointer',
          fontFamily: 'inherit',
          fontSize: '0.8rem',
          fontWeight: 600,
        }}
      >
        Retry
      </button>
    )}
  </div>
);
