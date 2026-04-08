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
