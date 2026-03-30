"use client"

import type { AppSettings, UpdateSettings } from "@repo/domain"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { runBrowserHttp } from "@/lib/effect/browser-http"

import {
  getSettings,
  updateSettings,
  type SettingsClientError,
} from "./client"
import { fetchSettings, SETTINGS_LIST_STALE_MS, settingsKeys } from "./query"

export function useSettingsQuery() {
  return useQuery<AppSettings, SettingsClientError>({
    queryKey: settingsKeys.lists(),
    queryFn: fetchSettings,
    staleTime: SETTINGS_LIST_STALE_MS,
  })
}

export type UpdateSettingsInput = UpdateSettings

export function useUpdateSettingsMutation() {
  const queryClient = useQueryClient()

  return useMutation<AppSettings, SettingsClientError, UpdateSettingsInput>({
    mutationKey: [...settingsKeys.all, "update"],
    mutationFn: (input) => runBrowserHttp(updateSettings(input)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: settingsKeys.all })
    },
  })
}

