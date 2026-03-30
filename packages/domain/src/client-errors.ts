import * as Data from "effect/Data"

import type { ApiErrorCode } from "./http-errors"
import { ApiErrorClientError } from "./http-errors"

/** Transport error while calling an HTTP API from the client. */
export class TransportError extends Data.TaggedError("TransportError")<{
  readonly message: string
}> {}

/** Response body didn't match expected schemas (wire contract drift). */
export class WireDecodeError extends Data.TaggedError("WireDecodeError")<{
  readonly message: string
}> {}

/**
 * Union of all client-facing API errors.
 *
 * This is intentionally domain-owned so every frontend feature can handle
 * errors consistently without feature-specific error classes.
 */
export type ApiClientError =
  | ApiErrorClientError
  | TransportError
  | WireDecodeError

export { ApiErrorClientError }
export type { ApiErrorCode }

