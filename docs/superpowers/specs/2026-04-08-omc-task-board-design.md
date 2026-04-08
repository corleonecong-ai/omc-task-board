# omc-task-board Design Spec

**Date:** 2026-04-08  
**Status:** Approved

## Overview

A minimal but complete Next.js task board with full CRUD, in-memory storage, deployable to Vercel.

## Tech Stack

- Next.js 16 App Router + TypeScript
- Tailwind CSS v4
- In-memory store (no database)
- Deployment: GitHub + Vercel

## Data Model

```typescript
type Task = {
  id: string           // nanoid
  title: string
  description: string
  status: 'todo' | 'done'
  priority: 'high' | 'medium' | 'low'
  dueDate: string | null  // ISO date string
  tags: string[]
  createdAt: string    // ISO datetime string
}
```

## File Structure

```
app/
  page.tsx                  # / — intro page with link to /tasks
  tasks/
    page.tsx                # /tasks — card grid with filter + modal
  api/
    tasks/
      route.ts              # GET (list), POST (create)
      [id]/
        route.ts            # PUT (update), DELETE (delete)
lib/
  store.ts                  # In-memory array + CRUD functions
  types.ts                  # Task type definition
components/
  TaskCard.tsx              # Single task card
  TaskModal.tsx             # Create/edit modal (reused for both)
  TaskFilter.tsx            # Status filter bar (all / todo / done)
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/tasks` | Return all tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/[id]` | Update a task |
| DELETE | `/api/tasks/[id]` | Delete a task |

## Pages

### `/` — Home
- Project name + one-line description
- "View Tasks" button linking to `/tasks`

### `/tasks` — Task Board
- Status filter bar: All / Todo / Done
- Card grid layout
- "New Task" button (top right) opens modal
- Each card displays: title, priority badge, due date, tags, edit + delete icons
- Delete: `window.confirm()` before calling DELETE API

### Modal (TaskModal)
- Single component reused for create and edit
- Fields: title (required), description, status, priority, due date, tags (comma-separated input)

## Data Flow

```
lib/store.ts (in-memory array)
  ↑ called by
app/api/tasks/route.ts + [id]/route.ts
  ↑ fetched by
app/tasks/page.tsx (client component, React state)
  ↑ rendered in
TaskCard, TaskModal, TaskFilter components
```

## Implementation Strategy

Use `omc-teams` (tmux multi-pane) to parallelize:
- **Agent 1:** `lib/types.ts` + `lib/store.ts` + API routes
- **Agent 2:** `components/` (TaskCard, TaskModal, TaskFilter)
- **Agent 3:** `app/page.tsx` + `app/tasks/page.tsx` (wires everything together)

Agent 3 starts after Agents 1 and 2 complete.

## Constraints

- In-memory only — data resets on server restart (accepted)
- No authentication
- No database
- No tests (out of scope for MVP)
