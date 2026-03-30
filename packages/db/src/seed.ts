/**
 * Dev/demo seed: applies migrations, then ensures a demo user (Better Auth–compatible password hash)
 * and sample todos / projects / settings. Idempotent — safe to run twice.
 *
 * Run from repo root with `DATABASE_URL` set:
 *   pnpm db:migrate && pnpm db:seed
 *
 * Sign in at `/login` with `SEED_USER_EMAIL` / `SEED_USER_PASSWORD` (see `.env.example`).
 */
import { hashPassword } from "better-auth/crypto"
import { count, eq } from "drizzle-orm"
import { drizzle } from "drizzle-orm/node-postgres"
import { migrate } from "drizzle-orm/node-postgres/migrator"
import * as Path from "node:path"
import { fileURLToPath } from "node:url"
import pg from "pg"

import { account, user } from "./drizzle/auth-schema"
import { projects } from "./drizzle/projects-schema"
import { todos } from "./drizzle/todos-schema"
import { userSettings } from "./drizzle/user-settings-schema"
import { loadRootEnv, requireDatabaseUrl } from "./env"

loadRootEnv()

const packageRoot = Path.join(Path.dirname(fileURLToPath(import.meta.url)), "..")

const seedUserId = process.env.SEED_USER_ID ?? "demo_user_next_effect"
const seedEmail = (process.env.SEED_USER_EMAIL ?? "demo@next-effect.local").toLowerCase()
const seedPassword = process.env.SEED_USER_PASSWORD ?? "demo-password-change-me!"
const seedName = process.env.SEED_USER_NAME ?? "Demo user"

if (seedPassword.length < 8) {
  throw new Error("SEED_USER_PASSWORD must be at least 8 characters (Better Auth default).")
}

const pool = new pg.Pool({ connectionString: requireDatabaseUrl() })
const db = drizzle(pool)

await migrate(db, { migrationsFolder: Path.join(packageRoot, "drizzle/migrations") })

const passwordHash = await hashPassword(seedPassword)
const now = new Date()

const existingUser = await db.select({ id: user.id }).from(user).where(eq(user.email, seedEmail)).limit(1)

let userId: string
if (existingUser.length === 0) {
  await db.insert(user).values({
    id: seedUserId,
    name: seedName,
    email: seedEmail,
    emailVerified: true,
    image: null,
    createdAt: now,
    updatedAt: now,
  })
  await db.insert(account).values({
    id: `${seedUserId}_credential`,
    accountId: seedUserId,
    providerId: "credential",
    userId: seedUserId,
    password: passwordHash,
    createdAt: now,
    updatedAt: now,
  })
  userId = seedUserId
  console.log(`Seed: created demo user ${seedEmail} (id: ${userId}).`)
} else {
  userId = existingUser[0].id
  console.log(`Seed: demo user already exists (${seedEmail}, id: ${userId}). Skipping user/account insert.`)
}

const [todoRow] = await db.select({ count: count() }).from(todos).where(eq(todos.userId, userId))
const todoCount = Number(todoRow?.count ?? 0)
if (todoCount === 0) {
  await db.insert(todos).values([
    {
      title: "Try the next-effect dashboard",
      completed: false,
      userId,
    },
    {
      title: "Read README and AGENTS.md",
      completed: true,
      userId,
    },
  ])
  console.log("Seed: inserted sample todos.")
} else {
  console.log("Seed: todos already present; skipping todo insert.")
}

const [projectRow] = await db.select({ count: count() }).from(projects).where(eq(projects.userId, userId))
const projectCount = Number(projectRow?.count ?? 0)
if (projectCount === 0) {
  await db.insert(projects).values([
    {
      name: "Sample project",
      description: "Created by pnpm db:seed — replace with your own data.",
      userId,
    },
  ])
  console.log("Seed: inserted sample project.")
} else {
  console.log("Seed: projects already present; skipping project insert.")
}

const existingSettings = await db
  .select({ userId: userSettings.userId })
  .from(userSettings)
  .where(eq(userSettings.userId, userId))
  .limit(1)

if (existingSettings.length === 0) {
  await db.insert(userSettings).values({
    userId,
    theme: "system",
    notificationsEnabled: true,
  })
  console.log("Seed: inserted default user_settings.")
} else {
  console.log("Seed: user_settings already present; skipping.")
}

console.log(`Seed: done. Sign in with email ${seedEmail} and your SEED_USER_PASSWORD.`)

await pool.end()
