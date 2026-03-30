import * as HttpClientError from "@effect/platform/HttpClientError"
import * as ParseResult from "effect/ParseResult"

import type { ApiClientError } from "@repo/domain"
import {
  ApiErrorClientError,
  TransportError,
  WireDecodeError,
} from "@repo/domain"

/**
 * Map platform/codec errors to the shared domain error union (`ApiClientError`).
 *
 * Keep this in `apps/web` because it depends on `@effect/platform` types.
 */
export function mapApiClientError(
  error:
    | HttpClientError.HttpClientError
    | ParseResult.ParseError
    | ApiErrorClientError,
): ApiClientError {
  if (error._tag === "ApiErrorClientError") {
    return error
  }
  if (ParseResult.isParseError(error)) {
    return new WireDecodeError({ message: error.message })
  }
  if (HttpClientError.isHttpClientError(error)) {
    return new TransportError({ message: error.message })
  }

  return new TransportError({ message: "Unexpected error" })
}

