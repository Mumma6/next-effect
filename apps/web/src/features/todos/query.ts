import type { QueryClient } from "@tanstack/react-query"

import type { Todo } from "@repo/domain"

import { runBrowserHttp } from "@/lib/effect/browser-http"

import { listTodos } from "./client/programs"

/** TanStack Query (keys, prefetch) — runs Effect programs from `./client`. */
export const todoKeys = {
  all: ["todos"] as const,
  lists: () => [...todoKeys.all, "list"] as const,
}

export const TODOS_LIST_STALE_MS = 60_000

export function fetchTodosList(): Promise<ReadonlyArray<Todo>> {
  return runBrowserHttp(listTodos)
}

export function prefetchTodosList(queryClient: QueryClient): Promise<void> {
  return queryClient.prefetchQuery({
    queryKey: todoKeys.lists(),
    queryFn: fetchTodosList,
    staleTime: TODOS_LIST_STALE_MS,
  })
}
