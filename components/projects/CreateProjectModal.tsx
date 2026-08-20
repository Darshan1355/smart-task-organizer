'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'

import { api } from '@/lib/services/api'

interface CreateProjectModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateProjectModal({ open, onOpenChange }: CreateProjectModalProps) {
  const [form, setForm] = useState({ title: '', description: '', deadline: '' })
  const [touched, setTouched] = useState({ title: false, deadline: false })
  const [loading, setLoading] = useState(false)

  const today = new Date().toISOString().split('T')[0]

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
      await api.projects.createProject({
        title: form.title,
        description: form.description,
        deadline: form.deadline,
      })
      toast.success(`Project "${form.title}" created!`)
      onOpenChange(false)
      setForm({ title: '', description: '', deadline: '' })
      setTouched({ title: false, deadline: false })
      window.location.reload()
    } catch (err: any) {
      toast.error(err.message || 'Failed to create project.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create new project</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="proj-title">Title <span className="text-destructive" aria-hidden="true">*</span></Label>
            <Input
              id="proj-title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              onBlur={touch('title')}
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? 'proj-title-error' : undefined}
              placeholder="e.g. Website Redesign"
            />
            {errors.title && <p id="proj-title-error" className="text-xs text-destructive">{errors.title}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="proj-desc">Description</Label>
            <Textarea
              id="proj-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe the project goal…"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="proj-deadline">Deadline <span className="text-destructive" aria-hidden="true">*</span></Label>
            <Input
              id="proj-deadline"
              type="date"
              min={today}
              value={form.deadline}
              onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
              onBlur={touch('deadline')}
              aria-invalid={!!errors.deadline}
              aria-describedby={errors.deadline ? 'proj-deadline-error' : undefined}
            />
            {errors.deadline && <p id="proj-deadline-error" className="text-xs text-destructive">{errors.deadline}</p>}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>Cancel</Button>
            <Button type="submit" disabled={!isValid || loading} aria-busy={loading}>
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />Creating…</> : 'Create project'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
