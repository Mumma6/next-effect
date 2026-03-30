import type { NextRequest } from "next/server"

import { withAuthenticatedHttpApp } from "@/lib/with-authenticated"

import { projectsGetApp, projectsPostApp } from "@repo/api"

export function GET(request: NextRequest) {
  return withAuthenticatedHttpApp(request, projectsGetApp)
}

export function POST(request: NextRequest) {
  return withAuthenticatedHttpApp(request, projectsPostApp)
}

