<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Repo context (next-effect)

- **Human-facing overview:** root [`README.md`](../../README.md) — what this starter is, requirements, quick start, scripts, and **why** the stack exists.
- **Assistant-wide conventions:** root [`AGENTS.md`](../../AGENTS.md) / [`CLAUDE.md`](../../CLAUDE.md) — Effect patterns, env, Drizzle, package roles. Keep them in sync when architecture changes.

**Architecture (short):** `packages/domain` → `packages/db` → `packages/api` → `apps/web`. Route handlers delegate to `@repo/api` Effect HttpApps; feature code lives under `src/features/` (see `src/features/README.md`).

---

## Project Branding

- This app is part of the `next-effect` starter/boilerplate.
- Prefer naming and copy that refer to `next-effect` consistently in UI text, docs, and examples.
