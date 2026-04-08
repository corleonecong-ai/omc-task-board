# omc-task-board Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a minimal but complete Next.js 16 task board with full CRUD, in-memory storage, deployable to Vercel.

**Architecture:** Client components fetch a REST API (`/api/tasks`, `/api/tasks/[id]`) backed by a module-level in-memory array in `lib/store.ts`. Components are isolated (TaskCard, TaskModal, TaskFilter) and wired together in `app/tasks/page.tsx`.

**Tech Stack:** Next.js 16 App Router, TypeScript, Tailwind CSS v4, `crypto.randomUUID()` for IDs.

---

## omc-teams Parallel Strategy

```
Phase 1 (sequential):  Task 1 — foundation (types + store)
Phase 2 (parallel):    Task 2 (API routes) ‖ Task 3 (components)
Phase 3 (sequential):  Task 4 — pages (wires Phase 2 together)
Phase 4 (sequential):  Task 5 — deploy to GitHub + Vercel
```

---

## Task 1: Foundation — types + store

**Files:**
- Create: `lib/types.ts`
- Create: `lib/store.ts`

> ⚠️ This task must complete before Tasks 2 and 3 begin.

- [ ] **Step 1: Create `lib/types.ts`**

```typescript
// lib/types.ts
export type TaskStatus = 'todo' | 'done'
export type TaskPriority = 'high' | 'medium' | 'low'

export type Task = {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: string | null  // ISO date string e.g. "2026-04-30"
  tags: string[]
  createdAt: string       // ISO datetime string
}

export type CreateTaskInput = Omit<Task, 'id' | 'createdAt'>
export type UpdateTaskInput = Partial<CreateTaskInput>
```

- [ ] **Step 2: Create `lib/store.ts`**

```typescript
// lib/store.ts
import { Task, CreateTaskInput, UpdateTaskInput } from './types'

// Module-level array — persists for the lifetime of the server process
const tasks: Task[] = [
  {
    id: crypto.randomUUID(),
    title: 'Set up project',
    description: 'Initialize Next.js and push to GitHub',
    status: 'done',
    priority: 'high',
    dueDate: '2026-04-08',
    tags: ['setup', 'devops'],
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: 'Build task board UI',
    description: 'Cards, modal, filter bar',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-04-15',
    tags: ['frontend'],
    createdAt: new Date().toISOString(),
  },
]

export function getAllTasks(): Task[] {
  return tasks
}

export function getTaskById(id: string): Task | undefined {
  return tasks.find((t) => t.id === id)
}

export function createTask(input: CreateTaskInput): Task {
  const task: Task = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  }
  tasks.push(task)
  return task
}

export function updateTask(id: string, input: UpdateTaskInput): Task | null {
  const index = tasks.findIndex((t) => t.id === id)
  if (index === -1) return null
  tasks[index] = { ...tasks[index], ...input }
  return tasks[index]
}

export function deleteTask(id: string): boolean {
  const index = tasks.findIndex((t) => t.id === id)
  if (index === -1) return false
  tasks.splice(index, 1)
  return true
}
```

- [ ] **Step 3: Commit**

```bash
git add lib/types.ts lib/store.ts
git commit -m "feat: add Task types and in-memory store"
```

---

## Task 2: API Routes

> Depends on Task 1. Can run in parallel with Task 3.

**Files:**
- Create: `app/api/tasks/route.ts`
- Create: `app/api/tasks/[id]/route.ts`

- [ ] **Step 1: Create `app/api/tasks/route.ts`**

```typescript
// app/api/tasks/route.ts
import { NextRequest } from 'next/server'
import { getAllTasks, createTask } from '@/lib/store'
import { CreateTaskInput } from '@/lib/types'

export async function GET() {
  return Response.json(getAllTasks())
}

export async function POST(request: NextRequest) {
  const body = await request.json() as CreateTaskInput
  if (!body.title?.trim()) {
    return Response.json({ error: 'title is required' }, { status: 400 })
  }
  const task = createTask({
    title: body.title.trim(),
    description: body.description ?? '',
    status: body.status ?? 'todo',
    priority: body.priority ?? 'medium',
    dueDate: body.dueDate ?? null,
    tags: body.tags ?? [],
  })
  return Response.json(task, { status: 201 })
}
```

- [ ] **Step 2: Create `app/api/tasks/[id]/route.ts`**

