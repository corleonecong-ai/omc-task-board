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
