import { PgDrizzle } from "@effect/sql-drizzle/Pg"
import { and, asc, eq } from "drizzle-orm"
import * as Schema from "effect/Schema"
import * as Effect from "effect/Effect"
import * as Option from "effect/Option"

import { projects } from "../drizzle/schema"
import { DatabaseLive } from "../database-layers"
import { decodeOptionalRow, decodeRequiredRow } from "./row-decode"
import {
  CreateProjectBody,
  Project as ProjectSchema,
  type UpdateProject,
  UpdateProjectBody,
} from "@repo/domain"

export class ProjectRepository extends Effect.Service<ProjectRepository>()(
  "ProjectRepository",
  {
    effect: Effect.gen(function* () {
      const emptyUpdate: UpdateProject = {}
      const db = yield* PgDrizzle

      const list = (userId: string) =>
        Effect.gen(function* () {
          const rows = yield* db
            .select()
            .from(projects)
            .where(eq(projects.userId, userId))
            .orderBy(asc(projects.id))

          return yield* Schema.decodeUnknown(Schema.Array(ProjectSchema))(rows)
        })

      const create = (input: unknown, userId: string) =>
        Effect.gen(function* () {
          const parsed = yield* Schema.decodeUnknown(CreateProjectBody)(input)

          const inserted = yield* db
            .insert(projects)
            .values({
              name: parsed.name,
              description: parsed.description,
              userId,
            })
            .returning()

          const row = Option.fromNullable(inserted[0])
          return yield* decodeRequiredRow(
            row,
            (rowValue) => Schema.decodeUnknown(ProjectSchema)(rowValue),
            "Insert returned no row",
          )
        })

      const update = (projectId: number, input: unknown, userId: string) =>
        Effect.gen(function* () {
          const parsed = yield* Schema.decodeUnknown(UpdateProjectBody)(input)

          const namePatch = Option.fromNullable(parsed.name).pipe(
            Option.map((nameValue) => ({ name: nameValue })),
            Option.getOrElse(() => emptyUpdate),
          )
          const descriptionPatch = Option.fromNullable(parsed.description).pipe(
            Option.map((descriptionValue) => ({ description: descriptionValue })),
            Option.getOrElse(() => emptyUpdate),
          )
          const set: UpdateProject = {
            ...namePatch,
            ...descriptionPatch,
          }

          const updated = yield* db
            .update(projects)
            .set(set)
            .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
            .returning()

          const row = Option.fromNullable(updated[0])
          return yield* decodeOptionalRow(row, (rowValue) =>
            Schema.decodeUnknown(ProjectSchema)(rowValue),
          )
        })

      const remove = (projectId: number, userId: string) =>
        Effect.gen(function* () {
          const deleted = yield* db
            .delete(projects)
            .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
            .returning()

          const row = Option.fromNullable(deleted[0])
          return yield* decodeOptionalRow(row, (rowValue) =>
            Schema.decodeUnknown(ProjectSchema)(rowValue),
          )
        })

      return { list, create, update, remove } as const
    }),
    dependencies: [DatabaseLive],
  },
) {}

