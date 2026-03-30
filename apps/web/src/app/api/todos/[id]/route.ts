import type { NextRequest } from "next/server"

import { withAuthenticatedHttpApp } from "@/lib/with-authenticated"

import { todosDeleteApp, todosPatchApp } from "@repo/api"

export function PATCH(request: NextRequest) {
  return withAuthenticatedHttpApp(request, todosPatchApp)
}

export function DELETE(request: NextRequest) {
  return withAuthenticatedHttpApp(request, todosDeleteApp)
}

