import { PgDrizzle } from "@effect/sql-drizzle/Pg"
import { eq } from "drizzle-orm"
import * as Schema from "effect/Schema"
import * as Effect from "effect/Effect"
import * as Option from "effect/Option"

import { AppSettings, type UpdateSettings, UpdateSettingsBody } from "@repo/domain"

import { userSettings } from "../drizzle/schema"
import { DatabaseLive } from "../database-layers"
import { decodeRequiredRow } from "./row-decode"

export class SettingsRepository extends Effect.Service<SettingsRepository>()(
  "SettingsRepository",
  {
    effect: Effect.gen(function* () {
      const emptyUpdate: UpdateSettings = {}
      const db = yield* PgDrizzle

      const get = (userId: string) =>
        Effect.gen(function* () {
          const rows = yield* db
            .select()
            .from(userSettings)
            .where(eq(userSettings.userId, userId))

          const existing = Option.fromNullable(rows[0])

          return yield* Option.match(existing, {
            onSome: (row) => Schema.decodeUnknown(AppSettings)(row),
            onNone: () =>
              Effect.gen(function* () {
                const inserted = yield* db
                  .insert(userSettings)
                  .values({
                    userId,
                    theme: "system",
                    notificationsEnabled: true,
                  })
                  .returning()

                const row = Option.fromNullable(inserted[0])
                return yield* decodeRequiredRow(
                  row,
                  (rowValue) => Schema.decodeUnknown(AppSettings)(rowValue),
                  "Insert returned no row",
                )
              }),
          })

        })

      const update = (userId: string, input: unknown) =>
        Effect.gen(function* () {
          const parsed = yield* Schema.decodeUnknown(UpdateSettingsBody)(input)

          const rows = yield* db
            .select()
            .from(userSettings)
            .where(eq(userSettings.userId, userId))

          const existing = Option.fromNullable(rows[0])

          return yield* Option.match(existing, {
            onSome: () =>
              Effect.gen(function* () {
                const themePatch = Option.fromNullable(parsed.theme).pipe(
                  Option.map((themeValue) => ({ theme: themeValue })),
                  Option.getOrElse(() => emptyUpdate),
                )
                const notificationsPatch = Option.fromNullable(parsed.notificationsEnabled).pipe(
                  Option.map((notificationsEnabledValue) => ({
                    notificationsEnabled: notificationsEnabledValue,
                  })),
                  Option.getOrElse(() => emptyUpdate),
                )
                const set: UpdateSettings = {
                  ...themePatch,
                  ...notificationsPatch,
                }

                const updated = yield* db
                  .update(userSettings)
                  .set(set)
                  .where(eq(userSettings.userId, userId))
                  .returning()

                const row = Option.fromNullable(updated[0])
                return yield* decodeRequiredRow(
                  row,
                  (rowValue) => Schema.decodeUnknown(AppSettings)(rowValue),
                  "Update returned no row",
                )
              }),
            onNone: () =>
              Effect.gen(function* () {
                const inserted = yield* db
                  .insert(userSettings)
                  .values({
                    userId,
                    theme: Option.getOrElse(Option.fromNullable(parsed.theme), () => "system"),
                    notificationsEnabled: Option.getOrElse(
                      Option.fromNullable(parsed.notificationsEnabled),
                      () => true,
                    ),
                  })
                  .returning()

                const row = Option.fromNullable(inserted[0])
                return yield* decodeRequiredRow(
                  row,
                  (rowValue) => Schema.decodeUnknown(AppSettings)(rowValue),
                  "Insert returned no row",
                )
              }),
          })
        })

      return { get, update } as const
    }),
    dependencies: [DatabaseLive],
  },
) {}

