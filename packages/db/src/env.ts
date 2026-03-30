import * as Path from "node:path"
import { fileURLToPath } from "node:url"
import { config } from "dotenv"

const __dirname = Path.dirname(fileURLToPath(import.meta.url))

/** Load the single repo-root env file (see `next.config.ts` + `drizzle.config.ts`). */
export function loadRootEnv(): void {
  const root = Path.join(__dirname, "..", "..", "..")
  config({ path: Path.join(root, ".env") })
  config({ path: Path.join(root, ".env.local") })
}

export function requireDatabaseUrl(): string {
  loadRootEnv()
  const url = process.env.DATABASE_URL
  if (url === undefined || url === "") {
    throw new Error(
      "DATABASE_URL is not set. Add it to `.env` or `.env.local` at the repository root (see `.env.example`).",
    )
  }
  return url
}
