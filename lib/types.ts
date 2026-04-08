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
