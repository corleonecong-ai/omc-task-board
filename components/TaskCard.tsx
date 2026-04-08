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
