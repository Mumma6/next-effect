import * as HttpClient from "@effect/platform/HttpClient"
import * as HttpClientResponse from "@effect/platform/HttpClientResponse"
import * as ClientRequest from "@effect/platform/HttpClientRequest"
import type { CreateProject, Project } from "@repo/domain"
import type { UpdateProject } from "@repo/domain"
import { ApiErrorResponse, Project as ProjectSchema, ProjectListResponse } from "@repo/domain"
import type { ApiClientError } from "@repo/domain"
import { ApiErrorClientError } from "@repo/domain"
import * as Effect from "effect/Effect"
import * as Schema from "effect/Schema"

import { mapApiClientError } from "@/lib/map-api-client-error"

export const listProjects: Effect.Effect<
  ReadonlyArray<Project>,
  ApiClientError,
  HttpClient.HttpClient
> = Effect.gen(function* () {
  const response = yield* HttpClient.get("/api/projects")

  if (response.status === 401 || response.status === 404 || response.status === 400) {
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
  const decoded = yield* Schema.decodeUnknown(ProjectListResponse)(body)
  return decoded.projects
}).pipe(Effect.mapError(mapApiClientError))

export const createProject = (
  input: CreateProject,
): Effect.Effect<Project, ApiClientError, HttpClient.HttpClient> =>
  Effect.gen(function* () {
    const response = yield* HttpClient.execute(
      ClientRequest.bodyUnsafeJson({
        name: input.name,
        description: input.description,
      })(ClientRequest.post("/api/projects")),
    )

    if (response.status === 401 || response.status === 404 || response.status === 400) {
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
    return yield* Schema.decodeUnknown(ProjectSchema)(body)
  }).pipe(Effect.mapError(mapApiClientError))

export const updateProject = (input: {
  readonly id: number
  readonly name?: UpdateProject["name"]
  readonly description?: UpdateProject["description"]
}): Effect.Effect<Project, ApiClientError, HttpClient.HttpClient> =>
  Effect.gen(function* () {
    const body: UpdateProject = {
      ...(input.name === undefined ? {} : { name: input.name }),
      ...(input.description === undefined ? {} : { description: input.description }),
    }

    const response = yield* HttpClient.execute(
      ClientRequest.bodyUnsafeJson(body)(ClientRequest.patch(`/api/projects/${input.id}`)),
    )

    if (response.status === 401 || response.status === 404 || response.status === 400) {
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
    const responseBody = yield* okResponse.json
    return yield* Schema.decodeUnknown(ProjectSchema)(responseBody)
  }).pipe(Effect.mapError(mapApiClientError))

export const deleteProject = (
  projectId: number,
): Effect.Effect<Project, ApiClientError, HttpClient.HttpClient> =>
  Effect.gen(function* () {
    const response = yield* HttpClient.execute(ClientRequest.del(`/api/projects/${projectId}`))

    if (response.status === 401 || response.status === 404 || response.status === 400) {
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
    return yield* Schema.decodeUnknown(ProjectSchema)(body)
  }).pipe(Effect.mapError(mapApiClientError))

