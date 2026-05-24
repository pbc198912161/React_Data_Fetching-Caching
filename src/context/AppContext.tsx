// src/context/AppContext.tsx
// ============================================================
//  APP CONTEXT — PERSISTED STATE ACROSS ROUTES
//
//  This context stores state that should survive when the user
//  navigates between pages:
//  - selectedUserId  (which user is "active")
//  - favouritePosts  (bookmarked post IDs)
//  - completedTodos  (locally toggled todos — optimistic)
//
//  WHY CONTEXT INSTEAD OF LOCAL STATE?
//  If we stored selectedUserId in the Users page component,
//  it would reset every time the user navigated away and back.
//  Context lives at the app level so it persists across routes.
//
//  WHY LOCALSTORAGE?
//  Context alone resets on full page refresh. localStorage
//  keeps state between sessions too.
// ============================================================

import {
  createContext, useContext, useState,
  useCallback, useEffect, type ReactNode,
} from 'react';

// ---- State Shape ----
interface AppState {
  selectedUserId: number | null;
  favouritePostIds: Set<number>;
  localCompletedTodos: Set<number>;   // optimistically toggled
  localUncompletedTodos: Set<number>; // optimistically un-toggled
}

// ---- Actions Shape ----
interface AppActions {
  selectUser:          (id: number | null) => void;
  toggleFavouritePost: (id: number) => void;
  toggleTodo:          (id: number, currentCompleted: boolean) => void;
  isFavourite:         (id: number) => boolean;
  isTodoCompleted:     (id: number, serverCompleted: boolean) => boolean;
}

const AppContext = createContext<(AppState & AppActions) | null>(null);

// ---- Persistence Helpers ----
function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch { /* ignore storage errors */ }
}

// ---- Provider ----
export function AppProvider({ children }: { children: ReactNode }) {
  const [selectedUserId, setSelectedUserId] = useState<number | null>(
    () => loadFromStorage<number | null>('rdf:selectedUser', null),
  );

  const [favouritePostIds, setFavouritePostIds] = useState<Set<number>>(
    () => new Set(loadFromStorage<number[]>('rdf:favourites', [])),
  );

  // Optimistic todo toggles — stored in memory only (resets on refresh)
  // In a real app you'd persist these after server confirmation
  const [localCompletedTodos,   setLocalCompleted]   = useState(new Set<number>());
  const [localUncompletedTodos, setLocalUncompleted] = useState(new Set<number>());

  // Persist selectedUser and favourites to localStorage
  useEffect(() => {
    saveToStorage('rdf:selectedUser', selectedUserId);
  }, [selectedUserId]);

  useEffect(() => {
    saveToStorage('rdf:favourites', Array.from(favouritePostIds));
  }, [favouritePostIds]);

  const selectUser = useCallback((id: number | null) => {
    setSelectedUserId(id);
  }, []);

  const toggleFavouritePost = useCallback((id: number) => {
    setFavouritePostIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const toggleTodo = useCallback((id: number, currentCompleted: boolean) => {
    if (currentCompleted) {
      // Server says completed → user is un-completing it optimistically
      setLocalUncompleted(prev => new Set(prev).add(id));
      setLocalCompleted(prev => { const s = new Set(prev); s.delete(id); return s; });
    } else {
      // Server says not completed → user is completing it optimistically
      setLocalCompleted(prev => new Set(prev).add(id));
      setLocalUncompleted(prev => { const s = new Set(prev); s.delete(id); return s; });
    }
  }, []);

  const isFavourite = useCallback(
    (id: number) => favouritePostIds.has(id),
    [favouritePostIds],
  );

  /**
   * Compute the effective completed state for a todo.
   * Local optimistic state overrides the server state.
   */
  const isTodoCompleted = useCallback(
    (id: number, serverCompleted: boolean) => {
      if (localCompletedTodos.has(id))   return true;
      if (localUncompletedTodos.has(id)) return false;
      return serverCompleted;
    },
    [localCompletedTodos, localUncompletedTodos],
  );

  return (
    <AppContext.Provider value={{
      selectedUserId, favouritePostIds,
      localCompletedTodos, localUncompletedTodos,
      selectUser, toggleFavouritePost, toggleTodo,
      isFavourite, isTodoCompleted,
    }}>
      {children}
    </AppContext.Provider>
  );
}

// ---- Hook ----
export function useAppContext(): AppState & AppActions {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside <AppProvider>');
  return ctx;
}
