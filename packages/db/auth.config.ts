/**
 * Optional Better Auth CLI config (schema helpers). **Not imported by the running app.**
 *
 * Runtime auth: `apps/web/src/lib/auth.ts` + `authDb` from `@repo/db/auth-db`.
 * If you use the upstream CLI, pass this file path explicitly (no root `pnpm` script is wired for it).
 */
import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { drizzle } from "drizzle-orm/node-postgres"
import * as Option from "effect/Option"
import { Pool } from "pg"

const pool = new Pool({
  connectionString: Option.getOrElse(Option.fromNullable(process.env.DATABASE_URL), () =>
    "postgres://localhost:5432/placeholder",
  ),
})
const db = drizzle(pool)

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
  emailAndPassword: { enabled: true },
  trustedOrigins: ["http://localhost:3000"],
})
