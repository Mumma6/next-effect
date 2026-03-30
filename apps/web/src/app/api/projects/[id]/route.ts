import type { NextRequest } from "next/server"

import { withAuthenticatedHttpApp } from "@/lib/with-authenticated"

import { projectsDeleteApp, projectsPatchApp } from "@repo/api"

export function PATCH(request: NextRequest) {
  return withAuthenticatedHttpApp(request, projectsPatchApp)
}

export function DELETE(request: NextRequest) {
  return withAuthenticatedHttpApp(request, projectsDeleteApp)
}

