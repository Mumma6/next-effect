import * as FetchHttpClient from "@effect/platform/FetchHttpClient"
import type * as HttpClient from "@effect/platform/HttpClient"
import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"

/**
 * Shared browser runtime: `fetch` as Effect `HttpClient` (`@effect/platform`).
 * `credentials: "include"` sends session cookies to `/api/*` (Better Auth).
 */
export const BrowserHttpLive = Layer.mergeAll(
  FetchHttpClient.layer,
  Layer.succeed(FetchHttpClient.RequestInit, { credentials: "include" }),
)

/** Run programs that only require `HttpClient` (API calls from the client). */
export function runBrowserHttp<A, E>(
  program: Effect.Effect<A, E, HttpClient.HttpClient>,
): Promise<A> {
  return Effect.runPromise(program.pipe(Effect.provide(BrowserHttpLive)))
}
