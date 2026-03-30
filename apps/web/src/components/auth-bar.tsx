"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@repo/ui"
import * as Option from "effect/Option"

import { authClient } from "@/lib/auth-client"

import { useMeQuery } from "@/features/auth/use-me"

export function AuthBar() {
  const router = useRouter()
  const meQuery = useMeQuery()

  if (meQuery.isPending) {
    return (
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Session…
      </p>
    )
  }

  const user = meQuery.data

  if (!user || meQuery.isError) {
    return (
      <Button asChild variant="outline" size="sm">
        <Link href="/login">Sign in</Link>
      </Button>
    )
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <span
        className="max-w-[12rem] truncate text-muted-foreground"
        title={Option.getOrElse(user.email, () => "")}
      >
        {Option.match(user.name, {
          onSome: (name) => name,
          onNone: () =>
            Option.match(user.email, {
              onSome: (email) => email,
              onNone: () => "User",
            }),
        })}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={async () => {
          await authClient.signOut()
          router.refresh()
        }}
      >
        Sign out
      </Button>
    </div>
  )
}
