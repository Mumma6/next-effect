import * as Schema from "effect/Schema"

/**
 * Project entity (boilerplate contract).
 *
 * Currently the DB only has `todos` + auth tables, so this is a shared wire contract
 * that we can back later with Drizzle + migrations.
 */
export class Project extends Schema.Class<Project>("Project")({
  id: Schema.Number,
  name: Schema.String.pipe(Schema.minLength(1)),
  description: Schema.optionalWith(Schema.String, { default: () => "" }),
  createdAt: Schema.String,
}) {}

export { Project as ProjectJson }

/**
 * GET `/api/projects` response.
 */
export class ProjectListResponse extends Schema.Class<ProjectListResponse>("ProjectListResponse")({
  projects: Schema.Array(Project),
}) {}

/**
 * POST `/api/projects` body.
 */
export class CreateProjectBody extends Schema.Class<CreateProjectBody>("CreateProjectBody")({
  name: Schema.String.pipe(Schema.minLength(1)),
  description: Schema.optionalWith(Schema.String, { default: () => "" }),
}) {}

export type CreateProject = Schema.Schema.Type<typeof CreateProjectBody>

/**
 * PATCH `/api/projects/:id` body.
 */
export class UpdateProjectBody extends Schema.Class<UpdateProjectBody>("UpdateProjectBody")({
  /**
   * PATCH semantics: omitted fields remain unchanged.
   * We model this via `Schema.optional(...)` (no defaults).
   */
  name: Schema.optional(Schema.String.pipe(Schema.minLength(1))),
  description: Schema.optional(Schema.String),
}) {}

export type UpdateProject = Schema.Schema.Type<typeof UpdateProjectBody>

