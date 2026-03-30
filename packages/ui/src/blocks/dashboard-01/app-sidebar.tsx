"use client"

import * as React from "react"
import {
  IconChecklist,
  IconInnerShadowTop,
  IconListCheck,
  IconSettings,
  type Icon,
} from "@tabler/icons-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/blocks/dashboard-01/sidebar"

const NAV_ITEMS: Array<{ href: string; label: string; icon: Icon }> = [
  { href: "/dashboard/todos", label: "Todos", icon: IconChecklist },
  { href: "/dashboard/projects", label: "Projects", icon: IconListCheck },
  { href: "/dashboard/settings", label: "Settings", icon: IconSettings },
]

export function AppSidebar({
  currentPath,
  footerContent,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  currentPath: string
  footerContent?: React.ReactNode
}) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <a href="/dashboard/todos">
                <IconInnerShadowTop className="size-5!" />
                <span className="text-base font-semibold">Effect Boilerplate</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {NAV_ITEMS.map((item) => {
            const isActive = currentPath === item.href
            return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton asChild isActive={isActive} tooltip={item.label}>
                  <a href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
        <SidebarSeparator />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Back to site">
              <a href="/">Back to home</a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
      {footerContent ? (
        <SidebarFooter>
          <div className="rounded-md border bg-sidebar-accent/40 p-2">
            {footerContent}
          </div>
        </SidebarFooter>
      ) : null}
    </Sidebar>
  )
}
