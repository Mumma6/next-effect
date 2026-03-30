import * as PgDrizzle from "@effect/sql-drizzle/Pg"
import * as Layer from "effect/Layer"

import { schema } from "./drizzle/schema"
import { PgClientLive } from "./pg-layer"

/** `@effect/sql-pg` + Drizzle (`pg-proxy` — queries are `Effect`s with `SqlError`). */
export const DrizzleLive = PgDrizzle.layerWithConfig({
  schema,
  // `layerWithConfig` is typed for an empty schema; runtime accepts our tables.
} as never).pipe(Layer.provide(PgClientLive))

/** Same idea as `Layer.mergeAll(SqlLive, DrizzleLive)` in your Sqlite repo. */
export const DatabaseLive = Layer.mergeAll(PgClientLive, DrizzleLive)
