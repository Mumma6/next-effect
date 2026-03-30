import { boolean, pgTable, text, timestamp } from "drizzle-orm/pg-core"

import { user } from "./auth-schema"

/**
 * Canonical table definition — per-user settings.
 */
export const userSettings = pgTable("user_settings", {
  userId: text("user_id")
    .primaryKey()
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  theme: text("theme").notNull().default("system"),
  notificationsEnabled: boolean("notifications_enabled")
    .notNull()
    .default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
    .notNull()
    .defaultNow(),
})

