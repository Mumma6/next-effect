"use client"

import { authClient } from "@/lib/auth-client"
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from "@repo/ui"
import Link from "next/link"
import { useRouter } from "next/navigation"
import * as Option from "effect/Option"
import { useState, type FormEvent } from "react"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [mode, setMode] = useState<"signin" | "signup">("signin")
  const [error, setError] = useState<Option.Option<string>>(Option.none())
  const [pending, setPending] = useState(false)

  async function onSubmit(formEvent: FormEvent) {
    formEvent.preventDefault()
    setError(Option.none())
    setPending(true)
    try {
      if (mode === "signup") {
        const { error: signUpError } = await authClient.signUp.email({
          email,
          password,
          name: name.trim() || email.split("@")[0] || "User",
        })
        if (signUpError) {
          setError(Option.some(signUpError.message ?? "Could not create account"))
          return
        }
      } else {
        const { error: signInError } = await authClient.signIn.email({
          email,
          password,
        })
        if (signInError) {
          setError(Option.some(signInError.message ?? "Could not sign in"))
          return
        }
      }
      router.push("/dashboard")
      router.refresh()
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-xl">
            {mode === "signin" ? "Sign in" : "Create account"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            {mode === "signup" ? (
              <div className="flex flex-col gap-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={name}
                  onChange={(changeEvent) => setName(changeEvent.target.value)}
                  autoComplete="name"
                  placeholder="Ada"
                />
              </div>
            ) : null}
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(changeEvent) => setEmail(changeEvent.target.value)}
                autoComplete="email"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(changeEvent) => setPassword(changeEvent.target.value)}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
              />
            </div>
            {Option.match(error, {
              onNone: () => null,
              onSome: (message) => (
                <p className="text-sm text-destructive" role="alert">
                  {message}
                </p>
              ),
            })}
            <Button type="submit" disabled={pending}>
              {pending ? "Working…" : mode === "signin" ? "Sign in" : "Sign up"}
            </Button>
          </form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            {mode === "signin" ? (
              <>
                No account?{" "}
                <button
                  type="button"
                  className="text-foreground underline underline-offset-4"
                  onClick={() => {
                    setMode("signup")
                    setError(Option.none())
                  }}
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  className="text-foreground underline underline-offset-4"
                  onClick={() => {
                    setMode("signin")
                    setError(Option.none())
                  }}
                >
                  Sign in
                </button>
              </>
            )}
          </p>
          <p className="mt-2 text-center text-sm">
            <Link href="/" className="text-muted-foreground underline underline-offset-4">
              Back home
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