```typescript
// app/api/tasks/[id]/route.ts
import { NextRequest } from 'next/server'
import { getTaskById, updateTask, deleteTask } from '@/lib/store'
import { UpdateTaskInput } from '@/lib/types'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const task = getTaskById(id)
  if (!task) return Response.json({ error: 'not found' }, { status: 404 })
  return Response.json(task)
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json() as UpdateTaskInput
  const task = updateTask(id, body)
  if (!task) return Response.json({ error: 'not found' }, { status: 404 })
  return Response.json(task)
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const ok = deleteTask(id)
  if (!ok) return Response.json({ error: 'not found' }, { status: 404 })
  return new Response(null, { status: 204 })
}
```

- [ ] **Step 3: Smoke-test the API**

Start dev server: `npm run dev`

```bash
# Create a task
curl -s -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"test","priority":"high","tags":["x"]}' | jq .

# List tasks
curl -s http://localhost:3000/api/tasks | jq .

# Delete the task (replace ID)
curl -s -X DELETE http://localhost:3000/api/tasks/<id>
```

Expected: POST returns 201 with the new task; GET returns array; DELETE returns 204.

- [ ] **Step 4: Commit**

```bash
git add app/api/tasks/route.ts app/api/tasks/[id]/route.ts
git commit -m "feat: add /api/tasks CRUD route handlers"
```

---

## Task 3: Components

> Depends on Task 1. Can run in parallel with Task 2.

**Files:**
- Create: `components/TaskCard.tsx`
- Create: `components/TaskFilter.tsx`
- Create: `components/TaskModal.tsx`

- [ ] **Step 1: Create `components/TaskCard.tsx`**

```tsx
// components/TaskCard.tsx
'use client'
import { Task } from '@/lib/types'

const PRIORITY_COLORS = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low: 'bg-green-100 text-green-700',
}

type Props = {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
}

export default function TaskCard({ task, onEdit, onDelete }: Props) {
  function handleDelete() {
    if (window.confirm(`Delete "${task.title}"?`)) {
      onDelete(task.id)
    }
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-gray-900 leading-snug">{task.title}</h3>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${PRIORITY_COLORS[task.priority]}`}>
          {task.priority}
        </span>
      </div>

      {task.description && (
        <p className="text-sm text-gray-500 line-clamp-2">{task.description}</p>
      )}

      <div className="flex items-center gap-2 text-xs text-gray-400 flex-wrap">
        {task.dueDate && <span>Due {task.dueDate}</span>}
        {task.tags.map((tag) => (
          <span key={tag} className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
            {tag}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between mt-1">
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
          task.status === 'done' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
        }`}>
          {task.status === 'done' ? 'Done' : 'Todo'}
        </span>
        <div className="flex gap-2">
          <button onClick={() => onEdit(task)} className="text-xs text-blue-600 hover:underline">Edit</button>
          <button onClick={handleDelete} className="text-xs text-red-500 hover:underline">Delete</button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `components/TaskFilter.tsx`**

```tsx
// components/TaskFilter.tsx
'use client'

type Filter = 'all' | 'todo' | 'done'

type Props = {
  value: Filter
  onChange: (value: Filter) => void
}

const OPTIONS: { label: string; value: Filter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Todo', value: 'todo' },
  { label: 'Done', value: 'done' },
]

export default function TaskFilter({ value, onChange }: Props) {
  return (
    <div className="flex gap-2">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
            value === opt.value
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 3: Create `components/TaskModal.tsx`**

```tsx
// components/TaskModal.tsx
'use client'
import { useState, useEffect } from 'react'
import { Task, CreateTaskInput, TaskStatus, TaskPriority } from '@/lib/types'

type Props = {
  task?: Task | null      // null/undefined = create mode, Task = edit mode
  onClose: () => void
  onSave: (data: CreateTaskInput) => void
}

const EMPTY: CreateTaskInput = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: null,
  tags: [],
}

export default function TaskModal({ task, onClose, onSave }: Props) {
  const [form, setForm] = useState<CreateTaskInput>(EMPTY)
  const [tagsInput, setTagsInput] = useState('')

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate,
        tags: task.tags,
      })
      setTagsInput(task.tags.join(', '))
    } else {
      setForm(EMPTY)
      setTagsInput('')
    }
  }, [task])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean)
    onSave({ ...form, tags })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-6">
        <h2 className="text-lg font-semibold mb-4">{task ? 'Edit Task' : 'New Task'}</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            required
            placeholder="Title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
          <div className="flex gap-2">
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as TaskStatus })}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="todo">Todo</option>
              <option value="done">Done</option>
            </select>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <input
            type="date"
            value={form.dueDate ?? ''}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value || null })}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            placeholder="Tags (comma-separated)"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex gap-2 mt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-300 rounded-lg py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700"
            >
              {task ? 'Save' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add components/TaskCard.tsx components/TaskFilter.tsx components/TaskModal.tsx
git commit -m "feat: add TaskCard, TaskFilter, TaskModal components"
```

---

## Task 4: Pages (wire everything together)

> Depends on Tasks 2 and 3.

**Files:**
- Modify: `app/page.tsx`
- Create: `app/tasks/page.tsx`

- [ ] **Step 1: Update `app/page.tsx` — Home page**

```tsx
// app/page.tsx
import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
      <div className="text-center max-w-md">
        <h1 className="text-4xl font-bold text-gray-900 mb-3">Task Board</h1>
        <p className="text-gray-500 mb-8">
          A minimal task manager. Create, track, and complete your tasks.
        </p>
        <Link
          href="/tasks"
          className="inline-block bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors"
        >
          View Tasks →
        </Link>
      </div>
    </main>
  )
}
```

- [ ] **Step 2: Create `app/tasks/page.tsx` — Task Board**

```tsx
// app/tasks/page.tsx
'use client'
import { useEffect, useState } from 'react'
import { Task, CreateTaskInput } from '@/lib/types'
import TaskCard from '@/components/TaskCard'
import TaskFilter from '@/components/TaskFilter'
import TaskModal from '@/components/TaskModal'

type Filter = 'all' | 'todo' | 'done'

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [filter, setFilter] = useState<Filter>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  async function fetchTasks() {
    const res = await fetch('/api/tasks')
    const data = await res.json()
    setTasks(data)
  }

  useEffect(() => { fetchTasks() }, [])

  async function handleSave(data: CreateTaskInput) {
    if (editingTask) {
      await fetch(`/api/tasks/${editingTask.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
    } else {
      await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
    }
    setModalOpen(false)
    setEditingTask(null)
    fetchTasks()
  }

  async function handleDelete(id: string) {
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
    fetchTasks()
  }

  function handleEdit(task: Task) {
    setEditingTask(task)
    setModalOpen(true)
  }

  const filtered = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter)

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
          <button
            onClick={() => { setEditingTask(null); setModalOpen(true) }}
            className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            + New Task
          </button>
        </div>

        <div className="mb-6">
          <TaskFilter value={filter} onChange={setFilter} />
        </div>

        {filtered.length === 0 ? (
          <p className="text-center text-gray-400 mt-16">No tasks yet. Create one!</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <TaskModal
          task={editingTask}
          onClose={() => { setModalOpen(false); setEditingTask(null) }}
          onSave={handleSave}
        />
      )}
    </main>
  )
}
```

- [ ] **Step 3: Verify the app end-to-end**

Run `npm run dev` and manually verify:
1. `http://localhost:3000` — Home page loads, "View Tasks →" button works
2. `http://localhost:3000/tasks` — Task list loads with seed data
3. Click "All / Todo / Done" filter — cards filter correctly
4. Click "+ New Task" — modal opens, fill all fields, click Create — card appears
5. Click "Edit" on a card — modal opens pre-filled, save changes — card updates
6. Click "Delete" — `confirm()` appears, confirm — card disappears
7. Run `npm run build` — must complete with no errors

