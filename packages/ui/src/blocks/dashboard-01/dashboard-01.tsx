"use client"

import type { ReactNode } from "react"

import { AppSidebar } from "@/blocks/dashboard-01/app-sidebar"
import { SidebarInset, SidebarProvider } from "@/blocks/dashboard-01/sidebar"
import { SiteHeader } from "@/blocks/dashboard-01/site-header"

function getDashboardTitle(currentPath: string) {
  if (currentPath === "/dashboard/projects") {
    return "Projects"
  }
  if (currentPath === "/dashboard/settings") {
    return "Settings"
  }
  if (currentPath === "/dashboard/todos") {
    return "Todos"
  }
  return "Dashboard"
}

export function Dashboard01({
  children,
  currentPath,
  sidebarFooter,
}: {
  children?: ReactNode
  currentPath: string
  sidebarFooter?: ReactNode
}) {
  return (
    <SidebarProvider>
      <AppSidebar variant="inset" currentPath={currentPath} footerContent={sidebarFooter} />
      <SidebarInset>
        <SiteHeader title={getDashboardTitle(currentPath)} />
        <div className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
