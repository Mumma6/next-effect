# Features (`src/features`)

A **feature** is a vertical slice in the Next app: what the user sees (UI), the **browser client** (Effect programs calling `/api/...`), and TanStack Query. Shared layers (domain, database, HTTP handlers) stay in `packages/*`.

## Why “errors” are not in the DB schema

- **Drizzle / Postgres** describe **persisted data** (columns, FKs, indexes).
- **`TodosClientError` and similar** describe **what went wrong on the client**: network, HTTP status, JSON that fails to decode against `@repo/domain`. That is not a table — it is **transport + decoding**.

Content validation (“title too short”) belongs in **domain schemas**. The DB may add constraints that mirror persistence.

## Typical order when adding something new

Build **from the bottom** so the contract stabilises first.

1. **`@repo/domain`** — new `Schema` / types for the JSON contract (if it is a new concept).
2. **`@repo/db`** — migration, table, repository mapping row ↔ domain.
3. **`@repo/api`** — handlers using the repository + domain encode/decode.
4. **`apps/web`** — `app/api/.../route.ts` delegates to `@repo/api`; then add **`src/features/<name>/`**:
   - `client/errors.ts` — tagged errors for HttpClient + decoding (same pattern as todos).
   - `client/programs.ts` — `HttpClient.get/post` to your route.
   - `query.ts` — query keys, `fetch*`, prefetch.
   - `use-<name>.ts` — hooks that run `runBrowserHttp(effect)`.
   - components.

**Why not put everything in Next?** `domain` + `db` + `api` should typecheck and reuse without React. The Next layer is the **adapter**: routes + UI.

## Why Next can feel “blurry”

In one repo you are both **API server** (`app/api`) and **client** (`features/*`). The packages above stay separated: **handlers** in `@repo/api`, **browser logic** in `features/<x>/client` so you do not pull Drizzle into client bundles.

## Folder template (same as todos)

```
features/todos/
  client/
    errors.ts        # TodosClientError + mapError
    programs.ts      # listTodos, createTodo (Effect)
    index.ts         # optional barrel
  query.ts           # todoKeys, fetchTodosList, prefetch
  use-todos.ts       # TanStack
  todos-panel.tsx
  server/
    load-from-db.ts  # server-only, direct @repo/db (no HTTP)
  index.ts           # exports for pages
```

Copy the folder and rename when you start the next feature.
