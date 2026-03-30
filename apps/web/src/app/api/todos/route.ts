import type { NextRequest } from "next/server"

import { withAuthenticatedHttpApp } from "@/lib/with-authenticated"

import { todosGetApp, todosPostApp } from "@repo/api"

export function GET(request: NextRequest) {
  return withAuthenticatedHttpApp(request, todosGetApp)
}

export function POST(request: NextRequest) {
  return withAuthenticatedHttpApp(request, todosPostApp)
}
