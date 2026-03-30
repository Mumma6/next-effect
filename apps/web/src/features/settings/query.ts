import type { QueryClient } from "@tanstack/react-query"
import type { AppSettings } from "@repo/domain"

import { runBrowserHttp } from "@/lib/effect/browser-http"

import { getSettings } from "./client/programs"

export const settingsKeys = {
  all: ["settings"] as const,
  lists: () => [...settingsKeys.all, "me"] as const,
}

export const SETTINGS_LIST_STALE_MS = 60_000

export function fetchSettings(): Promise<AppSettings> {
  return runBrowserHttp(getSettings)
}

export function prefetchSettings(queryClient: QueryClient): Promise<void> {
  return queryClient.prefetchQuery({
    queryKey: settingsKeys.lists(),
    queryFn: fetchSettings,
    staleTime: SETTINGS_LIST_STALE_MS,
  })
}

