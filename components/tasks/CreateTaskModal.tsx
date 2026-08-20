'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { api } from '@/lib/services/api'
import type { Task } from '@/lib/mock-data'

interface Member {
  userId: string
  user: { id: string; name: string; username: string }
}

interface CreateTaskModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  members: Member[]
  editTask?: Task
}

export function CreateTaskModal({ open, onOpenChange, projectId, members, editTask }: CreateTaskModalProps) {
  const isEdit = !!editTask
  const today = new Date().toISOString().split('T')[0]

  const [form, setForm] = useState({
    title: editTask?.title ?? '',
    description: editTask?.description ?? '',
    deadline: editTask?.deadline ?? '',
    assigneeId: editTask?.assigneeId ?? null as string | null,
    points: String(editTask?.points ?? 10),
    penalty: String(editTask?.penalty ?? 5),
  })
  const [touched, setTouched] = useState({ title: false, deadline: false })
  const [loading, setLoading] = useState(false)

  const errors = {
    title: touched.title && !form.title.trim() ? 'Title is required.' : '',
    deadline: touched.deadline
      ? !form.deadline
        ? 'Deadline is required.'
        : form.deadline <= today
          ? 'Deadline must be a future date.'
          : ''
      : '',
  }

  const isValid = form.title.trim() && form.deadline && form.deadline > today

  function touch(f: 'title' | 'deadline') {
    return () => setTouched((t) => ({ ...t, [f]: true }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setTouched({ title: true, deadline: true })
    if (!isValid) return
    setLoading(true)

    try {
      await api.tasks.createTask(projectId, {
        title: form.title,
        description: form.description,
        deadline: form.deadline,
        assigneeId: form.assigneeId || undefined,
        points: Number(form.points) || 10,
        penalty: Number(form.penalty) || 5,
      })
      toast.success(isEdit ? 'Task updated!' : 'Task created and assignment request sent.')
      onOpenChange(false)
      window.location.reload()
    } catch (err: any) {
      toast.error(err.message || 'Failed to save task.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit task' : 'Create task'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="task-title">Title <span className="text-destructive" aria-hidden="true">*</span></Label>
            <Input id="task-title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} onBlur={touch('title')} aria-invalid={!!errors.title} aria-describedby={errors.title ? 'task-title-error' : undefined} placeholder="e.g. Implement login page" />
            {errors.title && <p id="task-title-error" className="text-xs text-destructive">{errors.title}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="task-desc">Description</Label>
            <Textarea id="task-desc" rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Task details…" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="task-deadline">Deadline <span className="text-destructive" aria-hidden="true">*</span></Label>
            <Input id="task-deadline" type="date" min={today} value={form.deadline} onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))} onBlur={touch('deadline')} aria-invalid={!!errors.deadline} aria-describedby="task-deadline-error" />
            {errors.deadline && <p id="task-deadline-error" className="text-xs text-destructive">{errors.deadline}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="task-assignee">Assignee</Label>
            <Select value={form.assigneeId ?? undefined} onValueChange={(v) => setForm((f) => ({ ...f, assigneeId: v ?? null }))}>
              <SelectTrigger id="task-assignee" aria-label="Select assignee">
                <SelectValue placeholder="Select a member" />
              </SelectTrigger>
              <SelectContent>
                {members.map((m) => (
                  <SelectItem key={m.userId} value={m.userId}>{m.user.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="task-points">Points</Label>
              <Input id="task-points" type="number" min={0} value={form.points} onChange={(e) => setForm((f) => ({ ...f, points: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="task-penalty">Penalty</Label>
              <Input id="task-penalty" type="number" min={0} value={form.penalty} onChange={(e) => setForm((f) => ({ ...f, penalty: e.target.value }))} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>Cancel</Button>
            <Button type="submit" disabled={!isValid || loading} aria-busy={loading}>
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />{isEdit ? 'Updating…' : 'Creating…'}</> : isEdit ? 'Save changes' : 'Create task'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
