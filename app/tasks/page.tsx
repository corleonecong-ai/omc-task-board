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
