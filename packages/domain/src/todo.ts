import * as Schema from "effect/Schema"

/**
 * Persisted todo — canonical JSON/domain shape for API, DB decode, and clients.
 */
export class Todo extends Schema.Class<Todo>("Todo")({
  id: Schema.Number,
  title: Schema.String.pipe(Schema.minLength(1)),
  completed: Schema.Boolean,
  /** ISO-8601 string from PostgreSQL `timestamptz` (Drizzle `mode: "string"`) */
  createdAt: Schema.String,
}) {}

/** Application insert (e.g. repository `create` before persistence). */
export const NewTodo = Schema.Struct({
  title: Schema.String.pipe(Schema.minLength(1)),
  completed: Schema.Boolean,
  createdAt: Schema.optionalWith(Schema.ValidDateFromSelf, {
    default: () => new Date(),
  }),
})
export type NewTodo = Schema.Schema.Type<typeof NewTodo>

/** POST `/api/todos` JSON body (wire contract). */
export class CreateTodoBody extends Schema.Class<CreateTodoBody>("CreateTodoBody")({
  title: Schema.String.pipe(Schema.minLength(1)),
  completed: Schema.optionalWith(Schema.Boolean, { default: () => false }),
}) {}

/** Decoded POST body — use everywhere instead of ad-hoc `{ title, completed }`. */
export type CreateTodo = Schema.Schema.Type<typeof CreateTodoBody>

/** PATCH `/api/todos/:id` JSON body — update only `completed` (toggle). */
export class UpdateTodoCompletedBody extends Schema.Class<UpdateTodoCompletedBody>(
  "UpdateTodoCompletedBody",
)({
  completed: Schema.Boolean,
}) {}

export type UpdateTodoCompleted = Schema.Schema.Type<
  typeof UpdateTodoCompletedBody
>

/** GET `/api/todos` JSON envelope. */
export class TodoListResponse extends Schema.Class<TodoListResponse>("TodoListResponse")({
  todos: Schema.Array(Todo),
}) {}

/** Alias for JSON handlers — identical schema to {@link Todo}. */
export { Todo as TodoJson }
