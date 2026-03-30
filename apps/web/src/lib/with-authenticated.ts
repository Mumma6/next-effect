import { CurrentUser } from "@repo/api"
import { HttpApp } from "@effect/platform"
import { HttpServerResponse } from "@effect/platform"
import { Effect } from "effect"
import type { HttpServerResponse as HttpServerResponseType } from "@effect/platform/HttpServerResponse"
import type { HttpApp as HttpAppType } from "@effect/platform/HttpApp"
import type { NextRequest } from "next/server"
import type { SessionUser } from "@repo/domain"

import { ApiError, ApiErrorResponse } from "@repo/domain"
import * as Cause from "effect/Cause"
import * as Option from "effect/Option"
import * as ParseResult from "effect/ParseResult"

import { auth } from "./auth"

type SqlErrorShape = {
  readonly _tag: "SqlError"
  readonly message?: unknown
}

function isSqlError(error: unknown): error is SqlErrorShape {
  if (typeof error !== "object" || error === null) {
    return false
  }
  const errorTag = Reflect.get(error, "_tag")
  return errorTag === "SqlError"
}

/**
 * Wrap an `@repo/api` HttpApp with a Better Auth session lookup.
 *
 * - If the request has no valid session user, returns `401`.
 * - Otherwise injects `CurrentUser` into Effect's Context.
 *
 * Keep this at the Next edge so `@repo/api` remains framework-agnostic.
 */
export async function withAuthenticatedHttpApp(
  request: NextRequest,
  httpApplication: HttpAppType<HttpServerResponseType, unknown, unknown>,
): Promise<Response> {
  const session = await auth.api.getSession({ headers: request.headers })

  const sessionUser = Option.fromNullable(session?.user)

  return Option.match(sessionUser, {
    onNone: () =>
      Response.json(
        {
          error: {
            code: "UNAUTHORIZED",
            message: "Sign in required",
          },
        },
        { status: 401 },
      ),
    onSome: async (sessionUserValue) => {
      // `HttpApp.toWebHandler` is strict around requirements (`Scope.Scope`).
      // Inject a request-scoped service and let the runtime handle scopes.
      const domainUser = {
        id: String(sessionUserValue.id),
        email: Option.fromNullable(sessionUserValue.email),
        name: Option.fromNullable(sessionUserValue.name),
        image: Option.fromNullable(sessionUserValue.image),
      } satisfies SessionUser

      const authenticatedApplication = httpApplication.pipe(
        Effect.provideService(CurrentUser, { user: domainUser }),
      ) as unknown as Parameters<typeof HttpApp.toWebHandler>[0]
      const method = request.method
      const path = request.nextUrl.pathname
      const startedAt = Date.now()

      const handledApp = Effect.zipRight(
        Effect.logInfo(`[api] -> ${method} ${path} user=${domainUser.id}`),
        authenticatedApplication,
      ).pipe(
        Effect.catchAllCause((cause) => {
          const elapsedMs = Date.now() - startedAt
          const failureOption = Cause.failureOption(cause)

          return Option.match(failureOption, {
            onNone: () =>
              Effect.zipRight(
                Effect.logError(
                  `[api] !! ${method} ${path} user=${domainUser.id} internal ms=${elapsedMs}`,
                ),
                HttpServerResponse.json(
                  new ApiErrorResponse({
                    error: new ApiError({
                      code: "INTERNAL",
                      message: "Unexpected error",
                    }),
                  }),
                  { status: 500 },
                ),
              ),
            onSome: (error) => {
              if (ParseResult.isParseError(error)) {
                return Effect.zipRight(
                  Effect.logWarning(
                    `[api] !! ${method} ${path} user=${domainUser.id} bad_request ms=${elapsedMs}`,
                  ),
                  HttpServerResponse.json(
                    new ApiErrorResponse({
                      error: new ApiError({ code: "BAD_REQUEST", message: error.message }),
                    }),
                    { status: 400 },
                  ),
                )
              }

              if (isSqlError(error)) {
                const maybeMessage = error.message
                const message =
                  typeof maybeMessage === "string" ? maybeMessage : "Database error"
                return Effect.zipRight(
                  Effect.logError(
                    `[api] !! ${method} ${path} user=${domainUser.id} sql_error ms=${elapsedMs}: ${message}`,
                  ),
                  HttpServerResponse.json(
                    new ApiErrorResponse({
                      error: new ApiError({ code: "INTERNAL", message }),
                    }),
                    { status: 500 },
                  ),
                )
              }

              return Effect.zipRight(
                Effect.logError(
                  `[api] !! ${method} ${path} user=${domainUser.id} unexpected_error ms=${elapsedMs}`,
                ),
                HttpServerResponse.json(
                  new ApiErrorResponse({
                    error: new ApiError({ code: "INTERNAL", message: "Unexpected error" }),
                  }),
                  { status: 500 },
                ),
              )
            },
          })
        }),
        Effect.tap((response) =>
          Effect.logInfo(
            `[api] <- ${method} ${path} user=${domainUser.id} status=${response.status} ms=${Date.now() - startedAt}`,
          ),
        ),
      )

      return HttpApp.toWebHandler(handledApp)(request)
    },
  })
}

