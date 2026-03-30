import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"

import { schema } from "./drizzle/schema"
import { loadRootEnv, requireDatabaseUrl } from "./env"

/**
 * Node `pg` + Drizzle for **Better Auth** (`drizzleAdapter` in `apps/web/src/lib/auth.ts`).
 *
 * The rest of the app uses **Effect** + `@effect/sql-pg` (`pg-layer.ts` → `DatabaseLive`).
 * Same `DATABASE_URL`, two connection pools — intentional (adapter API vs Effect repositories).
 */
loadRootEnv()

const pool = new Pool({
  connectionString: requireDatabaseUrl(),
  max: 10,
})

export const authDb = drizzle(pool, { schema })
