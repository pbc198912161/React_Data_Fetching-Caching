// src/utils/api.ts
// ============================================================
//  API LAYER
//  All network requests go through here. Never call fetch()
//  directly in components or hooks — always use these helpers.
//
//  WHY?
//  - Single place to set base URL, headers, auth tokens
//  - Consistent error handling across the whole app
//  - Easy to swap out (e.g. replace JSONPlaceholder with
//    a real backend) by changing one file
// ============================================================

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const DEFAULT_TIMEOUT = 10_000; // 10 seconds

// ---- Custom Error Class ----
// Extends Error so we can attach HTTP status codes and still
// use instanceof checks throughout the app.

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly statusText: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ---- Core Request Function ----

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT);

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      signal: controller.signal,
      ...options,
    });

    if (!response.ok) {
      throw new ApiError(
        response.status,
        response.statusText,
        `Request failed: ${response.status} ${response.statusText}`,
      );
    }

    // JSONPlaceholder returns JSON for everything
    return (await response.json()) as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if ((err as Error).name === 'AbortError') {
      throw new Error(`Request timed out after ${DEFAULT_TIMEOUT}ms`);
    }
    throw new Error(`Network error: ${(err as Error).message}`);
  } finally {
    clearTimeout(timeoutId);
  }
}

// ---- Public API Methods ----

export const api = {
  get: <T>(endpoint: string) => request<T>(endpoint),

  post: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, { method: 'POST', body: JSON.stringify(body) }),

  put: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, { method: 'PUT', body: JSON.stringify(body) }),

  patch: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, { method: 'PATCH', body: JSON.stringify(body) }),

  delete: <T>(endpoint: string) =>
    request<T>(endpoint, { method: 'DELETE' }),
};

// ---- Endpoint Builders ----
// Typed helpers so we never mistype a URL string

export const endpoints = {
  users:      ()          => '/users',
  user:       (id: number) => `/users/${id}`,
  userPosts:  (id: number) => `/users/${id}/posts`,
  userTodos:  (id: number) => `/users/${id}/todos`,
  posts:      ()          => '/posts',
  post:       (id: number) => `/posts/${id}`,
  postComments: (id: number) => `/posts/${id}/comments`,
  todos:      ()          => '/todos',
  photos:     (albumId?: number) =>
    albumId ? `/photos?albumId=${albumId}` : '/photos',
};
