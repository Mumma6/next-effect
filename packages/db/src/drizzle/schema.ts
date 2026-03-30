import {
  account,
  session,
  user,
  verification,
} from "./auth-schema"

import { todos } from "./todos-schema"
import { projects } from "./projects-schema"
import { userSettings } from "./user-settings-schema"

export { todos } from "./todos-schema"
export { projects } from "./projects-schema"
export { userSettings } from "./user-settings-schema"

export {
  account,
  accountRelations,
  session,
  sessionRelations,
  user,
  userRelations,
  verification,
} from "./auth-schema"

/** Passed to Drizzle + Better Auth adapter (`experimental.joins` etc.). */
export const schema = {
  user,
  session,
  account,
  verification,
  todos,
  projects,
  userSettings,
}
