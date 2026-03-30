# next-effect (Next.js + Effect boilerplate)

**Canonical human docs:** [`README.md`](./README.md) — what the repo is, requirements, quick start, why it exists, scripts, and architecture overview.

This file + `CLAUDE.md` stay aligned with the README: **Effect** patterns, env, Drizzle, and monorepo layout for assistants.

---

## What you are working in (short)

- **pnpm** monorepo: `apps/*`, `packages/*`.
- **Next.js App Router** in `apps/web`; API routes import handlers from **`@repo/api`** (Effect `HttpApp`s).
- **Contracts** live in **`@repo/domain`** (Effect `Schema.Class` / DTOs). **`@repo/db`** implements persistence; **`@repo/api`** is framework-agnostic HTTP; **`@repo/ui`** is shared UI.

---

## Packages (roles)

| Package           | Role                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------ |
| `packages/domain` | Wire + domain schemas shared by API, DB decoding, and clients.                       |
| `packages/db`     | Drizzle schema (`src/drizzle/`), migrations, Effect repositories, `AppLive`.         |
| `packages/api`    | HttpApps: `HttpServerRequest` / `HttpServerResponse`, `CurrentUser`, route handlers. |
| `packages/ui`     | shadcn-style components and blocks; consumed by `apps/web`.                          |
| `apps/web`        | Next routes, `features/*`, Better Auth wiring.                                       |

---

## Database stack (accurate)

- **Drizzle ORM** + **Postgres** via **`@effect/sql-pg`** / `pg` and **`DATABASE_URL`** (Neon or any Postgres).
- Drizzle schema entry: `packages/db/src/drizzle/schema.ts` (split by feature where applicable).
- Domain types (`Todo`, `NewTodo`, projects, settings, …) are defined in **`@repo/domain`**; repositories decode rows with those schemas.

---

## Environment

- **One** `DATABASE_URL` at **repo root** (`.env` or `.env.local`; see `.env.example`). `apps/web` and `packages/db` both load it — **no** separate DB env under `apps/web/` for the connection string.
- **Better Auth:** `BETTER_AUTH_SECRET`; public `baseURL` from `NEXT_PUBLIC_APP_URL` (see README). `BETTER_AUTH_URL` is not used as `baseURL` in our `auth.ts`.

---

## Layers

- **`AppLive`** = `DatabaseLive` + `TodoRepository.Default` + `ProjectRepository.Default` + `SettingsRepository.Default` (`packages/db/src/layers.ts`).
- **`DatabaseLive`** = `PgClientLive` + `DrizzleLive` (`packages/db/src/database-layers.ts`).
- On first DB use, **`migrate()`** runs SQL under `packages/db/drizzle/migrations` (see Drizzle docs for driver-specific migrate constraints).

---

## Root scripts (Drizzle / DB)

| Script             | Purpose                                   |
| ------------------ | ----------------------------------------- |
| `pnpm db:generate` | `drizzle-kit generate` after schema edits |
| `pnpm db:migrate`  | `drizzle-kit migrate`                     |
| `pnpm db:push`     | `drizzle-kit push` (dev shortcut)         |
| `pnpm db:studio`   | Drizzle Studio                            |
| `pnpm db:seed`     | Migrations + idempotent demo user / sample data (`packages/db/src/seed.ts`) |

Set `DATABASE_URL` before `db:migrate`, `db:seed`, or running the app. **Two DB pools at runtime** (Better Auth `auth-db` vs Effect `PgClientLive`) — see README.

Other root scripts: `pnpm dev`, `pnpm build`, `pnpm start`, `pnpm typecheck` — see README.

---

## Adding a feature (reminder)

1. Schemas in `packages/domain`.
2. Tables + repositories (+ migrations) in `packages/db`.
3. Handlers in `packages/api`.
4. Next routes + UI under `apps/web`; conventions: `apps/web/src/features/README.md`.

<!-- effect-solutions:start -->

## Effect Best Practices

**IMPORTANT:** Always consult effect-solutions before writing Effect code.

1. Run `effect-solutions list` to see available guides
2. Run `effect-solutions show <topic>...` for relevant patterns (supports multiple topics)
3. Search `~/.local/share/effect-solutions/effect` for real implementations

Topics: quick-start, project-setup, tsconfig, basics, services-and-layers, data-modeling, error-handling, config, testing, cli.

Never guess at Effect patterns - check the guide first.

<!-- effect-solutions:end -->

## Local Effect Source

The Effect v4 repository is cloned to `~/.local/share/effect-solutions/effect` for reference.
Use this to explore APIs, find usage examples, and understand implementation
details when the documentation isn't enough.
