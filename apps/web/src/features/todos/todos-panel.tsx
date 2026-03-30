"use client"

import type { Todo } from "@repo/domain"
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
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"

import {
  useCreateTodoMutation,
  useDeleteTodoMutation,
  useUpdateTodoCompletedMutation,
  useTodosQuery,
} from "./use-todos"

export function TodosPanel() {
  const [title, setTitle] = useState("")

  const list = useTodosQuery()
  const createTodo = useCreateTodoMutation()
  const updateTodo = useUpdateTodoCompletedMutation()
  const deleteTodo = useDeleteTodoMutation()

  const lastListErrorMessageRef = useRef<Option.Option<string>>(Option.none())

  useEffect(() => {
    if (!list.isError) {
      return
    }
    if (list.error._tag !== "ApiErrorClientError") {
      return
    }
    if (list.error.code === "UNAUTHORIZED") {
      return
    }
    const sameAsLast = Option.match(lastListErrorMessageRef.current, {
      onNone: () => false,
      onSome: (message) => message === list.error.message,
    })
    if (sameAsLast) {
      return
    }

    lastListErrorMessageRef.current = Option.some(list.error.message)

    toast.error("Could not load todos", { description: list.error.message })
  }, [list.isError, list.error, toast])

  function onSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault()
    const trimmedTitle = title.trim()
    if (trimmedTitle.length === 0 || createTodo.isPending) {
      return
    }

    createTodo.mutate(
      { title: trimmedTitle, completed: false },
      {
        onSuccess: () => {
          setTitle("")
          toast.success("Todo added", { description: trimmedTitle })
        },
        onError: (error) => {
          if (error._tag === "ApiErrorClientError" && error.code === "UNAUTHORIZED") {
            return
          }

          toast.error(
            "Could not create todo",
            error._tag === "ApiErrorClientError" ? { description: error.message } : undefined,
          )
        },
      },
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Todos
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form
          onSubmit={onSubmit}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Label htmlFor="todo-title" className="text-xs text-muted-foreground">
              New todo
            </Label>
            <Input
              id="todo-title"
              name="title"
              value={title}
              onChange={(changeEvent: ChangeEvent<HTMLInputElement>) =>
                setTitle(changeEvent.target.value)
              }
              placeholder="Buy milk"
              autoComplete="off"
              disabled={createTodo.isPending}
              aria-invalid={createTodo.isError}
            />
          </div>
          <Button
            type="submit"
            disabled={createTodo.isPending || title.trim().length === 0}
          >
            {createTodo.isPending ? "Adding…" : "Add"}
          </Button>
        </form>

        {list.isPending ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : list.isError ? (
          list.error._tag === "ApiErrorClientError" &&
          list.error.code === "UNAUTHORIZED" ? (
            <p className="text-sm text-muted-foreground">
              {list.error.message ?? "Sign in to load your todos."}{" "}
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
          <TodoItems
            todos={list.data ?? []}
            onToggleCompleted={(todo) =>
                updateTodo.mutate(
                  {
                    id: todo.id,
                    completed: !todo.completed,
                  },
                  {
                    onSuccess: () => toast.success("Todo updated", { description: todo.title }),
                    onError: (error) => {
                      if (error._tag === "ApiErrorClientError" && error.code === "UNAUTHORIZED") {
                        return
                      }
                      toast.error(
                        "Could not update todo",
                        error._tag === "ApiErrorClientError" ? { description: error.message } : undefined,
                      )
                    },
                  },
                )
            }
              onDelete={(todoId) =>
                deleteTodo.mutate(todoId, {
                  onSuccess: () => toast.success("Todo deleted"),
                  onError: (error) => {
                    if (error._tag === "ApiErrorClientError" && error.code === "UNAUTHORIZED") {
                      return
                    }

                    toast.error(
                      "Could not delete todo",
                      error._tag === "ApiErrorClientError" ? { description: error.message } : undefined,
                    )
                  },
                })
              }
            isBusy={updateTodo.isPending || deleteTodo.isPending}
          />
        )}

        {createTodo.isError ? (
          createTodo.error._tag === "ApiErrorClientError" &&
          createTodo.error.code === "UNAUTHORIZED" ? (
            <p className="text-sm text-muted-foreground">
              {createTodo.error.message ?? "Sign in to create todos."}{" "}
              <Link
                href="/login"
                className="text-foreground underline underline-offset-4"
              >
                Sign in
              </Link>
            </p>
          ) : (
            <p className="text-sm text-destructive" role="alert">
              {createTodo.error.message}
            </p>
          )
        ) : null}

        {updateTodo.isError ? (
          updateTodo.error._tag === "ApiErrorClientError" &&
          updateTodo.error.code === "UNAUTHORIZED" ? (
            <p className="text-sm text-muted-foreground">
              {updateTodo.error.message ?? "Sign in to update todos."}{" "}
              <Link href="/login" className="text-foreground underline underline-offset-4">
                Sign in
              </Link>
            </p>
          ) : (
            <p className="text-sm text-destructive" role="alert">
              {updateTodo.error.message}
            </p>
          )
        ) : null}

        {deleteTodo.isError ? (
          deleteTodo.error._tag === "ApiErrorClientError" &&
          deleteTodo.error.code === "UNAUTHORIZED" ? (
            <p className="text-sm text-muted-foreground">
              {deleteTodo.error.message ?? "Sign in to delete todos."}{" "}
              <Link href="/login" className="text-foreground underline underline-offset-4">
                Sign in
              </Link>
            </p>
          ) : (
            <p className="text-sm text-destructive" role="alert">
              {deleteTodo.error.message}
            </p>
          )
        ) : null}
      </CardContent>
    </Card>
  )
}

function TodoItems({
  todos,
  onToggleCompleted,
  onDelete,
  isBusy,
}: {
  todos: ReadonlyArray<Todo>
  onToggleCompleted: (todo: Todo) => void
  onDelete: (todoId: number) => void
  isBusy: boolean
}) {
  if (todos.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No todos yet.</p>
    )
  }

  return (
    <ul className="space-y-2 text-sm text-foreground">
      {todos.map((todo) => (
        <li
          key={todo.id}
          className="flex items-center justify-between gap-3"
        >
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isBusy}
            onClick={() => onToggleCompleted(todo)}
          >
            {todo.completed ? "☑" : "☐"} {todo.title}
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isBusy}
            onClick={() => onDelete(todo.id)}
          >
            Delete
          </Button>
        </li>
      ))}
    </ul>
  )
}
