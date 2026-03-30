import { boolean, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core"

import { user } from "./auth-schema"

/**
 * Canonical table definition — todos.
 */
export const todos = pgTable("todos", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  completed: boolean("completed").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .notNull()
    .defaultNow(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
})

