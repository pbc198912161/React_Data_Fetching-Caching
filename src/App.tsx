// src/App.tsx
// ============================================================
//  ROOT APP COMPONENT
//  - Wraps everything in AppProvider (persisted state)
//  - Wraps everything in ErrorBoundary (crash protection)
//  - Defines all routes
// ============================================================

import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { Layout } from './components/ui/Layout';
import { HomePage } from './pages/Home';
import { UsersPage } from './pages/Users';
import { PostsPage } from './pages/Posts';
import { TodosPage } from './pages/Todos';
import { PhotosPage } from './pages/Photos';
import { CacheInspectorPage } from './pages/CacheInspector';

const NotFound: React.FC = () => (
  <div style={{ textAlign: 'center', padding: '5rem 1rem' }}>
    <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>404</div>
    <h2 style={{ fontFamily: 'var(--serif)', fontWeight: 400, marginBottom: '0.5rem' }}>
      Page not found
    </h2>
    <p style={{ color: 'var(--text2)', fontSize: '0.875rem' }}>
      No route matched <code>{window.location.pathname}</code>
    </p>
  </div>
);

export default function App() {
  return (
    // AppProvider gives all pages access to persisted state
    <AppProvider>
      {/* ErrorBoundary at the root catches any uncaught render errors */}
      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index        element={<HomePage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="posts" element={<PostsPage />} />
            <Route path="todos" element={<TodosPage />} />
            <Route path="photos" element={<PhotosPage />} />
            <Route path="cache" element={<CacheInspectorPage />} />
            <Route path="*"    element={<NotFound />} />
          </Route>
        </Routes>
      </ErrorBoundary>
    </AppProvider>
  );
}
