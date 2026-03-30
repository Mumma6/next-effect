import * as Schema from "effect/Schema"

const Theme = Schema.Union(
  Schema.Literal("system"),
  Schema.Literal("light"),
  Schema.Literal("dark"),
)

export type Theme = Schema.Schema.Type<typeof Theme>

/**
 * App-specific user settings (wire contract).
 *
 * We keep it intentionally small so it matches the current boilerplate stage.
 */
export class AppSettings extends Schema.Class<AppSettings>("AppSettings")({
  theme: Theme,
  notificationsEnabled: Schema.Boolean,
}) {}

/**
 * GET `/api/settings` response.
 */
export class SettingsResponse extends Schema.Class<SettingsResponse>("SettingsResponse")({
  settings: AppSettings,
}) {}

/**
 * PATCH `/api/settings` body.
 */
export class UpdateSettingsBody extends Schema.Class<UpdateSettingsBody>(
  "UpdateSettingsBody",
)({
  /**
   * PATCH semantics: omitted fields remain unchanged.
   * (So: no defaults here.)
   */
  theme: Schema.optional(Theme),
  notificationsEnabled: Schema.optional(Schema.Boolean),
}) {}

export type UpdateSettings = Schema.Schema.Type<typeof UpdateSettingsBody>

