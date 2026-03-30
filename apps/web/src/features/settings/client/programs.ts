import * as HttpClient from "@effect/platform/HttpClient"
import * as HttpClientResponse from "@effect/platform/HttpClientResponse"
import * as ClientRequest from "@effect/platform/HttpClientRequest"
import type { AppSettings, UpdateSettings } from "@repo/domain"
import { ApiErrorResponse, SettingsResponse } from "@repo/domain"
import type { ApiClientError } from "@repo/domain"
import { ApiErrorClientError } from "@repo/domain"
import * as Effect from "effect/Effect"
import * as Schema from "effect/Schema"

import { mapApiClientError } from "@/lib/map-api-client-error"

export const getSettings: Effect.Effect<
  AppSettings,
  ApiClientError,
  HttpClient.HttpClient
> = Effect.gen(function* () {
  const response = yield* HttpClient.get("/api/settings")

  if (response.status === 401 || response.status === 404 || response.status === 400) {
    const json = yield* response.json
    const decoded = yield* Schema.decodeUnknown(ApiErrorResponse)(json)
    return yield* Effect.fail(
      new ApiErrorClientError({
        code: decoded.error.code,
        message: decoded.error.message,
      }),
    )
  }

  const okResponse = yield* HttpClientResponse.filterStatusOk(response)
  const body = yield* okResponse.json
  const decoded = yield* Schema.decodeUnknown(SettingsResponse)(body)
  return decoded.settings
}).pipe(Effect.mapError(mapApiClientError))

export const updateSettings = (
  input: UpdateSettings,
): Effect.Effect<AppSettings, ApiClientError, HttpClient.HttpClient> =>
  Effect.gen(function* () {
    const payload: UpdateSettings = {
      ...(input.theme === undefined ? {} : { theme: input.theme }),
      ...(input.notificationsEnabled === undefined
        ? {}
        : { notificationsEnabled: input.notificationsEnabled }),
    }

    const response = yield* HttpClient.execute(
      ClientRequest.bodyUnsafeJson(payload)(ClientRequest.patch("/api/settings")),
    )

    if (response.status === 401 || response.status === 404 || response.status === 400) {
      const json = yield* response.json
      const decoded = yield* Schema.decodeUnknown(ApiErrorResponse)(json)
      return yield* Effect.fail(
        new ApiErrorClientError({
          code: decoded.error.code,
          message: decoded.error.message,
        }),
      )
    }

    const okResponse = yield* HttpClientResponse.filterStatusOk(response)
    const body = yield* okResponse.json
    const decoded = yield* Schema.decodeUnknown(SettingsResponse)(body)
    return decoded.settings
  }).pipe(Effect.mapError(mapApiClientError))

