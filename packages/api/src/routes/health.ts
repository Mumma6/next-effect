import { HttpApp } from "@effect/platform"
import { HttpServerResponse } from "@effect/platform"
import { Effect } from "effect"

import { HealthResponse } from "@repo/domain"

const healthApp = Effect.gen(function* () {
  return yield* HttpServerResponse.json(
    new HealthResponse({
      status: "ok",
      runtime: "effect",
    }),
  )
})

/** Web `Request` → `Response` for Next.js Route Handlers */
export const healthWebHandler = HttpApp.toWebHandler(healthApp)
