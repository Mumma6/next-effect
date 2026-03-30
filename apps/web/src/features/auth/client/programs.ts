import * as HttpClient from "@effect/platform/HttpClient"
import * as HttpClientResponse from "@effect/platform/HttpClientResponse"
import type { SessionUser, ApiClientError } from "@repo/domain"
import { ApiErrorResponse, ApiErrorClientError, MeResponse } from "@repo/domain"
import * as Effect from "effect/Effect"
import * as Schema from "effect/Schema"

import { mapApiClientError } from "@/lib/map-api-client-error"

export const getMe: Effect.Effect<
  SessionUser,
  ApiClientError,
  HttpClient.HttpClient
> = Effect.gen(function* () {
  const response = yield* HttpClient.get("/api/me")

  if (response.status === 401 || response.status === 404) {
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
  const decoded = yield* Schema.decodeUnknown(MeResponse)(body)
  return decoded.user
}).pipe(Effect.mapError(mapApiClientError))

