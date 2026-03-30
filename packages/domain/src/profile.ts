import * as Schema from "effect/Schema"
import * as Option from "effect/Option"

/**
 * Profile shape owned by the app.
 *
 * Note: right now we only mirror the identity fields we get from Better Auth (`SessionUser`).
 * This gives us a stable contract so the API/frontend can evolve without duplicating types.
 */
export class Profile extends Schema.Class<Profile>("Profile")({
  id: Schema.String,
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
 * GET `/api/profile` response.
 */
export class ProfileResponse extends Schema.Class<ProfileResponse>("ProfileResponse")({
  profile: Profile,
}) {}

/**
 * PATCH `/api/profile` body — update profile fields.
 * (DB-backed implementation can come later; this is the shared wire contract.)
 */
export class UpdateProfileBody extends Schema.Class<UpdateProfileBody>("UpdateProfileBody")({
  /**
   * PATCH semantics:
   * - missing => no change
   * - Some(value) => set value
   * - None => clear value (omitted on encode)
   *
   * Decoding accepts legacy null/undefined too.
   */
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

export type UpdateProfile = Schema.Schema.Type<typeof UpdateProfileBody>

