import { AppLive, ProjectRepository } from "@repo/db"
import {
  CreateProjectBody,
  Project as ProjectJson,
  ProjectListResponse,
  UpdateProjectBody,
} from "@repo/domain"
import { HttpServerResponse } from "@effect/platform"
import * as HttpServerRequest from "@effect/platform/HttpServerRequest"
import { Effect } from "effect"
import * as Option from "effect/Option"

import { CurrentUser } from "../auth/current-user"

/**
 * HttpApps for `/api/projects`; require {@link CurrentUser} — compose in the Next route with
 * `Effect.provideService(CurrentUser, { id })` then `HttpApp.toWebHandler(Effect.scoped(...))`.
 */
export const projectsGetApp = Effect.scoped(
  Effect.gen(function* () {
    const currentUser = yield* CurrentUser
    const repo = yield* ProjectRepository

    const projects = yield* repo.list(currentUser.user.id)
    const response = new ProjectListResponse({
      projects: projects.map((project) => new ProjectJson(project)),
    })

    return yield* HttpServerResponse.json(response)
  }).pipe(Effect.provide(AppLive)),
)

export const projectsPostApp = Effect.scoped(
  Effect.gen(function* () {
    const currentUser = yield* CurrentUser
    const body = yield* HttpServerRequest.schemaBodyJson(CreateProjectBody)
    const repo = yield* ProjectRepository

    const created = yield* repo.create(body, currentUser.user.id)
    return yield* HttpServerResponse.json(new ProjectJson(created), { status: 201 })
  }).pipe(Effect.provide(AppLive)),
)

export const projectsPatchApp = Effect.scoped(
  Effect.gen(function* () {
    const currentUser = yield* CurrentUser
    const request = yield* HttpServerRequest.HttpServerRequest
    const repo = yield* ProjectRepository

    const pathname = (request.originalUrl ?? request.url).split("?")[0]
    const segments = pathname.split("/").filter(Boolean)
    const projectId = Option.match(Option.fromNullable(segments[segments.length - 1]), {
      onNone: () => NaN,
      onSome: (rawId) => Number(rawId),
    })

    if (!Number.isInteger(projectId)) {
      return yield* HttpServerResponse.json(
        { error: { code: "BAD_REQUEST", message: "Invalid project id" } },
        { status: 400 },
      )
    }

    const body = yield* HttpServerRequest.schemaBodyJson(UpdateProjectBody)
    const isEmptyUpdate = Option.firstSomeOf([
      Option.fromNullable(body.name),
      Option.fromNullable(body.description),
    ]).pipe(Option.isNone)

    if (isEmptyUpdate) {
      return yield* HttpServerResponse.json(
        { error: { code: "BAD_REQUEST", message: "Empty project update" } },
        { status: 400 },
      )
    }

    const updated = yield* repo.update(projectId, body, currentUser.user.id)

    return yield* Option.match(updated, {
      onNone: () =>
        HttpServerResponse.json(
          { error: { code: "NOT_FOUND", message: "Project not found" } },
          { status: 404 },
        ),
      onSome: (project) => HttpServerResponse.json(new ProjectJson(project)),
    })
  }).pipe(Effect.provide(AppLive)),
)

export const projectsDeleteApp = Effect.scoped(
  Effect.gen(function* () {
    const currentUser = yield* CurrentUser
    const request = yield* HttpServerRequest.HttpServerRequest
    const repo = yield* ProjectRepository

    const pathname = (request.originalUrl ?? request.url).split("?")[0]
    const segments = pathname.split("/").filter(Boolean)
    const projectId = Option.match(Option.fromNullable(segments[segments.length - 1]), {
      onNone: () => NaN,
      onSome: (rawId) => Number(rawId),
    })

    if (!Number.isInteger(projectId)) {
      return yield* HttpServerResponse.json(
        { error: { code: "BAD_REQUEST", message: "Invalid project id" } },
        { status: 400 },
      )
    }

    const deleted = yield* repo.remove(projectId, currentUser.user.id)

    return yield* Option.match(deleted, {
      onNone: () =>
        HttpServerResponse.json(
          { error: { code: "NOT_FOUND", message: "Project not found" } },
          { status: 404 },
        ),
      onSome: (project) => HttpServerResponse.json(new ProjectJson(project)),
    })
  }).pipe(Effect.provide(AppLive)),
)
