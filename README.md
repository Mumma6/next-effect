# next-effect

**next-effect** is a production-oriented monorepo starter: **Next.js (App Router)** on the outside, **Effect** on the inside, with **Better Auth**, **Drizzle ORM**, and **Neon Postgres**. It is meant to be copied or forked as the base for real apps.

---

## What this repository is

- A **pnpm workspace** with clear package boundaries: domain types, database, HTTP handlers, UI kit, and the web app.
- **One source of truth** for API contracts: Effect `Schema` classes in `@repo/domain`, shared by server handlers and typed clients.
- **Effect** for composable services, explicit errors, logging, and testable pipelines—without giving up Next.js routing and SSR.
- **Better Auth** wired for email/password and session handling, with Drizzle as the adapter store.
- **Drizzle + Neon** for migrations, repositories, and a single `DATABASE_URL` at the repo root.

If you want “Next.js that scales like a product” instead of “a tutorial glued together,” this is the shape.

---

## Why this is a good idea

| Benefit                              | What you get                                                                                                                                                                  |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Typed boundaries**                 | Request bodies, responses, and domain models are validated and encoded with the same schemas end to end. Refactors surface as type errors, not silent drift.                  |
| **Effect at the edges**              | Handlers and repositories are `Effect` programs: dependencies via layers, failures as data, logging in one place. Complexity grows as composition, not as nested `try/catch`. |
| **Monorepo that matches the domain** | `domain` → `db` → `api` → `web` mirrors how features are added in production teams without copying DTOs by hand.                                                              |
| **Auth and DB included**             | You are not bolting auth and migrations onto a greenfield every time; the wiring is boring on purpose so you focus on product code.                                           |
| **Deployable defaults**              | Neon-friendly connection string, env layout documented once, scripts for migrate, seed, and studio.                                                                           |

---

## Requirements

| Requirement    | Notes                                                                       |
| -------------- | --------------------------------------------------------------------------- |
| **Node.js**    | `>= 20` (see root `package.json` `engines`).                                |
| **pnpm**       | Package manager for the workspace (`pnpm install` at repo root).            |
| **PostgreSQL** | Hosted Postgres; **Neon** is the default story (serverless-friendly URL).   |
| **Accounts**   | Neon project (for `DATABASE_URL`), nothing else is mandatory for local dev. |

Optional but recommended:

- **OpenSSL** (or similar) to generate `BETTER_AUTH_SECRET` (`openssl rand -base64 32`).

---

## Quick start

### 1. Install dependencies

```bash
pnpm install
```

### 2. Environment

Copy the example file and fill in real values:

```bash
cp .env.example .env.local
```

Minimum variables:

| Variable              | Purpose                                                                                                                      |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`        | Neon (or any Postgres) connection string. **Single file at repo root**—`.env` or `.env.local`.                               |
| `BETTER_AUTH_SECRET`  | At least 32 characters; used to sign cookies.                                                                                |
| `NEXT_PUBLIC_APP_URL` | **Public origin** for the app and Better Auth `baseURL` (server + client). Falls back to `http://localhost:3000` when unset. |
| `BETTER_AUTH_URL`     | Optional; some hosts / docs use this name—**not** read as `baseURL` in our `auth.ts` (use `NEXT_PUBLIC_APP_URL` for that).   |

`apps/web` and `packages/db` both load that root env—you do **not** need a separate database env under `apps/web/`.

### 3. Database

Apply migrations, then optionally load **demo data** (a sign-in user + sample todos/projects/settings — see `packages/db/src/seed.ts`):

```bash
pnpm db:migrate
pnpm db:seed
```

`pnpm db:seed` is **idempotent**: it reapplies migrations, then creates the demo user only if missing, and only inserts sample rows when tables are empty for that user. Sign in at `/login` using `SEED_USER_EMAIL` / `SEED_USER_PASSWORD` from `.env.example` (defaults shown there).

Inspect with Drizzle Studio (optional):

```bash
pnpm db:studio
```

### 4. Run the app

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Verify types

```bash
pnpm typecheck
```

### 6. Production build (optional)

```bash
pnpm build
pnpm start
```

Set the same env vars in your host environment; run migrations before or as part of deploy.

---

## Neon and `DATABASE_URL`

- **next-effect** uses **Drizzle** in `packages/db` with a standard Postgres URL.
- Put your Neon **pooled** or **direct** connection string in `DATABASE_URL`.
- If SSL tooling warns you, prefer Neon’s recommended query params. Common choices:
  - **`sslmode=require`** — practical for many dev setups.
  - **`sslmode=verify-full`** — stricter when your environment validates certificates correctly.

### Database runtime (why two connection pools?)

- **Better Auth** uses a classic **Drizzle + `pg` pool** (`packages/db` → `auth-node-db.ts`, imported as `@repo/db/auth-db`) because the adapter expects that API.
- **Repositories** use **Effect** + `@effect/sql-pg` (`pg-layer.ts` → `DatabaseLive` / `AppLive`).

