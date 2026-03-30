import type { NextRequest } from "next/server"

import { withAuthenticatedHttpApp } from "@/lib/with-authenticated"

import { settingsGetApp, settingsPatchApp } from "@repo/api"

export function GET(request: NextRequest) {
  return withAuthenticatedHttpApp(request, settingsGetApp)
}

export function PATCH(request: NextRequest) {
  return withAuthenticatedHttpApp(request, settingsPatchApp)
}

