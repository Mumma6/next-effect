"use client"

import type { SessionUser } from "@repo/domain"
import { useQuery } from "@tanstack/react-query"

import { runBrowserHttp } from "@/lib/effect/browser-http"

import { getMe } from "./client"
import type { ApiClientError } from "@repo/domain"

export const meKeys = {
  me: () => ["me"] as const,
}

export function useMeQuery() {
  return useQuery<SessionUser, ApiClientError>({
    queryKey: meKeys.me(),
    queryFn: () => runBrowserHttp(getMe),
    retry: false,
  })
}

