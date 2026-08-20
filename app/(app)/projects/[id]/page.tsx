'use client'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Calendar, Users, Plus, AlertTriangle, ChevronRight, UserMinus, CalendarPlus, CheckCircle2, XCircle, Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { EmptyState } from '@/components/shared/EmptyState'
import { TasksTable } from '@/components/tasks/TasksTable'
import { CreateTaskModal } from '@/components/tasks/CreateTaskModal'
import { ChatPanel } from '@/components/chat/ChatPanel'
import { useEffect } from 'react'
import { api } from '@/lib/services/api'
import { useAuth } from '@/lib/auth-context'
import type { Project, Task, Request } from '@/lib/mock-data'
import { getInitials, getAvatarColor } from '@/lib/mock-data'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { user } = useAuth()
  const [projectData, setProjectData] = useState<{
    project: Project
    tasks: Task[]
    pendingRequests: Request[]
  } | null>(null)
  const [fetching, setFetching] = useState(true)
  const [extendOpen, setExtendOpen] = useState(false)
  const [removeTarget, setRemoveTarget] = useState<string | null>(null)
  const [createTaskOpen, setCreateTaskOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  async function loadProjectDetails() {
    try {
      const res = await api.projects.getProject(id)
      setProjectData(res.data)
    } catch (err) {
      console.error('Failed to load project:', err)
    } finally {
      setFetching(false)
    }
  }

  useEffect(() => {
    loadProjectDetails()
  }, [id])

  if (fetching) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const project = projectData?.project
  const tasks = projectData?.tasks || []
  const pendingRequests = projectData?.pendingRequests || []

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-10 text-center">
        <AlertTriangle className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
        <h2 className="text-lg font-semibold">Project not found</h2>
        <Button variant="outline" onClick={() => router.push('/projects')}>Back to projects</Button>
      </div>
    )
  }

  const isLeader = project.leaderId === user?.id
  const members = (project.members || []).map((m: any) => ({
    userId: m.userId || m.id,
    role: m.role || 'member',
    joinedAt: m.joinedAt || '2026-01-01',
    user: {
      id: m.userId || m.id,
      name: m.name || m.userName || 'Member',
      username: m.username || 'user',
      isOnline: m.isOnline ?? true,
    },
  }))
  const progress = project.taskCount > 0 ? Math.round((project.completedTasks / project.taskCount) * 100) : 0
  const removeTargetUser = removeTarget ? members.find((m) => m.userId === removeTarget)?.user : null
  const hasPendingTasks = removeTarget ? tasks.some((t) => t.assigneeId === removeTarget && t.status !== 'Completed') : false

  async function handleExtend() {
    setLoading(true)
    try {
      await api.projects.extendDeadline(id, '2026-12-31')
      toast.success('Deadline extended. Members have been notified.')
      loadProjectDetails()
    } catch (err: any) {
      toast.error(err.message || 'Failed to extend deadline.')
    } finally {
      setLoading(false)
      setExtendOpen(false)
    }
  }

  async function handleRemoveMember() {
    if (!removeTarget) return
    setLoading(true)
    try {
      await api.projects.removeMember(id, removeTarget)
      toast.success(`${removeTargetUser?.name ?? 'Member'} removed from project.`)
      loadProjectDetails()
    } catch (err: any) {
      toast.error(err.message || 'Failed to remove member.')
    } finally {
      setLoading(false)
      setRemoveTarget(null)
    }
  }

  async function handleRequest(reqId: string, action: 'accept' | 'decline') {
    try {
      await api.requests.respondToRequest(reqId, action)
      toast.success(action === 'accept' ? 'Request accepted.' : 'Request declined.')
      loadProjectDetails()
    } catch (err: any) {
      toast.error(err.message || 'Failed to respond to request.')
    }
  }

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-screen-2xl mx-auto">
      <Breadcrumbs items={[{ label: 'Projects', href: '/projects' }, { label: project.title }]} />

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-balance">{project.title}</h1>
            <StatusBadge status={project.status} />
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Due {project.deadline}
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {members.length} members
            </span>
            {isLeader && <Badge variant="secondary" className="text-xs">You&apos;re the leader</Badge>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          {isLeader && (
            <Button variant="outline" size="sm" onClick={() => setExtendOpen(true)}>
              <CalendarPlus className="h-4 w-4 mr-2" aria-hidden="true" />
              Extend deadline
            </Button>
          )}
          {isLeader && (
            <Button size="sm" onClick={() => setCreateTaskOpen(true)}>
              <Plus className="h-4 w-4 mr-2" aria-hidden="true" />
              Add task
            </Button>
          )}
        </div>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-3">
        <Progress value={progress} className="h-2 flex-1" aria-label={`${progress}% complete`} />
        <span className="text-xs text-muted-foreground shrink-0">{progress}% complete ({project.completedTasks}/{project.taskCount})</span>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tasks">Tasks ({tasks.length})</TabsTrigger>
          <TabsTrigger value="members">Members ({members.length})</TabsTrigger>
          {isLeader && <TabsTrigger value="requests">Requests {pendingRequests.length > 0 && <span className="ml-1 rounded-full bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5">{pendingRequests.length}</span>}</TabsTrigger>}
          <TabsTrigger value="chat">Chat</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="space-y-4 mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">About this project</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">{project.description}</p>
            </CardContent>
          </Card>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Members</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {members.map((m) => (
                  <div key={m.userId} className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className={cn('text-xs font-semibold', getAvatarColor(m.userId))}>
                        {getInitials(m.user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{m.user.name}</p>
                      <p className="text-xs text-muted-foreground">@{m.user.username}</p>
                    </div>
                    {m.role === 'leader' && <Badge variant="outline" className="text-xs">Leader</Badge>}
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Task breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {['Completed', 'In Progress', 'To Do', 'Submitted', 'Overdue'].map((s) => {
                  const count = tasks.filter((t) => t.status === s).length
                  return (
                    <div key={s} className="flex items-center justify-between text-sm">
                      <StatusBadge status={s as any} />
                      <span className="font-semibold">{count}</span>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tasks */}
        <TabsContent value="tasks" className="mt-4">
          <TasksTable tasks={tasks} projectId={id} isLeader={isLeader} onCreateTask={() => setCreateTaskOpen(true)} />
        </TabsContent>

        {/* Members */}
        <TabsContent value="members" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <ul className="divide-y divide-border">
                {members.map((m) => (
                  <li key={m.userId} className="flex items-center gap-3 px-4 py-3">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className={cn('text-sm font-semibold', getAvatarColor(m.userId))}>
                        {getInitials(m.user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{m.user.name}</p>
                      <p className="text-xs text-muted-foreground">@{m.user.username} · Joined {m.joinedAt}</p>
                    </div>
                    {m.role === 'leader' && <Badge variant="outline" className="text-xs">Leader</Badge>}
                    {isLeader && m.userId !== user?.id && (
                      <Button variant="ghost" size="sm" className="h-8 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => setRemoveTarget(m.userId)}>
                        <UserMinus className="h-4 w-4 mr-1.5" aria-hidden="true" />
                        Remove
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Requests (leader only) */}
        {isLeader && (
          <TabsContent value="requests" className="mt-4">
            {pendingRequests.length === 0 ? (
              <EmptyState icon={CheckCircle2} title="No pending requests" description="All join requests have been handled." />
            ) : (
              <Card>
                <CardContent className="p-0">
                  <ul className="divide-y divide-border">
                    {pendingRequests.map((req: any) => {
                      const requesterName = req.fromUserName || req.fromUser?.name || 'User'
                      const requesterId = req.fromUserId || req.id
                      return (
                        <li key={req.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
                          <Avatar className="h-8 w-8 shrink-0">
                            <AvatarFallback className={cn('text-xs font-semibold', getAvatarColor(requesterId))}>
                              {getInitials(requesterName)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{requesterName}</p>
                            {req.message && <p className="text-xs text-muted-foreground">&ldquo;{req.message}&rdquo;</p>}
                            <p className="text-xs text-muted-foreground">Requested {req.createdAt}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" className="h-8 bg-success text-success-foreground hover:bg-success/80" onClick={() => handleRequest(req.id, 'accept')}>
                              <CheckCircle2 className="h-3.5 w-3.5 mr-1" aria-hidden="true" />Accept
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 text-destructive hover:text-destructive" onClick={() => handleRequest(req.id, 'decline')}>
                              <XCircle className="h-3.5 w-3.5 mr-1" aria-hidden="true" />Decline
                            </Button>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        )}

        {/* Chat */}
        <TabsContent value="chat" className="mt-4">
          <ChatPanel projectId={id} members={members} />
        </TabsContent>
      </Tabs>

      {/* Extend deadline dialog */}
      <ConfirmDialog
        open={extendOpen}
        onOpenChange={setExtendOpen}
        title="Extend project deadline"
        description="This will push the deadline forward and send a notification to all project members. Are you sure?"
        confirmLabel="Extend deadline"
        variant="default"
        onConfirm={handleExtend}
        loading={loading}
      />

      {/* Remove member dialog */}
      <ConfirmDialog
        open={!!removeTarget}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
        title={`Remove ${removeTargetUser?.name ?? 'member'}?`}
        description={
          hasPendingTasks
            ? `${removeTargetUser?.name} has open tasks that will become unassigned. You'll need to reassign them. This cannot be undone.`
            : `${removeTargetUser?.name} will lose access to this project. This cannot be undone.`
        }
        confirmLabel="Remove member"
        onConfirm={handleRemoveMember}
        loading={loading}
      />

      <CreateTaskModal open={createTaskOpen} onOpenChange={setCreateTaskOpen} projectId={id} members={members} />
    </div>
  )
}
