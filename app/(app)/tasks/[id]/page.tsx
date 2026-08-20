'use client'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Clock, Star, AlertTriangle, CheckCircle2, XCircle, Calendar, Edit2, Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { CreateTaskModal } from '@/components/tasks/CreateTaskModal'
import { useEffect } from 'react'
import { api } from '@/lib/services/api'
import { useAuth } from '@/lib/auth-context'
import type { Task, TaskStatus } from '@/lib/mock-data'
import { getInitials, getAvatarColor } from '@/lib/mock-data'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const TASK_STATUSES: TaskStatus[] = ['To Do', 'In Progress', 'Submitted', 'Completed']

export default function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { user } = useAuth()
  const [task, setTask] = useState<Task | null>(null)
  const [fetching, setFetching] = useState(true)
  const [editOpen, setEditOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [currentStatus, setCurrentStatus] = useState<TaskStatus>('To Do')

  async function loadTask() {
    try {
      const res = await api.tasks.getTask(id)
      setTask(res.data)
      if (res.data) setCurrentStatus(res.data.status)
    } catch (err) {
      console.error('Failed to load task:', err)
    } finally {
      setFetching(false)
    }
  }

  useEffect(() => {
    loadTask()
  }, [id])

  if (fetching) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!task) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-10 text-center">
        <AlertTriangle className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
        <h2 className="text-lg font-semibold">Task not found</h2>
        <Button variant="outline" onClick={() => router.push('/tasks')}>Back to tasks</Button>
      </div>
    )
  }

  const isAssignee = task.assigneeId === user?.id
  const isPendingAssignee = isAssignee && task.assignmentStatus === 'pending'
  const daysLeft = Math.ceil((new Date(task.deadline).getTime() - Date.now()) / 86400000)
  const isOverdue = task.status === 'Overdue' || daysLeft < 0

  const project = (task as any).project || null
  const assignee = (task as any).assignee || (task.assigneeId ? { id: task.assigneeId, name: (task as any).assigneeName || 'Assignee' } : null)
  const members = project?.members || []

  async function handleStatusChange(status: TaskStatus) {
    setLoading(true)
    try {
      const res = await api.tasks.updateStatus(id, status)
      setCurrentStatus(status)
      toast.success(res.message || `Status updated to "${status}".`)
      loadTask()
    } catch (err: any) {
      toast.error(err.message || 'Failed to update status.')
    } finally {
      setLoading(false)
    }
  }

  async function handleAccept() {
    setLoading(true)
    try {
      await api.tasks.acceptTask(id)
      toast.success('Task accepted! Good luck.')
      loadTask()
    } catch (err: any) {
      toast.error(err.message || 'Failed to accept task.')
    } finally {
      setLoading(false)
    }
  }

  async function handleDecline() {
    setLoading(true)
    try {
      await api.tasks.declineTask(id)
      toast.info('Task declined.')
      loadTask()
    } catch (err: any) {
      toast.error(err.message || 'Failed to decline task.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-3xl mx-auto">
      <Breadcrumbs
        items={[
          { label: 'Projects', href: '/projects' },
          { label: project?.title ?? 'Project', href: `/projects/${task.projectId}` },
          { label: task.title },
        ]}
      />

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h1 className="text-xl font-bold text-balance">{task.title}</h1>
            <StatusBadge status={currentStatus} />
            {isOverdue && currentStatus !== 'Completed' && (
              <Badge variant="destructive" className="text-xs">Overdue</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">In project: {project?.title}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
          <Edit2 className="h-4 w-4 mr-2" aria-hidden="true" />
          Edit
        </Button>
      </div>

      {/* Pending accept/decline */}
      {isPendingAssignee && (
        <Card className="border-warning bg-warning/10">
          <CardContent className="flex flex-col sm:flex-row sm:items-center gap-3 py-4">
            <div className="flex-1">
              <p className="text-sm font-semibold">You&apos;ve been assigned this task</p>
              <p className="text-xs text-muted-foreground">Accept or decline the assignment.</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={handleAccept} disabled={loading} className="bg-success text-success-foreground hover:bg-success/80">
                <CheckCircle2 className="h-4 w-4 mr-1.5" aria-hidden="true" />Accept
              </Button>
              <Button size="sm" variant="outline" onClick={handleDecline} disabled={loading} className="text-destructive hover:text-destructive">
                <XCircle className="h-4 w-4 mr-1.5" aria-hidden="true" />Decline
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Main details */}
        <div className="md:col-span-2 space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">{task.description || 'No description provided.'}</p>
            </CardContent>
          </Card>

          {isAssignee && task.assignmentStatus === 'accepted' && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Update status</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={currentStatus} onValueChange={(v) => handleStatusChange(v as TaskStatus)} disabled={loading}>
                  <SelectTrigger aria-label="Task status">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <SelectValue />}
                  </SelectTrigger>
                  <SelectContent>
                    {TASK_STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4 space-y-4">
              {/* Deadline */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Deadline</p>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  <span className="text-sm">{task.deadline}</span>
                </div>
                <p className={cn('text-xs mt-0.5 font-medium', isOverdue ? 'text-destructive' : daysLeft <= 3 ? 'text-warning-foreground' : 'text-muted-foreground')}>
                  {isOverdue ? 'Past deadline' : `${daysLeft} days remaining`}
                </p>
              </div>

              <Separator />

              {/* Points */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Points</p>
                <div className="flex items-center gap-2 text-sm">
                  <Star className="h-4 w-4 text-amber-500" aria-hidden="true" />
                  <span className="font-semibold">{task.points} pts</span>
                  <span className="text-muted-foreground">on-time</span>
                </div>
                {task.penalty > 0 && (
                  <div className="flex items-center gap-2 text-sm mt-1">
                    <AlertTriangle className="h-4 w-4 text-destructive" aria-hidden="true" />
                    <span className="text-destructive font-semibold">-{task.penalty} pts</span>
                    <span className="text-muted-foreground">penalty</span>
                  </div>
                )}
              </div>

              <Separator />

              {/* Assignee */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Assignee</p>
                {assignee ? (
                  <div className="flex items-center gap-2">
                    <Avatar className="h-7 w-7">
                      <AvatarFallback className={cn('text-xs font-semibold', getAvatarColor(assignee.id))}>
                        {getInitials(assignee.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{assignee.name}</p>
                      <p className={cn('text-xs font-medium', task.assignmentStatus === 'accepted' ? 'text-success-foreground' : task.assignmentStatus === 'declined' ? 'text-destructive' : 'text-warning-foreground')}>
                        {task.assignmentStatus === 'accepted' ? 'Accepted' : task.assignmentStatus === 'declined' ? 'Declined' : 'Pending acceptance'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Unassigned</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <CreateTaskModal open={editOpen} onOpenChange={setEditOpen} projectId={task.projectId} members={members} editTask={task} />
    </div>
  )
}
