import * as Schema from "effect/Schema"

export class HealthResponse extends Schema.Class<HealthResponse>("HealthResponse")({
  status: Schema.Literal("ok"),
  runtime: Schema.Literal("effect"),
}) {}

