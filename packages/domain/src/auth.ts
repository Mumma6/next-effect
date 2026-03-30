import * as Schema from "effect/Schema"
import * as Option from "effect/Option"

/**
 * User identity shape used across the app.
 *
 * This lives in `@repo/domain` so both API + frontend share the exact same contract
 * (wire response shapes and validated runtime types).
 */
export class SessionUser extends Schema.Class<SessionUser>("SessionUser")({
  id: Schema.String,
  /**
   * Option-first contract.
   *
   * - Decoding accepts: missing / `null` / `undefined` (legacy)
   * - Encoding emits: omitted key when None (no `null`/`undefined` in wire format)
   */
  email: Schema.optionalWith(Schema.String, {
    as: "Option",
    nullable: true,
    onNoneEncoding: () => Option.some(undefined),
  }),
  name: Schema.optionalWith(Schema.String, {
    as: "Option",
    nullable: true,
    onNoneEncoding: () => Option.some(undefined),
  }),
  image: Schema.optionalWith(Schema.String, {
    as: "Option",
    nullable: true,
    onNoneEncoding: () => Option.some(undefined),
  }),
}) {}

/**
 * GET `/api/me` response.
 */
export class MeResponse extends Schema.Class<MeResponse>("MeResponse")({
  user: SessionUser,
}) {}

