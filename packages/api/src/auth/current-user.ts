import * as Context from "effect/Context"

import type { SessionUser } from "@repo/domain"

/**
 * Authenticated Better Auth user for this HTTP request. Provided by Next route handlers
 * after `auth.api.getSession` succeeds — keeps `@repo/api` free of any `better-auth` import.
 */
export class CurrentUser extends Context.Tag("CurrentUser")<
  CurrentUser,
  { readonly user: SessionUser }
>() {}
