import type { QueryClient } from "@tanstack/react-query"
import type { Project } from "@repo/domain"

import { runBrowserHttp } from "@/lib/effect/browser-http"

import { listProjects } from "./client/programs"

/** TanStack Query (keys, prefetch) — runs Effect programs from `./client`. */
export const projectKeys = {
  all: ["projects"] as const,
  lists: () => [...projectKeys.all, "list"] as const,
}

export const PROJECTS_LIST_STALE_MS = 60_000

export function fetchProjectsList(): Promise<ReadonlyArray<Project>> {
  return runBrowserHttp(listProjects)
}

export function prefetchProjectsList(queryClient: QueryClient): Promise<void> {
  return queryClient.prefetchQuery({
    queryKey: projectKeys.lists(),
    queryFn: fetchProjectsList,
    staleTime: PROJECTS_LIST_STALE_MS,
  })
}

