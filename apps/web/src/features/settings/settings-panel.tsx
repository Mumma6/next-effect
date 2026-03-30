"use client"

import type { Theme } from "@repo/domain"
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Label,
  toast,
} from "@repo/ui"
import Link from "next/link"
import { type FormEvent } from "react"

import { useSettingsQuery, useUpdateSettingsMutation } from "./use-settings"

export function SettingsPanel() {
  const settingsQuery = useSettingsQuery()
  const update = useUpdateSettingsMutation()

  function onSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault()
    const form = new FormData(formEvent.currentTarget)
    const theme = String(form.get("theme") ?? "system") as Theme
    const notificationsEnabled = form.get("notificationsEnabled") === "on"

    update.mutate(
      { theme, notificationsEnabled },
      {
        onSuccess: () => toast.success("Settings saved"),
        onError: (error) => toast.error("Could not save settings", { description: error.message }),
      },
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {settingsQuery.isPending ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : settingsQuery.isError ? (
          settingsQuery.error._tag === "ApiErrorClientError" &&
          settingsQuery.error.code === "UNAUTHORIZED" ? (
            <p className="text-sm text-muted-foreground">
              {settingsQuery.error.message ?? "Sign in to load your settings."}{" "}
              <Link href="/login" className="text-foreground underline underline-offset-4">
                Sign in
              </Link>
            </p>
          ) : (
            <p className="text-sm text-destructive" role="alert">
              {settingsQuery.error.message}
            </p>
          )
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="theme" className="text-xs text-muted-foreground">
                Theme
              </Label>
              <select
                id="theme"
                name="theme"
                defaultValue={settingsQuery.data.theme}
                className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                disabled={update.isPending}
              >
                <option value="system">System</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="notifications" className="text-xs text-muted-foreground">
                Notifications
              </Label>
              <input
                id="notifications"
                name="notificationsEnabled"
                type="checkbox"
                defaultChecked={settingsQuery.data.notificationsEnabled}
                disabled={update.isPending}
                className="h-4 w-4"
              />
            </div>

            <Button type="submit" disabled={update.isPending}>
              {update.isPending ? "Saving…" : "Save"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  )
}

