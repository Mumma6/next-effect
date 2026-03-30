import * as Data from "effect/Data"
import * as Schema from "effect/Schema"

/**
 * Standard error payload for all JSON APIs.
 *
 * Contract lives in `@repo/domain` so server + frontend decode/serialize identically.
 */
export const ApiErrorCode = Schema.Union(
  Schema.Literal("UNAUTHORIZED"),
  Schema.Literal("FORBIDDEN"),
  Schema.Literal("NOT_FOUND"),
  Schema.Literal("BAD_REQUEST"),
  Schema.Literal("CONFLICT"),
  Schema.Literal("INTERNAL"),
)

export type ApiErrorCode = Schema.Schema.Type<typeof ApiErrorCode>

export class ApiError extends Schema.Class<ApiError>("ApiError")({
  code: ApiErrorCode,
  message: Schema.String,
}) {}

export class ApiErrorResponse extends Schema.Class<ApiErrorResponse>("ApiErrorResponse")({
  error: ApiError,
}) {}

/**
 * Runtime error wrapper for client code.
 * We keep it in `@repo/domain` because the shape is owned by the API contract,
 * and all clients should interpret `code/message` consistently.
 */
export class ApiErrorClientError extends Data.TaggedError("ApiErrorClientError")<{
  readonly code: ApiErrorCode
  readonly message: string
}> {}

