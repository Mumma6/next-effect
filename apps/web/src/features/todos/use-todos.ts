"use client"

import type { CreateTodo, Todo } from "@repo/domain"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { runBrowserHttp } from "@/lib/effect/browser-http"

import {
  createTodo,
  deleteTodo,
  updateTodoCompleted,
  type TodosClientError,
} from "./client"
import {
  fetchTodosList,
  todoKeys,
  TODOS_LIST_STALE_MS,
} from "./query"

export function useTodosQuery() {
  return useQuery<ReadonlyArray<Todo>, TodosClientError>({
    queryKey: todoKeys.lists(),
    queryFn: fetchTodosList,
    staleTime: TODOS_LIST_STALE_MS,
  })
}

export function useCreateTodoMutation() {
  const queryClient = useQueryClient()

  return useMutation<Todo, TodosClientError, CreateTodo>({
    mutationKey: [...todoKeys.all, "create"],
    mutationFn: (input) => runBrowserHttp(createTodo(input)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: todoKeys.all })
    },
  })
}

type UpdateTodoCompletedInput = {
  readonly id: number
  readonly completed: boolean
}

export function useUpdateTodoCompletedMutation() {
  const queryClient = useQueryClient()

  return useMutation<Todo, TodosClientError, UpdateTodoCompletedInput>({
    mutationKey: [...todoKeys.all, "update", "completed"],
    mutationFn: (input) => runBrowserHttp(updateTodoCompleted(input)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: todoKeys.all })
    },
  })
}

export function useDeleteTodoMutation() {
  const queryClient = useQueryClient()

  return useMutation<Todo, TodosClientError, number>({
    mutationKey: [...todoKeys.all, "delete"],
    mutationFn: (todoId) => runBrowserHttp(deleteTodo(todoId)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: todoKeys.all })
    },
  })
}
