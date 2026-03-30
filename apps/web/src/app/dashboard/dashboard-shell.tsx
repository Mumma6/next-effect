"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"

import { Dashboard01 } from "@repo/ui"
import { AuthBar } from "@/components/auth-bar"

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  return (
    <Dashboard01
      currentPath={pathname}
      sidebarFooter={
        <div className="space-y-2">
          <p className="px-1 text-xs font-medium text-muted-foreground">Account</p>
          <AuthBar />
        </div>
      }
    >
      {children}
    </Dashboard01>
  )
}
