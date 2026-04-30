"use client";

import { signOut } from "next-auth/react";
import { useMemo, useState } from "react";

import { FormFieldError } from "@/components/ui/form-field-error";
import type { PriorityValue, TodoApiItem, TodoFieldErrors } from "@/lib/types";

type TodoFilter = "ALL" | "ACTIVE" | "COMPLETED";
type TodoSort = "NEWEST" | "OLDEST" | "PRIORITY" | "DUE_DATE";

type DashboardClientProps = {
  initialTodos: TodoApiItem[];
  userName?: string | null;
};

type TodoFormState = {
  title: string;
  description: string;
  priority: PriorityValue;
  dueDate: string;
  completed: boolean;
};

const priorityRank: Record<PriorityValue, number> = {
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

const emptyForm: TodoFormState = {
  title: "",
  description: "",
  priority: "MEDIUM",
  dueDate: "",
  completed: false,
};

function formatDate(value: string | null) {
  if (!value) return "No due date";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid date";

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  }).format(date);
}

function toInputDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function DashboardClient({ initialTodos, userName }: DashboardClientProps) {
  const [todos, setTodos] = useState(initialTodos);
  const [filter, setFilter] = useState<TodoFilter>("ALL");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<TodoSort>("NEWEST");

  const [form, setForm] = useState<TodoFormState>(emptyForm);
  const [formErrors, setFormErrors] = useState<TodoFieldErrors>({});
  const [formMessage, setFormMessage] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<TodoFormState>(emptyForm);
  const [editErrors, setEditErrors] = useState<TodoFieldErrors>({});
  const [isUpdating, setIsUpdating] = useState(false);

  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);

  const visibleTodos = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    const filtered = todos.filter((todo) => {
      if (filter === "ACTIVE" && todo.completed) return false;
      if (filter === "COMPLETED" && !todo.completed) return false;
      if (normalizedSearch && !todo.title.toLowerCase().includes(normalizedSearch)) return false;
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === "NEWEST") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }

      if (sortBy === "OLDEST") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }

      if (sortBy === "PRIORITY") {
        return priorityRank[b.priority] - priorityRank[a.priority];
      }

      const aDue = a.dueDate ? new Date(a.dueDate).getTime() : Number.POSITIVE_INFINITY;
      const bDue = b.dueDate ? new Date(b.dueDate).getTime() : Number.POSITIVE_INFINITY;
      return aDue - bDue;
    });

    return sorted;
  }, [todos, filter, search, sortBy]);

  const resetCreateForm = () => {
    setForm(emptyForm);
    setFormErrors({});
    setFormMessage("");
  };

  const handleCreateTodo = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsCreating(true);
    setFormMessage("");
    setFormErrors({});

    try {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          priority: form.priority,
          dueDate: form.dueDate,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setFormErrors(data.fieldErrors ?? {});
        setFormMessage(data.error ?? "Unable to create todo.");
        return;
      }

      setTodos((current) => [data.todo, ...current]);
      resetCreateForm();
    } catch {
      setFormMessage("Network error. Please try again.");
    } finally {
      setIsCreating(false);
    }
  };

  const openEdit = (todo: TodoApiItem) => {
    setEditingTodoId(todo.id);
    setEditErrors({});
    setEditForm({
      title: todo.title,
      description: todo.description ?? "",
      priority: todo.priority,
      dueDate: toInputDate(todo.dueDate),
      completed: todo.completed,
    });
  };

  const handleUpdateTodo = async (todoId: string) => {
    setIsUpdating(true);
    setEditErrors({});

    try {
      const response = await fetch(`/api/todos/${todoId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editForm.title,
          description: editForm.description,
          priority: editForm.priority,
          dueDate: editForm.dueDate,
          completed: editForm.completed,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setEditErrors(data.fieldErrors ?? {});
        return;
      }

      setTodos((current) => current.map((todo) => (todo.id === todoId ? data.todo : todo)));
      setEditingTodoId(null);
    } catch {
      setEditErrors({ title: ["Network error. Please try again."] });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleToggleCompleted = async (todo: TodoApiItem) => {
    try {
      const response = await fetch(`/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !todo.completed }),
      });

      const data = await response.json();
      if (!response.ok) {
        return;
      }

      setTodos((current) => current.map((item) => (item.id === todo.id ? data.todo : item)));
    } catch {
      // Keep silent to avoid noisy UI for quick toggle failures.
    }
  };

  const handleDeleteTodo = async (todoId: string) => {
    const confirmed = window.confirm("Delete this todo? This action cannot be undone.");
    if (!confirmed) return;

    setIsDeletingId(todoId);
    try {
      const response = await fetch(`/api/todos/${todoId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        return;
      }

      setTodos((current) => current.filter((todo) => todo.id !== todoId));
    } catch {
      // Keep silent to avoid interrupting workflow.
    } finally {
      setIsDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-sm text-zinc-600">Welcome{userName ? `, ${userName}` : ""}</p>
            <h1 className="text-xl font-semibold text-zinc-900">Todo Dashboard</h1>
          </div>

          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[360px_1fr] lg:px-8">
        <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-zinc-900">Add Todo</h2>
          <p className="mt-1 text-sm text-zinc-600">Create a new task.</p>

          <form className="mt-4 space-y-3" onSubmit={handleCreateTodo}>
            <div>
              <label htmlFor="title" className="text-sm font-medium text-zinc-700">
                Title
              </label>
              <input
                id="title"
                type="text"
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none ring-emerald-500 focus:ring-2"
                placeholder="Finish lab report"
                required
              />
              <FormFieldError message={formErrors.title?.[0]} />
            </div>

            <div>
              <label htmlFor="description" className="text-sm font-medium text-zinc-700">
                Description
              </label>
              <textarea
                id="description"
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({ ...current, description: event.target.value }))
                }
                rows={3}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none ring-emerald-500 focus:ring-2"
                placeholder="Optional details"
              />
              <FormFieldError message={formErrors.description?.[0]} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="priority" className="text-sm font-medium text-zinc-700">
                  Priority
                </label>
                <select
                  id="priority"
                  value={form.priority}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, priority: event.target.value as PriorityValue }))
                    }
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none ring-emerald-500 focus:ring-2"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
                <FormFieldError message={formErrors.priority?.[0]} />
              </div>

              <div>
                <label htmlFor="dueDate" className="text-sm font-medium text-zinc-700">
                  Due Date
                </label>
                <input
                  id="dueDate"
                  type="date"
                  value={form.dueDate}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, dueDate: event.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none ring-emerald-500 focus:ring-2"
                />
                <FormFieldError message={formErrors.dueDate?.[0]} />
              </div>
            </div>

            <FormFieldError message={formMessage} />

            <button
              type="submit"
              disabled={isCreating}
              className="w-full rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isCreating ? "Creating..." : "Create Todo"}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold text-zinc-900">Your Todos</h2>
            <div className="flex flex-wrap gap-2">
              {(["ALL", "ACTIVE", "COMPLETED"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    filter === item
                      ? "bg-zinc-900 text-white"
                      : "border border-zinc-300 text-zinc-700 hover:bg-zinc-100"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-[1fr_180px]">
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by title"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none ring-emerald-500 focus:ring-2"
            />

            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as TodoSort)}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none ring-emerald-500 focus:ring-2"
            >
              <option value="NEWEST">Newest</option>
              <option value="OLDEST">Oldest</option>
              <option value="PRIORITY">Priority</option>
              <option value="DUE_DATE">Due date</option>
            </select>
          </div>

          {visibleTodos.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-zinc-300 p-8 text-center">
              <p className="text-zinc-700">No todos found.</p>
              <p className="mt-1 text-sm text-zinc-500">Try changing filters or create a new todo.</p>
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {visibleTodos.map((todo) => {
                const isEditing = editingTodoId === todo.id;

                return (
                  <li key={todo.id} className="rounded-xl border border-zinc-200 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={todo.completed}
                            onChange={() => handleToggleCompleted(todo)}
                            className="size-4 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500"
                          />
                          <h3
                            className={`text-base font-semibold ${
                              todo.completed ? "text-zinc-500 line-through" : "text-zinc-900"
                            }`}
                          >
                            {todo.title}
                          </h3>
                        </div>

                        <p className="text-sm text-zinc-600">{todo.description || "No description"}</p>

                        <div className="flex flex-wrap gap-2 text-xs">
                          <span className="rounded-full bg-zinc-100 px-2 py-1 text-zinc-700">
                            Priority: {todo.priority}
                          </span>
                          <span className="rounded-full bg-zinc-100 px-2 py-1 text-zinc-700">
                            Due: {formatDate(todo.dueDate)}
                          </span>
                          <span className="rounded-full bg-zinc-100 px-2 py-1 text-zinc-700">
                            Created: {formatDate(todo.createdAt)}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(todo)}
                          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTodo(todo.id)}
                          disabled={isDeletingId === todo.id}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60"
                        >
                          {isDeletingId === todo.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </div>

                    {isEditing && (
                      <div className="mt-4 space-y-3 rounded-lg bg-zinc-50 p-3">
                        <div>
                          <label className="text-sm font-medium text-zinc-700">Title</label>
                          <input
                            type="text"
                            value={editForm.title}
                            onChange={(event) =>
                              setEditForm((current) => ({ ...current, title: event.target.value }))
                            }
                            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none ring-emerald-500 focus:ring-2"
                          />
                          <FormFieldError message={editErrors.title?.[0]} />
                        </div>

                        <div>
                          <label className="text-sm font-medium text-zinc-700">Description</label>
                          <textarea
                            value={editForm.description}
                            onChange={(event) =>
                              setEditForm((current) => ({ ...current, description: event.target.value }))
                            }
                            rows={3}
                            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none ring-emerald-500 focus:ring-2"
                          />
                          <FormFieldError message={editErrors.description?.[0]} />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-sm font-medium text-zinc-700">Priority</label>
                            <select
                              value={editForm.priority}
                              onChange={(event) =>
                                setEditForm((current) => ({
                                  ...current,
                                  priority: event.target.value as PriorityValue,
                                }))
                              }
                              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none ring-emerald-500 focus:ring-2"
                            >
                              <option value="LOW">Low</option>
                              <option value="MEDIUM">Medium</option>
                              <option value="HIGH">High</option>
                            </select>
                            <FormFieldError message={editErrors.priority?.[0]} />
                          </div>

                          <div>
                            <label className="text-sm font-medium text-zinc-700">Due Date</label>
                            <input
                              type="date"
                              value={editForm.dueDate}
                              onChange={(event) =>
                                setEditForm((current) => ({ ...current, dueDate: event.target.value }))
                              }
                              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none ring-emerald-500 focus:ring-2"
                            />
                            <FormFieldError message={editErrors.dueDate?.[0]} />
                          </div>
                        </div>

                        <label className="inline-flex items-center gap-2 text-sm text-zinc-700">
                          <input
                            type="checkbox"
                            checked={editForm.completed}
                            onChange={(event) =>
                              setEditForm((current) => ({ ...current, completed: event.target.checked }))
                            }
                            className="size-4 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500"
                          />
                          Mark as completed
                        </label>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleUpdateTodo(todo.id)}
                            disabled={isUpdating}
                            className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
                          >
                            {isUpdating ? "Saving..." : "Save changes"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingTodoId(null)}
                            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-100"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
