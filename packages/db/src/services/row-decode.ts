import { SqlError } from "@effect/sql/SqlError"
import * as Effect from "effect/Effect"
import * as Option from "effect/Option"

export const decodeRequiredRow = <Row, Decoded, DecodeError>(
  rowOption: Option.Option<Row>,
  decodeRow: (row: Row) => Effect.Effect<Decoded, DecodeError>,
  errorMessage: string,
): Effect.Effect<Decoded, DecodeError | SqlError> =>
  Option.match(rowOption, {
    onNone: () => Effect.fail(new SqlError({ message: errorMessage })),
    onSome: (row) => decodeRow(row),
  })

export const decodeOptionalRow = <Row, Decoded, DecodeError>(
  rowOption: Option.Option<Row>,
  decodeRow: (row: Row) => Effect.Effect<Decoded, DecodeError>,
): Effect.Effect<Option.Option<Decoded>, DecodeError> =>
  Option.match(rowOption, {
    onNone: () => Effect.succeed(Option.none()),
    onSome: (row) => Effect.map(decodeRow(row), (decoded) => Option.some(decoded)),
  })
