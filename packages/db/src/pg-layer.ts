import { layer as pgClientLayer } from "@effect/sql-pg/PgClient"
import * as Redacted from "effect/Redacted"
import { types } from "pg"

import { loadRootEnv, requireDatabaseUrl } from "./env"

loadRootEnv()

/** Effect SQL: `pg` client layer (`DATABASE_URL`). Separate pool from `auth-node-db.ts` (Better Auth). */
export const PgClientLive = pgClientLayer({
  url: Redacted.make(requireDatabaseUrl()),
  types: {
    getTypeParser: (typeId, format) => {
      if ([1184, 1114, 1082, 1186, 1231, 1115, 1185, 1187, 1182].includes(typeId)) {
        return (value: unknown) => value
      }
      return types.getTypeParser(typeId, format)
    },
  },
})
