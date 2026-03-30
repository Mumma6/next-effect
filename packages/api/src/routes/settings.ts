import { AppLive, SettingsRepository } from "@repo/db"
import { AppSettings, SettingsResponse, UpdateSettingsBody } from "@repo/domain"
import { HttpServerResponse } from "@effect/platform"
import * as HttpServerRequest from "@effect/platform/HttpServerRequest"
import { Effect } from "effect"
import * as Option from "effect/Option"

import { CurrentUser } from "../auth/current-user"

export const settingsGetApp = Effect.gen(function* () {
  const currentUser = yield* CurrentUser
  const repo = yield* SettingsRepository

  const settings = yield* repo.get(currentUser.user.id)
  return yield* HttpServerResponse.json(
    new SettingsResponse({
      settings: new AppSettings(settings),
    }),
  )
}).pipe(Effect.provide(AppLive))

export const settingsPatchApp = Effect.scoped(
  Effect.gen(function* () {
    const currentUser = yield* CurrentUser
    const body = yield* HttpServerRequest.schemaBodyJson(UpdateSettingsBody)
    const repo = yield* SettingsRepository

    const theme = Option.fromNullable(body.theme)
    const notificationsEnabled = Option.fromNullable(body.notificationsEnabled)
    const isEmptyUpdate = Option.firstSomeOf([theme, notificationsEnabled]).pipe(Option.isNone)

    if (isEmptyUpdate) {
      return yield* HttpServerResponse.json(
        { error: { code: "BAD_REQUEST", message: "Empty settings update" } },
        { status: 400 },
      )
    }

    const updated = yield* repo.update(currentUser.user.id, body)
    return yield* HttpServerResponse.json(
      new SettingsResponse({
        settings: new AppSettings(updated),
      }),
    )
  }).pipe(Effect.provide(AppLive)),
)

