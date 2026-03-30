import { healthWebHandler } from "@repo/api"
import type { NextRequest } from "next/server"

export function GET(request: NextRequest) {
  return healthWebHandler(request)
}
