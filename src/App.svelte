<script lang="ts">
  import { Effect } from "effect"
  import { onMount } from "svelte"
  import {
    fetchTodos,
    groupByPriority,
    summarizeTodos,
    type Todo
  } from "./api"

  type LoadState =
    | { readonly status: "loading" }
    | { readonly status: "success"; readonly todos: ReadonlyArray<Todo> }
    | { readonly status: "error"; readonly message: string }

  const priorityLabels = {
    high: "High",
    medium: "Medium",
    low: "Low"
  } as const

  const priorityOrder = ["high", "medium", "low"] as const

  const emptySummary = {
    total: 0,
    completed: 0,
    open: 0,
    completionRate: 0
  }

  const emptyGrouped = {
    high: [] as ReadonlyArray<Todo>,
    medium: [] as ReadonlyArray<Todo>,
    low: [] as ReadonlyArray<Todo>
  }

  let state: LoadState = { status: "loading" }

  $: summary = state.status === "success" ? summarizeTodos(state.todos) : emptySummary
  $: grouped = state.status === "success" ? groupByPriority(state.todos) : emptyGrouped

  function loadTodos() {
    state = { status: "loading" }

    Effect.runPromise(fetchTodos).then(
      (todos) => {
        state = { status: "success", todos }
      },
      (error) => {
        state = {
          status: "error",
          message: error instanceof Error ? error.message : "Unknown error"
        }
      }
    )
  }

  onMount(() => {
    loadTodos()
  })
</script>

<main class="app-shell">
  <section class="workspace">
    <header class="topbar">
      <div>
        <p class="eyebrow">Effect data pipeline</p>
        <h1>Todo Operations</h1>
      </div>

      <button
        class="icon-button"
        type="button"
        on:click={loadTodos}
        aria-label="Refresh todos"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.8"
          />
        </svg>
      </button>
    </header>

    <section class="metrics" aria-label="Todo metrics">
      <div class="metric">
        <span>Total</span>
        <strong>{summary.total}</strong>
      </div>
      <div class="metric">
        <span>Open</span>
        <strong>{summary.open}</strong>
      </div>
      <div class="metric">
        <span>Done</span>
        <strong>{summary.completed}</strong>
      </div>
      <div class="metric">
        <span>Rate</span>
        <strong>{summary.completionRate}%</strong>
      </div>
    </section>

    {#if state.status === "loading"}
      <div class="status-panel">
        <svg class="spin" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.8"
          />
        </svg>
        <span>Fetching and transforming backend data...</span>
      </div>
    {:else if state.status === "error"}
      <div class="status-panel error">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.8"
          />
        </svg>
        <span>{state.message}</span>
      </div>
    {:else}
      <section class="priority-grid" aria-label="Todos by priority">
        {#each priorityOrder as priority}
          <article class="lane">
            <div class="lane-header">
              <span class={`dot ${priority}`}></span>
              <h2>{priorityLabels[priority]}</h2>
              <span>{grouped[priority].length}</span>
            </div>

            <div class="todo-list">
              {#each grouped[priority] as todo (todo.id)}
                <div class:done={todo.completed} class="todo">
                  {#if todo.completed}
                    <svg class="todo-icon" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="M9 12.75 11.25 15 15.5 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                        fill="none"
                        stroke="currentColor"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.8"
                      />
                    </svg>
                  {:else}
                    <svg class="todo-icon" viewBox="0 0 24 24" aria-hidden="true">
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.8"
                      />
                    </svg>
                  {/if}

                  <div>
                    <strong>{todo.title}</strong>
                    <span>{todo.owner}</span>
                  </div>
                </div>
              {/each}
            </div>
          </article>
        {/each}
      </section>
    {/if}
  </section>
</main>
