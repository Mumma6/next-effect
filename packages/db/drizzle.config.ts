import { resolve } from "node:path"
import { config } from "dotenv"
import { defineConfig } from "drizzle-kit"

config({ path: resolve(__dirname, "..", "..", ".env") })
config({ path: resolve(__dirname, "..", "..", ".env.local") })

export default defineConfig({
  schema: "./src/drizzle/schema.ts",
  out: "./drizzle/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
