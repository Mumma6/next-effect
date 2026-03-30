import Link from "next/link"

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui"

import { AuthBar } from "@/components/auth-bar"

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-sm font-semibold tracking-tight">
            next-effect
          </Link>
          <AuthBar />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <section className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div className="space-y-6">
            <span className="inline-flex w-fit rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
              next-effect starter
            </span>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              next-effect: a production-ready Next.js + Effect boilerplate
            </h1>
            <p className="max-w-2xl text-base text-muted-foreground">
              Build full-stack apps with typed boundaries, Effect-first domain modeling,
              Better Auth, and end-to-end CRUD patterns for real feature modules.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/dashboard/todos">Open dashboard</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/login">Sign in / Create account</Link>
              </Button>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>What you get</CardTitle>
              <CardDescription>
                next-effect keeps architecture clean as features scale.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 text-sm text-muted-foreground">
              <div className="rounded-md border p-3">
                Effect services + layers across API and repositories.
              </div>
              <div className="rounded-md border p-3">
                Authenticated route handlers and per-user data access.
              </div>
              <div className="rounded-md border p-3">
                Shared schemas in <code>@repo/domain</code> for client/server contracts.
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="mt-12 grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Dashboard Areas</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Dedicated pages under <code>/dashboard</code>:
              <code className="ml-1 rounded bg-muted px-1">todos</code>,
              <code className="ml-1 rounded bg-muted px-1">projects</code>,
              <code className="ml-1 rounded bg-muted px-1">settings</code>.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Typed Endpoints</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Schema-validated requests/responses with a consistent error model from transport to UI.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Modern DX</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Monorepo structure with shared UI, reusable domain modules, and scalable feature boundaries.
            </CardContent>
          </Card>
        </section>

        <section className="mt-12">
          <Card>
            <CardHeader>
              <CardTitle>Architecture</CardTitle>
              <CardDescription>Clear ownership per package in the monorepo.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-lg border p-4">
                  <p className="text-sm font-medium">Domain & Data</p>
                  <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                    <li><code>@repo/domain</code> - shared schemas and contracts</li>
                    <li><code>@repo/db</code> - Drizzle schema, repositories, layers</li>
                  </ul>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-sm font-medium">API & App</p>
                  <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                    <li><code>@repo/api</code> - HTTP handlers and boundary errors</li>
                    <li><code>apps/web</code> - Next.js routes, panels and query hooks</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  )
}

