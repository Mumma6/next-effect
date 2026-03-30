"use client"

import { createAuthClient } from "better-auth/react"

export const authClient = createAuthClient({
  /** Same-origin `/api/auth` when unset; override if the app is served behind a different public URL. */
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
})
