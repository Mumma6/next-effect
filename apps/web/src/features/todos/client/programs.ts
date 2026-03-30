import * as HttpClient from "@effect/platform/HttpClient"
import * as HttpClientResponse from "@effect/platform/HttpClientResponse"
import * as ClientRequest from "@effect/platform/HttpClientRequest"
import type { CreateTodo, Todo } from "@repo/domain"
import type { UpdateTodoCompleted } from "@repo/domain"
import { ApiErrorResponse, Todo as TodoSchema, TodoListResponse } from "@repo/domain"
import type { ApiClientError } from "@repo/domain"
import * as Effect from "effect/Effect"
import * as Schema from "effect/Schema"
import { ApiErrorClientError } from "@repo/domain"

import { mapApiClientError } from "@/lib/map-api-client-error"

/**
 * Browser `HttpClient` programs for this app’s `/api/todos`.
 * Lives in the feature folder so new features follow the same layout (client + hooks + UI).
 */
export const listTodos: Effect.Effect<
  ReadonlyArray<Todo>,
  ApiClientError,
  HttpClient.HttpClient
> = Effect.gen(function* () {
  const response = yield* HttpClient.get("/api/todos")

  if (response.status === 401 || response.status === 404) {
    const json = yield* response.json
    const decoded = yield* Schema.decodeUnknown(ApiErrorResponse)(json)
    return yield* Effect.fail(
      new ApiErrorClientError({
        code: decoded.error.code,
        message: decoded.error.message,
      }),
    )
  }

  const okResponse = yield* HttpClientResponse.filterStatusOk(response)
  const body = yield* okResponse.json
  const decoded = yield* Schema.decodeUnknown(TodoListResponse)(body)
  return decoded.todos
}).pipe(Effect.mapError(mapApiClientError))

export const createTodo = (
  input: CreateTodo,
): Effect.Effect<Todo, ApiClientError, HttpClient.HttpClient> =>
  Effect.gen(function* () {
    const response = yield* HttpClient.execute(
      ClientRequest.bodyUnsafeJson({
        title: input.title,
        completed: input.completed,
      })(ClientRequest.post("/api/todos")),
    )

    if (response.status === 401 || response.status === 404) {
      const json = yield* response.json
      const decoded = yield* Schema.decodeUnknown(ApiErrorResponse)(json)
      return yield* Effect.fail(
        new ApiErrorClientError({
          code: decoded.error.code,
          message: decoded.error.message,
        }),
      )
    }

    const okResponse = yield* HttpClientResponse.filterStatusOk(response)
    const body = yield* okResponse.json
    return yield* Schema.decodeUnknown(TodoSchema)(body)
  }).pipe(Effect.mapError(mapApiClientError))

export const updateTodoCompleted = (input: {
  readonly id: number
  readonly completed: UpdateTodoCompleted["completed"]
}): Effect.Effect<Todo, ApiClientError, HttpClient.HttpClient> =>
  Effect.gen(function* () {
    const response = yield* HttpClient.execute(
      ClientRequest.bodyUnsafeJson({ completed: input.completed })(
        ClientRequest.patch(`/api/todos/${input.id}`),
      ),
    )

    if (response.status === 401 || response.status === 404) {
      const json = yield* response.json
      const decoded = yield* Schema.decodeUnknown(ApiErrorResponse)(json)
      return yield* Effect.fail(
        new ApiErrorClientError({
          code: decoded.error.code,
          message: decoded.error.message,
        }),
      )
    }

    const okResponse = yield* HttpClientResponse.filterStatusOk(response)
    const body = yield* okResponse.json
    return yield* Schema.decodeUnknown(TodoSchema)(body)
  }).pipe(Effect.mapError(mapApiClientError))

export const deleteTodo = (
  todoId: number,
): Effect.Effect<Todo, ApiClientError, HttpClient.HttpClient> =>
  Effect.gen(function* () {
    const response = yield* HttpClient.execute(
      ClientRequest.del(`/api/todos/${todoId}`),
    )

    if (response.status === 401 || response.status === 404) {
      const json = yield* response.json
      const decoded = yield* Schema.decodeUnknown(ApiErrorResponse)(json)
      return yield* Effect.fail(
        new ApiErrorClientError({
          code: decoded.error.code,
          message: decoded.error.message,
        }),
      )
    }

    const okResponse = yield* HttpClientResponse.filterStatusOk(response)
    const body = yield* okResponse.json
    return yield* Schema.decodeUnknown(TodoSchema)(body)
  }).pipe(Effect.mapError(mapApiClientError))
