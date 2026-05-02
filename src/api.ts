import { Effect, Schema, pipe } from "effect"

// This describes the raw shape we expect from the backend.
// Schema is useful because API responses are unknown data at runtime, even when
// TypeScript types make our editor feel confident.
const RawTodo = Schema.Struct({
  id: Schema.Number,
  title: Schema.String,
  completed: Schema.Boolean,
  userId: Schema.optional(Schema.Number)
})

// The backend returns a list, so we create a schema for an array of raw todos.
const RawTodos = Schema.Array(RawTodo)

// This is the cleaner shape our frontend wants to work with.
// Notice it has fields like owner and priority that do not come directly from
// the backend. Those are created in the transform step below.
export type Todo = {
  readonly id: number
  readonly title: string
  readonly completed: boolean
  readonly owner: string
  readonly priority: "low" | "medium" | "high"
}

export type TodoSummary = {
  readonly total: number
  readonly completed: number
  readonly open: number
  readonly completionRate: number
}

// Vite exposes variables that start with VITE_ on import.meta.env.
// If VITE_API_URL is not set, we use JSONPlaceholder so the app works while you
// are still building your own backend.
const apiBaseUrl =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") ??
  "https://jsonplaceholder.typicode.com"

// A tiny example of frontend transformation logic.
// Your backend does not send a priority, so we derive one from the id for now.
const priorityFor = (id: number): Todo["priority"] => {
  if (id % 5 === 0) return "high"
  if (id % 2 === 0) return "medium"
  return "low"
}

// Converts one raw backend todo into the richer UI todo shape.
const transformTodo = (todo: Schema.Schema.Type<typeof RawTodo>): Todo => ({
  id: todo.id,
  title: todo.title,
  completed: todo.completed,
  owner: todo.userId ? `User ${todo.userId}` : "Unassigned",
  priority: priorityFor(todo.id)
})

// This is the main Effect pipeline for loading todos:
// 1. Run an async fetch safely with Effect.tryPromise.
// 2. Decode and validate the unknown JSON with Schema.
// 3. Transform valid backend data into the shape the UI needs.
export const fetchTodos = pipe(
  Effect.tryPromise({
    try: async () => {
      const response = await fetch(`${apiBaseUrl}/todos`)

      if (!response.ok) {
        throw new Error(`Backend responded with ${response.status}`)
      }

      return response.json() as Promise<unknown>
    },
    // Effect expects us to turn thrown/unknown errors into a predictable error.
    catch: (error) =>
      error instanceof Error ? error : new Error("Unable to fetch todos")
  }),
  // If the backend sends the wrong shape, this step fails instead of letting bad
  // data leak into the UI.
  Effect.flatMap(Schema.decodeUnknown(RawTodos)),
  // At this point the data is known to be valid raw todos.
  Effect.map((todos) => todos.slice(0, 18).map(transformTodo))
)

// Derived data for the dashboard counters.
// Keeping this as a pure function makes it easy to test later.
export const summarizeTodos = (todos: ReadonlyArray<Todo>): TodoSummary => {
  const completed = todos.filter((todo) => todo.completed).length
  const total = todos.length

  return {
    total,
    completed,
    open: total - completed,
    completionRate: total === 0 ? 0 : Math.round((completed / total) * 100)
  }
}

// Another pure transformation: the UI wants columns grouped by priority.
export const groupByPriority = (todos: ReadonlyArray<Todo>) => ({
  high: todos.filter((todo) => todo.priority === "high"),
  medium: todos.filter((todo) => todo.priority === "medium"),
  low: todos.filter((todo) => todo.priority === "low")
})
