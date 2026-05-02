import { AlertCircle, CheckCircle2, Circle, RefreshCw } from "lucide-react"
import { Effect } from "effect"
import { useEffect, useMemo, useState } from "react"
import {
  type Todo,
  fetchTodos,
  groupByPriority,
  summarizeTodos
} from "./api"

// A discriminated union is a nice way to model UI states.
// The "status" field tells TypeScript which other fields are available.
type LoadState =
  | { readonly status: "loading" }
  | { readonly status: "success"; readonly todos: ReadonlyArray<Todo> }
  | { readonly status: "error"; readonly message: string }

const priorityLabels = {
  high: "High",
  medium: "Medium",
  low: "Low"
} as const

export function App() {
  // React state holds the current loading lifecycle: loading, success, or error.
  const [state, setState] = useState<LoadState>({ status: "loading" })

  const loadTodos = () => {
    setState({ status: "loading" })

    // fetchTodos is an Effect value. It describes work, but does not run by
    // itself. Effect.runPromise is where we execute it for React.
    Effect.runPromise(fetchTodos).then(
      (todos) => setState({ status: "success", todos }),
      (error) =>
        setState({
          status: "error",
          message: error instanceof Error ? error.message : "Unknown error"
        })
    )
  }

  // Run the first load when the component appears on the page.
  useEffect(() => {
    loadTodos()
  }, [])

  // useMemo avoids recalculating summary values unless the state changes.
  const summary = useMemo(
    () =>
      state.status === "success"
        ? summarizeTodos(state.todos)
        : { total: 0, completed: 0, open: 0, completionRate: 0 },
    [state]
  )

  // The priority columns are also derived from the loaded data.
  const grouped = useMemo(
    () =>
      state.status === "success"
        ? groupByPriority(state.todos)
        : { high: [], medium: [], low: [] },
    [state]
  )

  return (
    <main className="app-shell">
      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Effect data pipeline</p>
            <h1>Todo Operations</h1>
          </div>
          <button className="icon-button" onClick={loadTodos} aria-label="Refresh todos">
            <RefreshCw size={18} />
          </button>
        </header>

        <section className="metrics" aria-label="Todo metrics">
          <Metric label="Total" value={summary.total} />
          <Metric label="Open" value={summary.open} />
          <Metric label="Done" value={summary.completed} />
          <Metric label="Rate" value={`${summary.completionRate}%`} />
        </section>

        {/* Conditional rendering: each UI state gets its own view. */}
        {state.status === "loading" && (
          <div className="status-panel">
            <RefreshCw className="spin" size={22} />
            <span>Fetching and transforming backend data...</span>
          </div>
        )}

        {state.status === "error" && (
          <div className="status-panel error">
            <AlertCircle size={22} />
            <span>{state.message}</span>
          </div>
        )}

        {state.status === "success" && (
          <section className="priority-grid" aria-label="Todos by priority">
            {(["high", "medium", "low"] as const).map((priority) => (
              <article className="lane" key={priority}>
                <div className="lane-header">
                  <span className={`dot ${priority}`} />
                  <h2>{priorityLabels[priority]}</h2>
                  <span>{grouped[priority].length}</span>
                </div>

                <div className="todo-list">
                  {grouped[priority].map((todo) => (
                    <TodoRow todo={todo} key={todo.id} />
                  ))}
                </div>
              </article>
            ))}
          </section>
        )}
      </section>
    </main>
  )
}

function Metric(props: { readonly label: string; readonly value: number | string }) {
  return (
    <div className="metric">
      <span>{props.label}</span>
      <strong>{props.value}</strong>
    </div>
  )
}

function TodoRow(props: { readonly todo: Todo }) {
  // Pick an icon based on the data. Completed todos get a checkmark.
  const Icon = props.todo.completed ? CheckCircle2 : Circle

  return (
    <div className={props.todo.completed ? "todo done" : "todo"}>
      <Icon size={18} />
      <div>
        <strong>{props.todo.title}</strong>
        <span>{props.todo.owner}</span>
      </div>
    </div>
  )
}
