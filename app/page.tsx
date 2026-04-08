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