- [ ] **Step 4: Commit**

```bash
git add app/page.tsx app/tasks/page.tsx
git commit -m "feat: add home page and tasks board page"
```

---

## Task 5: Deploy to GitHub + Vercel

- [ ] **Step 1: Push to GitHub**

If repo doesn't exist yet, create it on GitHub, then:

```bash
git remote add origin https://github.com/<your-username>/omc-task-board.git
git push -u origin main
```

If remote already exists:
```bash
git push
```

- [ ] **Step 2: Deploy to Vercel**

1. Go to [vercel.com](https://vercel.com) → "Add New Project"
2. Import the `omc-task-board` GitHub repository
3. Framework preset: **Next.js** (auto-detected)
4. Leave all settings as default — click **Deploy**
5. Wait ~1 minute — Vercel will give you a live URL like `https://omc-task-board.vercel.app`

- [ ] **Step 3: Smoke-test the live URL**

Visit the Vercel URL and repeat the end-to-end checks from Task 4 Step 3.

> **Note:** In-memory data resets on each cold start on Vercel. This is expected and accepted per the spec.

- [ ] **Step 4: Commit the Vercel URL to README**

```bash
# Update README.md with the live URL, then:
git add README.md
git commit -m "docs: add Vercel deployment URL"
git push
```

---

## Implementation Notes

- **`params` is a Promise in Next.js 16** — always `await params` in route handlers and pages.
- **`crypto.randomUUID()`** — available natively in Node 18+ and Next.js edge runtime, no package needed.
- **Tailwind v4** — no `tailwind.config.js` needed; configured via `postcss.config.mjs` already in the project.
- **`@/` path alias** — already configured in `tsconfig.json` in this project.