Both read the same **`DATABASE_URL`**. Two pools are normal when mixing a third-party adapter with the Effect SQL stack.

---

## Scripts (root)

| Script             | What it does                                                         |
| ------------------ | -------------------------------------------------------------------- |
| `pnpm dev`         | Next.js dev server (`apps/web`).                                     |
| `pnpm build`       | Production build.                                                    |
| `pnpm start`       | Start production server (after `build`).                             |
| `pnpm typecheck`   | Typecheck all workspace packages.                                    |
| `pnpm db:generate` | Generate SQL migrations after schema edits (`drizzle-kit generate`). |
| `pnpm db:migrate`  | Apply migrations (`drizzle-kit migrate`).                            |
| `pnpm db:push`     | Push schema (dev shortcut; not a substitute for migrations in prod). |
| `pnpm db:studio`   | Drizzle Studio.                                                      |
| `pnpm db:seed`     | Apply migrations + idempotent demo user and sample rows (`packages/db/src/seed.ts`). |

---

## Effect tooling

This repo is built around **Effect** day to day. Two things make that pleasant in the editor and when learning patterns:

### Language service (`@effect/language-service`)

- The root [`tsconfig.json`](./tsconfig.json) registers the **`@effect/language-service`** TypeScript plugin (see `$schema` + `compilerOptions.plugins` there). It improves navigation, hints, and refactor support for Effect-heavy code.
- On **`pnpm install`**, the root **`prepare`** script runs `effect-language-service patch` so your editor integration stays aligned with the toolchain (see root `package.json`).

Use a TypeScript-aware editor (VS Code, Cursor, etc.) so the plugin actually loads.

### effect-solutions (guides + local Effect source)

**effect-solutions** is a small CLI that ships **topic guides** for Effect (services, layers, error handling, testing, and more). Prefer it over guessing APIs:

```bash
effect-solutions list
effect-solutions show basics services-and-layers error-handling
```

If `effect-solutions` is not on your `PATH`, install the CLI globally (see [Effect Solutions quick start](https://www.effect.solutions/quick-start)), for example:

```bash
pnpm add -g effect-solutions@latest
```

A checkout of the **Effect** source tree is also kept at `~/.local/share/effect-solutions/effect` for reading real implementations when docs are not enough.

> **Contributors / agents:** follow the same workflow documented in [`CLAUDE.md`](./CLAUDE.md) — consult effect-solutions before writing new Effect code.

---

## How it works (architecture)

### Packages

| Package / app         | Role                                                                                                                                     |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **`packages/domain`** | Effect `Schema` classes: DTOs, settings, auth-facing types, shared between API and clients.                                              |
| **`packages/db`**     | Drizzle schema, migrations, Neon connection, **Effect** repositories and layers (`AppLive`, etc.).                                       |
| **`packages/api`**    | Framework-agnostic **HttpApps**: `HttpServerRequest` + `HttpServerResponse`, `CurrentUser`, handlers for todos, projects, settings, etc. |
| **`packages/ui`**     | Shared UI (shadcn-style components, theme, blocks) consumed by the web app.                                                              |
| **`apps/web`**        | Next.js App Router: route handlers that delegate to `@repo/api`, `features/*` for client logic and UI, Better Auth integration.          |

### Request flow (simplified)

1. The browser calls `/api/...` routes (or server components fetch data).
2. Route handlers compose **Effect** programs from `@repo/api` and provide services (`CurrentUser`, repositories, DB layers).
3. Repositories use **Drizzle** and return typed domain values decoded with `@repo/domain` schemas.
4. Responses are JSON-encoded from the same schemas the client uses to decode.

That keeps **wire format**, **persistence**, and **UI** aligned as one pipeline.

---

## Adding a feature (checklist)

1. **Model** — Add or extend schemas in `packages/domain`.
2. **Persist** — Tables and repositories in `packages/db`; generate migrations with `pnpm db:migrate` workflow.
3. **HTTP** — Handlers in `packages/api`; keep them framework-agnostic.
4. **Wire** — Next route in `apps/web` + feature UI and client programs under `apps/web/src/features/`.

Conventions for feature folders: `apps/web/src/features/README.md`.

---

## AI / editor notes

- **Repo-wide:** [`CLAUDE.md`](./CLAUDE.md) and [`AGENTS.md`](./AGENTS.md) — Effect patterns, env, Drizzle, layers, and package roles (kept in sync with this README). They repeat the **effect-solutions** workflow; see [Effect tooling](#effect-tooling) above.
- **Web app only:** [`apps/web/AGENTS.md`](./apps/web/AGENTS.md) — Next.js caveats + `next-effect` branding.

When you change architecture or scripts, update **README** and these files together.

---

## License

Released under the [MIT License](./LICENSE).
