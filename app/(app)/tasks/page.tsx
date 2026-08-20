'use client'

import { useState, useEffect } from 'react'
import { api } from '@/lib/services/api'
import type { Task } from '@/lib/mock-data'
import { TasksTable } from '@/components/tasks/TasksTable'
import { Loader2 } from 'lucide-react'

export default function MyTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadTasks() {
      try {
        const res = await api.tasks.getTasks()
        setTasks(res.data)
      } catch (err) {
        console.error('Failed to load tasks:', err)
      } finally {
        setLoading(false)
      }
    }
    loadTasks()
  }, [])

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-screen-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">My Tasks</h1>
        <p className="text-sm text-muted-foreground">{tasks.length} tasks assigned to you</p>
      </div>
      <TasksTable tasks={tasks} />
    </div>
  )
}
