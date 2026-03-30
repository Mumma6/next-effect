import { HttpServerResponse } from "@effect/platform"
import { Effect } from "effect"

import { AppLive } from "@repo/db"
import { MeResponse, SessionUser } from "@repo/domain"

import { CurrentUser } from "../auth/current-user"

const meGetApp = Effect.gen(function* () {
  const currentUser = yield* CurrentUser
  return yield* HttpServerResponse.json(
    new MeResponse({
      user: new SessionUser(currentUser.user),
    }),
  )
}).pipe(Effect.provide(AppLive))

export { meGetApp }

