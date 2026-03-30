import { AppLive, TodoRepository } from "@repo/db"
import {
  CreateTodoBody,
  Todo,
  TodoJson,
  TodoListResponse,
  UpdateTodoCompletedBody,
} from "@repo/domain"
import { HttpServerResponse } from "@effect/platform"
import * as HttpServerRequest from "@effect/platform/HttpServerRequest"
import { Effect } from "effect"
import * as Option from "effect/Option"

import { CurrentUser } from "../auth/current-user"

const listTodos = Effect.gen(function* () {
  const currentUser = yield* CurrentUser
  const repo = yield* TodoRepository
  const todos = yield* repo.list(currentUser.user.id)
  const response = new TodoListResponse({
    todos: todos.map((todo) => new TodoJson(todo)),
  })
  return yield* HttpServerResponse.json(response)
}).pipe(Effect.provide(AppLive))

const createTodo = Effect.gen(function* () {
  const currentUser = yield* CurrentUser
  const body = yield* HttpServerRequest.schemaBodyJson(CreateTodoBody)
  const repo = yield* TodoRepository
  const created = yield* repo.create(
    {
      title: body.title,
      completed: body.completed,
      createdAt: new Date(),
    },
    currentUser.user.id,
  )
  return yield* HttpServerResponse.json(new TodoJson(created), { status: 201 })
}).pipe(Effect.provide(AppLive))

/**
 * HttpApps for `/api/todos`; still require {@link CurrentUser} — compose in the Next route with
 * `Effect.provideService(CurrentUser, { id })` then `HttpApp.toWebHandler(Effect.scoped(...))`.
 */
export const todosGetApp = Effect.scoped(listTodos)
export const todosPostApp = Effect.scoped(createTodo)

const todosPatchApp = Effect.scoped(
  Effect.gen(function* () {
    const currentUser = yield* CurrentUser
    const request = yield* HttpServerRequest.HttpServerRequest
    const repo = yield* TodoRepository

    const pathname = (request.originalUrl ?? request.url).split("?")[0]
    const segments = pathname.split("/").filter(Boolean)
    const todoId = Option.match(Option.fromNullable(segments[segments.length - 1]), {
      onNone: () => NaN,
      onSome: (rawId) => Number(rawId),
    })

    if (!Number.isInteger(todoId)) {
      return yield* HttpServerResponse.json(
        { error: { code: "BAD_REQUEST", message: "Invalid todo id" } },
        { status: 400 },
      )
    }

    const body = yield* HttpServerRequest.schemaBodyJson(UpdateTodoCompletedBody)
    const updated = yield* repo.updateCompleted(
      todoId,
      body.completed,
      currentUser.user.id,
    )

    return yield* Option.match(updated, {
      onNone: () =>
        HttpServerResponse.json(
          { error: { code: "NOT_FOUND", message: "Todo not found" } },
          { status: 404 },
        ),
      onSome: (todo) => HttpServerResponse.json(new TodoJson(todo)),
    })
  }).pipe(Effect.provide(AppLive)),
)

const todosDeleteApp = Effect.scoped(
  Effect.gen(function* () {
    const currentUser = yield* CurrentUser
    const request = yield* HttpServerRequest.HttpServerRequest
    const repo = yield* TodoRepository

    const pathname = (request.originalUrl ?? request.url).split("?")[0]
    const segments = pathname.split("/").filter(Boolean)
    const todoId = Option.match(Option.fromNullable(segments[segments.length - 1]), {
      onNone: () => NaN,
      onSome: (rawId) => Number(rawId),
    })

    if (!Number.isInteger(todoId)) {
      return yield* HttpServerResponse.json(
        { error: { code: "BAD_REQUEST", message: "Invalid todo id" } },
        { status: 400 },
      )
    }

    const deleted = yield* repo.remove(todoId, currentUser.user.id)

    return yield* Option.match(deleted, {
      onNone: () =>
        HttpServerResponse.json(
          { error: { code: "NOT_FOUND", message: "Todo not found" } },
          { status: 404 },
        ),
      onSome: (todo) => HttpServerResponse.json(new TodoJson(todo)),
    })
  }).pipe(Effect.provide(AppLive)),
)

export { todosPatchApp, todosDeleteApp }
