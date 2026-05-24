# React Data Fetching & Caching

A React + TypeScript application demonstrating production-grade data fetching patterns — SWR-style caching, optimistic updates, pagination, infinite scroll, error boundaries, and persisted state — all built from scratch without any external data fetching libraries.

---

## How to Run

```bash
# Install dependencies
npm install

# Start development server at http://localhost:3000
npm run dev

# TypeScript type check
npm run typecheck

# Build for production
npm run build
```

---

## What to Look For in the App

**Users page** — click a user to select them. Then navigate to Posts or Todos. The selected user persists across routes via React Context and localStorage. Come back after a browser refresh — the selection is still there.

**Posts page** — page through 100 posts. Navigate to page 3, then click Back to page 1. The first page loads instantly from cache with no network request. Each page is cached under its own key.

**Todos page** — click any todo item. It checks/unchecks *immediately* before the network request completes. That's an optimistic update. The state also persists when you navigate away and come back.

**Photos page** — scroll to the bottom. New photos load automatically via IntersectionObserver watching an invisible sentinel div at the bottom of the list.

**Cache Inspector** — navigate here after visiting other pages. You can see every key in the cache, inspect the data it holds, check whether it's fresh or stale, invalidate individual entries, or clear the whole cache.

---

## Project Structure

```
src/
│
├── types/
│   └── index.ts              ← All shared TypeScript types (User, Post, Todo, etc.)
│
├── utils/
│   ├── cache.ts              ← In-memory cache: get, set, invalidate, subscribe
│   └── api.ts                ← Central fetch wrapper with error handling
│
├── hooks/
│   ├── useFetch.ts           ← Core SWR-style hook: cache → stale → fresh
│   ├── usePaginatedFetch.ts  ← Page-based pagination, each page cached separately
│   ├── useInfiniteScroll.ts  ← Infinite scroll with IntersectionObserver
│   └── useMutation.ts        ← Optimistic updates with automatic rollback
│
├── context/
│   └── AppContext.tsx         ← Persisted state: selected user, favourites, todos
│
├── components/
│   └── ui/
│       ├── Layout.tsx         ← Navbar + page shell
│       ├── Skeleton.tsx       ← Loading skeleton components
│       ├── ErrorBoundary.tsx  ← React class ErrorBoundary + InlineError
│       ├── Pagination.tsx     ← Page number buttons with ellipsis
│       └── StaleIndicator.tsx ← Fresh / revalidating / fetching badge
│
├── pages/
│   ├── Home.tsx              ← Feature overview
│   ├── Users.tsx             ← useFetch + user selection
│   ├── Posts.tsx             ← usePaginatedFetch + favourites
│   ├── Todos.tsx             ← useMutation + optimistic updates
│   ├── Photos.tsx            ← useInfiniteScroll
│   └── CacheInspector.tsx    ← Live cache viewer
│
├── App.tsx                   ← Router + AppProvider + ErrorBoundary
├── main.tsx                  ← ReactDOM.createRoot entry point
└── index.css                 ← Global styles + CSS variables
```

---

## How the Cache Works

The cache (`src/utils/cache.ts`) is a module-level `Map<string, CacheEntry>`. Because JavaScript modules are singletons, every hook that imports from `cache.ts` shares the same Map instance — no prop drilling or context needed for the cache itself.

Each entry stores:
- The data
- The timestamp it was fetched
- The stale time (how long until it should be refetched)

The `subscribe` function lets hooks register a callback for a specific key. When any hook writes to that key via `setCache`, all subscribers are notified and re-render with the new data. This means two components using the same cache key stay in sync automatically.

---

## The SWR Pattern Explained

SWR stands for **Stale-While-Revalidate**. The `useFetch` hook follows this flow:

```
Request comes in for key "/users"
│
├─ Cache EMPTY?     → show loading spinner, fetch, store, show data
│
├─ Cache FRESH?     → return cached data immediately, no network call
│  (within staleTime)
│
└─ Cache STALE?     → return stale data immediately (no spinner!)
   (past staleTime)    fetch fresh data in background
                       when done, silently update the UI
```

The result: the UI never shows a loading spinner for data the user has already seen. It shows the old data right away, then updates it quietly.

---

## Optimistic Updates Explained

The `useMutation` hook (`src/hooks/useMutation.ts`) applies changes to the UI before the server responds:

1. User clicks a todo checkbox
2. We save the current cache state as `previous`
3. We immediately update the cache with the toggled state
4. All subscribed components re-render with the optimistic data
5a. Server responds OK → optimistic state is confirmed, stays as-is
5b. Server responds with error → we restore `previous`, UI rolls back

This makes interactions feel instant. The 200–500ms server round-trip becomes invisible to the user.

---

## Persisted State

The `AppContext` stores three things that need to survive route changes:

- `selectedUserId` — which user card is highlighted
- `favouritePostIds` — starred posts
- `localCompletedTodos` / `localUncompletedTodos` — optimistic todo toggles

The first two are also saved to `localStorage` so they survive page refreshes. The todo toggles are memory-only since they'd conflict with server state on refresh.

---

## Requirements Coverage

| Requirement | How it's implemented |
|---|---|
| Reusable fetch hooks with caching | `useFetch`, `usePaginatedFetch`, `useInfiniteScroll` in `src/hooks/` |
| Loading skeletons and error boundaries | `Skeleton.tsx`, `ErrorBoundary.tsx` — used on every page |
| Pagination and infinite scroll | `usePaginatedFetch` on Posts, `useInfiniteScroll` on Photos |
| Optimistic updates for mutations | `useMutation` on Todos — instant UI, auto-rollback on failure |
| Persist selected state across routes | `AppContext` with `localStorage` for user selection and favourites |

---

## Technologies

- React 18
- TypeScript 5
- React Router v6
- Vite 5
- No external data-fetching libraries (no SWR, no React Query, no Axios)
