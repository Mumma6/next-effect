"use client"

import type { CreateProject, Project, UpdateProject } from "@repo/domain"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { runBrowserHttp } from "@/lib/effect/browser-http"

import {
  createProject,
  deleteProject,
  listProjects,
  updateProject,
  type ProjectsClientError,
} from "./client"
import { fetchProjectsList, projectKeys, PROJECTS_LIST_STALE_MS } from "./query"

export function useProjectsQuery() {
  return useQuery<ReadonlyArray<Project>, ProjectsClientError>({
    queryKey: projectKeys.lists(),
    queryFn: fetchProjectsList,
    staleTime: PROJECTS_LIST_STALE_MS,
  })
}

export function useCreateProjectMutation() {
  const queryClient = useQueryClient()

  return useMutation<Project, ProjectsClientError, CreateProject>({
    mutationKey: [...projectKeys.all, "create"],
    mutationFn: (input) => runBrowserHttp(createProject(input)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

export type UpdateProjectInput = {
  readonly id: number
  readonly name?: UpdateProject["name"]
  readonly description?: UpdateProject["description"]
}

export function useUpdateProjectMutation() {
  const queryClient = useQueryClient()

  return useMutation<Project, ProjectsClientError, UpdateProjectInput>({
    mutationKey: [...projectKeys.all, "update"],
    mutationFn: (input) => runBrowserHttp(updateProject(input)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

export function useDeleteProjectMutation() {
  const queryClient = useQueryClient()

  return useMutation<Project, ProjectsClientError, number>({
    mutationKey: [...projectKeys.all, "delete"],
    mutationFn: (projectId) => runBrowserHttp(deleteProject(projectId)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

