import { loadEnvConfig } from "@next/env"
import type { NextConfig } from "next"
import path from "node:path"

/** Repo-root `.env` / `.env.local` (run `pnpm dev` from workspace so `cwd` is `apps/web`). */
const repoRoot = path.resolve(process.cwd(), "..", "..")
loadEnvConfig(repoRoot, process.env.NODE_ENV !== "production")

const nextConfig: NextConfig = {
  transpilePackages: [
    "@repo/api",
    "@repo/db",
    "@repo/domain",
    "@repo/ui",
    "effect",
    "@effect/platform",
  ],
  serverExternalPackages: ["pg"],
}

export default nextConfig
