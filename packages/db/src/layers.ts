import * as Layer from "effect/Layer"

import { DatabaseLive } from "./database-layers"
import { ProjectRepository } from "./services/project-repository"
import { SettingsRepository } from "./services/settings-repository"
import { TodoRepository } from "./services/todo-repository"

export { DatabaseLive, DrizzleLive } from "./database-layers"

export const AppLive = Layer.mergeAll(
  DatabaseLive,
  TodoRepository.Default,
  ProjectRepository.Default,
  SettingsRepository.Default,
)
