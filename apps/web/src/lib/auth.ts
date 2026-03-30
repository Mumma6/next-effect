import "server-only"

import { authDb } from "@repo/db/auth-db"
import * as schema from "@repo/db/schema"
import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { nextCookies } from "better-auth/next-js"
import * as Option from "effect/Option"

/** Public origin for Better Auth (must match `auth-client` / `NEXT_PUBLIC_APP_URL`). Do not use `BETTER_AUTH_URL` here — that env is for other Better Auth tooling, not this `baseURL`. */
const baseURL = Option.fromNullable(process.env.NEXT_PUBLIC_APP_URL).pipe(
  Option.getOrElse(() => "http://localhost:3000"),
)

function authSecret(): string {
  const secretOption = Option.fromNullable(process.env.BETTER_AUTH_SECRET)
  const validSecret = Option.filter(secretOption, (secretValue) => secretValue.length >= 32)
  if (Option.isSome(validSecret)) {
    return validSecret.value
  }
  // `next build` runs with NODE_ENV=production`; real deployments must set BETTER_AUTH_SECRET.
  const missingOrEmpty = Option.filter(secretOption, (secretValue) => secretValue !== "").pipe(
    Option.isNone,
  )
  if (process.env.NODE_ENV === "production" && missingOrEmpty) {
    console.warn(
      "[auth] BETTER_AUTH_SECRET is missing or too short — using a dev-only default. Set BETTER_AUTH_SECRET in production.",
    )
  }
  return "development-only-secret-min-32-characters!!"
}

export const auth = betterAuth({
  database: drizzleAdapter(authDb, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: { enabled: true },
  baseURL,
  secret: authSecret(),
  trustedOrigins: [baseURL],
  plugins: [nextCookies()],
})
