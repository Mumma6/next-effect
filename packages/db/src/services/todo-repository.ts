import { PgDrizzle } from "@effect/sql-drizzle/Pg"
import { and, asc, eq } from "drizzle-orm"
import * as DateTime from "effect/DateTime"
import * as Effect from "effect/Effect"
import * as Option from "effect/Option"
import * as Schema from "effect/Schema"

import { NewTodo, Todo } from "@repo/domain"

import { todos } from "../drizzle/schema"
import { DatabaseLive } from "../database-layers"
import { decodeOptionalRow, decodeRequiredRow } from "./row-decode"

export class TodoRepository extends Effect.Service<TodoRepository>()("TodoRepository", {
  effect: Effect.gen(function* () {
    const db = yield* PgDrizzle

    const list = (userId: string) =>
      Effect.gen(function* () {
        const rows = yield* db
          .select()
          .from(todos)
          .where(eq(todos.userId, userId))
          .orderBy(asc(todos.id))
        return yield* Schema.decodeUnknown(Schema.Array(Todo))(rows)
      })

    const create = (input: unknown, userId: string) =>
      Effect.gen(function* () {
        const parsed = yield* Schema.decodeUnknown(NewTodo)(input)
        const createdAt = DateTime.formatIso(DateTime.unsafeFromDate(parsed.createdAt))
        const inserted = yield* db
          .insert(todos)
          .values({
            title: parsed.title,
            completed: parsed.completed,
            createdAt,
            userId,
          })
          .returning()
        const row = Option.fromNullable(inserted[0])
        return yield* decodeRequiredRow(
          row,
          (rowValue) => Schema.decodeUnknown(Todo)(rowValue),
          "Insert returned no row",
        )
      })

    const updateCompleted = (todoId: number, completed: boolean, userId: string) =>
      Effect.gen(function* () {
        const updated = yield* db
          .update(todos)
          .set({ completed })
          .where(and(eq(todos.id, todoId), eq(todos.userId, userId)))
          .returning()

        const row = Option.fromNullable(updated[0])
        return yield* decodeOptionalRow(row, (rowValue) => Schema.decodeUnknown(Todo)(rowValue))
      })

    const remove = (todoId: number, userId: string) =>
      Effect.gen(function* () {
        const deleted = yield* db
          .delete(todos)
          .where(and(eq(todos.id, todoId), eq(todos.userId, userId)))
          .returning()

        const row = Option.fromNullable(deleted[0])
        return yield* decodeOptionalRow(row, (rowValue) => Schema.decodeUnknown(Todo)(rowValue))
      })

    return { list, create, updateCompleted, remove } as const
  }),
  dependencies: [DatabaseLive],
}) {}
