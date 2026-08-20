'use client'

import { useState } from 'react'
import { CheckCircle2, XCircle, Clock, FolderKanban, CheckSquare, Inbox } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { EmptyState } from '@/components/shared/EmptyState'
import { cn } from '@/lib/utils'
import {
  REQUESTS,
  USERS,
  PROJECTS,
  TASKS,
  CURRENT_USER_ID,
  getInitials,
  getAvatarColor,
  type Request,
  type RequestStatus,
} from '@/lib/mock-data'
import { toast } from 'sonner'
import Link from 'next/link'

// TODO: API — GET /requests?userId=me
// TODO: API — PATCH /requests/:id  { action: 'accept' | 'decline' }

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function StatusChip({ status }: { status: RequestStatus }) {
  const map: Record<RequestStatus, { label: string; className: string }> = {
    pending: { label: 'Pending', className: 'bg-warning text-warning-foreground' },
    accepted: { label: 'Accepted', className: 'bg-success text-success-foreground' },
    declined: { label: 'Declined', className: 'bg-destructive/10 text-destructive' },
  }
  const { label, className } = map[status]
  return (
    <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold', className)}>
      {label}
    </span>
  )
}

function RequestCard({
  req,
  incoming,
  onAction,
  actionLoading,
}: {
  req: Request
  incoming: boolean
  onAction?: (id: string, action: 'accept' | 'decline') => void
  actionLoading: string | null
}) {
  const actor = USERS.find((u) => u.id === (incoming ? req.fromUserId : req.toUserId))
  const project = req.projectId ? PROJECTS.find((p) => p.id === req.projectId) : undefined
  const task = req.taskId ? TASKS.find((t) => t.id === req.taskId) : undefined
  const loading = actionLoading === req.id

  return (
    <li className="flex flex-col gap-2 p-4 hover:bg-muted/20 transition-colors sm:flex-row sm:items-start">
      {actor && (
        <Avatar className="h-9 w-9 shrink-0">
          <AvatarFallback className={cn('text-sm font-semibold', getAvatarColor(actor.id))}>
            {getInitials(actor.name)}
          </AvatarFallback>
        </Avatar>
      )}

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-0.5">
          <p className="text-sm font-semibold">{actor?.name ?? 'Unknown user'}</p>
          <StatusChip status={req.status} />
        </div>

        {req.type === 'project_join' && project && (
          <p className="text-sm text-muted-foreground">
            {incoming ? 'Wants to join' : 'You requested to join'}{' '}
            <Link href={`/projects/${project.id}`} className="font-medium text-foreground hover:underline">
              {project.title}
            </Link>
          </p>
        )}
        {req.type === 'task_assignment' && task && (
          <p className="text-sm text-muted-foreground">
            {incoming ? 'Assigned you to' : 'Awaiting your acceptance of'}{' '}
            <Link href={`/tasks/${task.id}`} className="font-medium text-foreground hover:underline">
              {task.title}
            </Link>
          </p>
        )}

        {req.message && (
          <p className="text-xs text-muted-foreground mt-1 italic">&ldquo;{req.message}&rdquo;</p>
        )}
        <p className="text-xs text-muted-foreground mt-1">
          {timeAgo(req.createdAt)}
        </p>
      </div>

      {req.status === 'pending' && incoming && onAction && (
        <div className="flex gap-2 shrink-0">
          <Button
            size="sm"
            className="h-8 bg-success text-success-foreground hover:bg-success/80"
            onClick={() => onAction(req.id, 'accept')}
            disabled={loading}
          >
            <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" aria-hidden="true" />
            Accept
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-destructive hover:text-destructive"
            onClick={() => onAction(req.id, 'decline')}
            disabled={loading}
          >
            <XCircle className="h-3.5 w-3.5 mr-1.5" aria-hidden="true" />
            Decline
          </Button>
        </div>
      )}

      {req.status === 'pending' && !incoming && (
        <Button
          size="sm"
          variant="ghost"
          className="h-8 text-muted-foreground text-xs shrink-0"
          disabled
        >
          <Clock className="h-3.5 w-3.5 mr-1.5" aria-hidden="true" />
          Awaiting response
        </Button>
      )}
    </li>
  )
}

import { useEffect } from 'react'
import { api } from '@/lib/services/api'
import { useAuth } from '@/lib/auth-context'
import { Loader2 } from 'lucide-react'

export default function RequestsPage() {
  const { user } = useAuth()
  const [incoming, setIncoming] = useState<Request[]>([])
  const [outgoing, setOutgoing] = useState<Request[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  async function loadRequests() {
    try {
      const incRes = await api.requests.getRequests('incoming')
      const outRes = await api.requests.getRequests('outgoing')
      setIncoming(incRes.data)
      setOutgoing(outRes.data)
    } catch (err) {
      console.error('Failed to load requests:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  const pendingIncoming = incoming.filter((r) => r.status === 'pending')
  const pendingOutgoing = outgoing.filter((r) => r.status === 'pending')

  async function handleAction(id: string, action: 'accept' | 'decline') {
    setActionLoading(id)
    try {
      await api.requests.respondToRequest(id, action)
      toast.success(action === 'accept' ? 'Request accepted.' : 'Request declined.')
      loadRequests()
    } catch (err: any) {
      toast.error(err.message || 'Failed to respond to request.')
    } finally {
      setActionLoading(null)
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Requests</h1>
        <p className="text-sm text-muted-foreground">
          Manage join requests and task assignment requests.
        </p>
      </div>

      <Tabs defaultValue="incoming">
        <TabsList>
          <TabsTrigger value="incoming" className="gap-1.5">
            Incoming
            {pendingIncoming.length > 0 && (
              <Badge className="h-4 px-1.5 py-0 text-[10px] rounded-full">
                {pendingIncoming.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="outgoing" className="gap-1.5">
            Outgoing
            {pendingOutgoing.length > 0 && (
              <Badge variant="secondary" className="h-4 px-1.5 py-0 text-[10px] rounded-full">
                {pendingOutgoing.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="incoming" className="mt-4">
          {incoming.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No incoming requests"
              description="You have no project join or task assignment requests."
            />
          ) : (
            <Card>
              <CardContent className="p-0">
                <ul className="divide-y divide-border">
                  {incoming.map((req) => (
                    <RequestCard
                      key={req.id}
                      req={req}
                      incoming
                      onAction={handleAction}
                      actionLoading={actionLoading}
                    />
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="outgoing" className="mt-4">
          {outgoing.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title="No outgoing requests"
              description="You have not sent any project join or task assignment requests."
            />
          ) : (
            <Card>
              <CardContent className="p-0">
                <ul className="divide-y divide-border">
                  {outgoing.map((req) => (
                    <RequestCard
                      key={req.id}
                      req={req}
                      incoming={false}
                      actionLoading={actionLoading}
                    />
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
