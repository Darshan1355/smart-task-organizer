'use client'

import { useState } from 'react'
import { Loader2, Search } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { toast } from 'sonner'
import { useEffect } from 'react'
import { api } from '@/lib/services/api'
import type { Project } from '@/lib/mock-data'

interface JoinProjectModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function JoinProjectModal({ open, onOpenChange }: JoinProjectModalProps) {
  const [search, setSearch] = useState('')
  const [available, setAvailable] = useState<Project[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) return
    async function loadAvailable() {
      try {
        const res = await api.projects.getProjects(search, 'all')
        setAvailable(res.data)
      } catch (err) {
        console.error('Failed to load available projects:', err)
      }
    }
    loadAvailable()
  }, [open, search])

  async function handleRequest() {
    if (!selected) return
    setLoading(true)

    try {
      await api.projects.requestJoin(selected, message)
      toast.success('Join request sent!')
      onOpenChange(false)
      setSelected(null)
      setMessage('')
    } catch (err: any) {
      toast.error(err.message || 'Failed to send join request.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Join a project</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" aria-hidden="true" />
            <Input placeholder="Search projects…" className="pl-8" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search available projects" />
          </div>

          <div className="max-h-52 overflow-y-auto space-y-1 rounded-lg border border-border p-1">
            {available.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No available projects found.</p>
            ) : (
              available.map((p) => (
                <button
                  key={p.id}
                  className={`w-full flex items-start justify-between gap-2 rounded-md px-3 py-2.5 text-left transition-colors hover:bg-muted/50 ${selected === p.id ? 'bg-accent/40 ring-1 ring-primary' : ''}`}
                  onClick={() => setSelected(p.id === selected ? null : p.id)}
                  aria-pressed={selected === p.id}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{p.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{p.description.slice(0, 60)}…</p>
                  </div>
                  <StatusBadge status={p.status} />
                </button>
              ))
            )}
          </div>

          {selected && (
            <div className="space-y-1.5">
              <Label htmlFor="join-message">Message (optional)</Label>
              <Textarea
                id="join-message"
                rows={2}
                placeholder="Why would you like to join?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>Cancel</Button>
            <Button disabled={!selected || loading} onClick={handleRequest} aria-busy={loading}>
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />Sending…</> : 'Send request'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
