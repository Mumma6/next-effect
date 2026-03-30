"use client"

import type { Project } from "@repo/domain"
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  toast,
} from "@repo/ui"
import Link from "next/link"
import * as Option from "effect/Option"
import { useState, type FormEvent } from "react"

import {
  useCreateProjectMutation,
  useDeleteProjectMutation,
  useProjectsQuery,
  useUpdateProjectMutation,
} from "./use-projects"

function ProjectItems({
  projects,
  onDelete,
  onUpdateDescription,
  isBusy,
}: {
  projects: ReadonlyArray<Project>
  onDelete: (projectId: number) => void
  onUpdateDescription: (projectId: number, description: string) => void
  isBusy: boolean
}) {
  if (projects.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No projects yet.</p>
    )
  }

  return (
    <ul className="space-y-3 text-sm">
      {projects.map((project) => (
        <li key={project.id} className="rounded-lg border bg-card p-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-medium">{project.name}</div>
              {project.description ? (
                <p className="mt-1 text-sm text-muted-foreground">{project.description}</p>
              ) : null}
            </div>

            <div className="flex flex-col gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isBusy}
                onClick={() => {
                  const nextDescriptionOption = Option.fromNullable(
                    window.prompt("Update description", project.description ?? ""),
                  )
                  if (Option.isSome(nextDescriptionOption)) {
                    onUpdateDescription(project.id, nextDescriptionOption.value)
                  }
                }}
              >
                Edit
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={isBusy}
                onClick={() => onDelete(project.id)}
              >
                Delete
              </Button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

export function ProjectsPanel() {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")

  const list = useProjectsQuery()
  const createProject = useCreateProjectMutation()
  const updateProject = useUpdateProjectMutation()
  const deleteProject = useDeleteProjectMutation()

  const isBusy = createProject.isPending || updateProject.isPending || deleteProject.isPending

  function onSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault()
    const trimmedName = name.trim()
    if (trimmedName.length === 0) {
      return
    }

    createProject.mutate(
      { name: trimmedName, description: description.trim() || "" },
      {
        onSuccess: () => {
          setName("")
          setDescription("")
          toast.success("Project created")
        },
        onError: (error) => {
          toast.error("Could not create project", { description: error.message })
        },
      },
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Projects
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <Label htmlFor="project-name" className="text-xs text-muted-foreground">
              New project
            </Label>
            <Input
              id="project-name"
              value={name}
              onChange={(changeEvent) => setName(changeEvent.target.value)}
              placeholder="Inbox"
              disabled={createProject.isPending}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="project-description" className="text-xs text-muted-foreground">
              Description
            </Label>
            <textarea
              id="project-description"
              value={description}
              onChange={(changeEvent) => setDescription(changeEvent.target.value)}
              placeholder="A short note..."
              className="min-h-[84px] w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
              disabled={createProject.isPending}
            />
          </div>

          <Button type="submit" disabled={createProject.isPending || name.trim().length === 0}>
            {createProject.isPending ? "Creating…" : "Create"}
          </Button>
        </form>

        {list.isPending ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : list.isError ? (
          list.error._tag === "ApiErrorClientError" && list.error.code === "UNAUTHORIZED" ? (
            <p className="text-sm text-muted-foreground">
              {list.error.message ?? "Sign in to load your projects."}{" "}
              <Link href="/login" className="text-foreground underline underline-offset-4">
                Sign in
              </Link>
            </p>
          ) : (
            <p className="text-sm text-destructive" role="alert">
              {list.error.message}
            </p>
          )
        ) : (
          <ProjectItems
            projects={list.data ?? []}
            isBusy={isBusy}
            onDelete={(projectId) =>
              deleteProject.mutate(projectId, {
                onSuccess: () => toast.success("Project deleted"),
                onError: (error) => toast.error("Could not delete project", { description: error.message }),
              })
            }
            onUpdateDescription={(projectId, nextDescription) =>
              updateProject.mutate(
                { id: projectId, description: nextDescription },
                {
                  onSuccess: () => toast.success("Project updated"),
                  onError: (error) =>
                    toast.error("Could not update project", { description: error.message }),
                },
              )
            }
          />
        )}
      </CardContent>
    </Card>
  )
}

