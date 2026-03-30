import type { NextRequest } from "next/server"

import { withAuthenticatedHttpApp } from "@/lib/with-authenticated"

import { meGetApp } from "@repo/api"

export function GET(request: NextRequest) {
  return withAuthenticatedHttpApp(request, meGetApp)
}

