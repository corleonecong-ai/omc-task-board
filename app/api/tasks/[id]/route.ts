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
