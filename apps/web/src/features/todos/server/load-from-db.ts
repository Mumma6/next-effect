import "server-only"

import { auth } from "@/lib/auth"
import { AppLive, TodoRepository } from "@repo/db"
import type { Todo } from "@repo/domain"
import { Effect } from "effect"
import { headers } from "next/headers"

/**
 * Server Components: same data as `/api/todos` without an HTTP hop (requires session cookie).
 */
export async function loadTodosFromDb(): Promise<ReadonlyArray<Todo>> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return []
  }
  return Effect.runPromise(
    Effect.gen(function* () {
      const repo = yield* TodoRepository
      return yield* repo.list(session.user.id)
    }).pipe(Effect.provide(AppLive)),
  )
}
