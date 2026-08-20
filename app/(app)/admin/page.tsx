'use client'

import { useState } from 'react'
import {
  Users,
  FolderKanban,
  CheckSquare,
  AlertTriangle,
  Trash2,
  UserX,
  ShieldCheck,
  ShieldOff,
  BarChart3,
} from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { ChartCard } from '@/components/shared/ChartCard'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import {
  USERS,
  PROJECTS,
  TASKS,
  ADMIN_STATS,
  CURRENT_USER_ID,
  getInitials,
  getAvatarColor,
  type User,
} from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import Link from 'next/link'

// TODO: API — GET /admin/stats
// TODO: API — PATCH /admin/users/:id  { role, isBanned }
// TODO: API — DELETE /admin/projects/:id
// TODO: API — DELETE /admin/tasks/:id

function StatCard({
  icon: Icon,
  iconClass,
  label,
  value,
}: {
  icon: typeof Users
  iconClass: string
  label: string
  value: string | number
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', iconClass)}>
          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
          <p className="text-xl font-bold leading-tight">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}

import { useEffect } from 'react'
import { api } from '@/lib/services/api'
import { useAuth } from '@/lib/auth-context'
import { Loader2 } from 'lucide-react'

export default function AdminPage() {
  const { user: currentUser } = useAuth()
  const [stats, setStats] = useState<any>(null)
  const [users, setUsers] = useState<User[]>([])
  const [projectsList, setProjectsList] = useState<any[]>([])
  const [tasksList, setTasksList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'project' | 'task'; id: string } | null>(null)
  const [confirmLoading, setConfirmLoading] = useState(false)

  async function loadAdminData() {
    try {
      const statsRes = await api.admin.getStats()
      setStats(statsRes.data)
      const uRes = await api.users.getLeaderboard()
      setUsers(uRes.data)
      const pRes = await api.projects.getProjects('', 'all')
      setProjectsList(pRes.data)
      const tRes = await api.tasks.getTasks()
      setTasksList(tRes.data)
    } catch (err) {
      console.error('Failed to load admin data:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (currentUser?.role === 'admin') {
      loadAdminData()
    } else {
      setLoading(false)
    }
  }, [currentUser])

  // Guard: only admin can view this page
  if (currentUser?.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-10 text-center">
        <ShieldOff className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
        <h2 className="text-lg font-semibold">Access denied</h2>
        <p className="text-sm text-muted-foreground">Only administrators can access this panel.</p>
        <Link href="/dashboard" className={cn(buttonVariants({ variant: 'outline' }))}>Back to dashboard</Link>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  async function toggleRole(userId: string, currentRole: string) {
    const newRole = currentRole === 'admin' ? 'member' : 'admin'
    try {
      await api.admin.updateUserRole(userId, newRole)
      toast.success(`User role updated to ${newRole}.`)
      loadAdminData()
    } catch (err: any) {
      toast.error(err.message || 'Failed to update user role.')
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setConfirmLoading(true)
    try {
      if (deleteTarget.type === 'project') {
        await api.admin.deleteProject(deleteTarget.id)
      } else {
        await api.admin.deleteTask(deleteTarget.id)
      }
      toast.success(`${deleteTarget.type === 'project' ? 'Project' : 'Task'} deleted.`)
      loadAdminData()
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete item.')
    } finally {
      setConfirmLoading(false)
      setDeleteTarget(null)
    }
  }

  const deleteTargetName =
    deleteTarget?.type === 'project'
      ? projectsList.find((p) => p.id === deleteTarget.id)?.title
      : tasksList.find((t) => t.id === deleteTarget?.id)?.title

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-screen-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground shrink-0">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <p className="text-sm text-muted-foreground">Manage users, projects, and view system health.</p>
        </div>
      </div>

      {/* Stat cards */}
      <section aria-label="System overview">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard icon={Users} iconClass="bg-info text-info-foreground" label="Total users" value={ADMIN_STATS.totalUsers} />
          <StatCard icon={FolderKanban} iconClass="bg-accent text-accent-foreground" label="Total projects" value={ADMIN_STATS.totalProjects} />
          <StatCard icon={CheckSquare} iconClass="bg-success text-success-foreground" label="Total tasks" value={ADMIN_STATS.totalTasks} />
          <StatCard icon={AlertTriangle} iconClass="bg-destructive/10 text-destructive" label="Overdue tasks" value={ADMIN_STATS.overdueTasks} />
        </div>
      </section>

      {/* Charts */}
      <section aria-label="Analytics" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="User growth">
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={ADMIN_STATS.userGrowth} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Line type="monotone" dataKey="users" stroke="var(--color-primary)" strokeWidth={2} dot={false} name="Users" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Task completion">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={ADMIN_STATS.taskCompletion} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="completed" fill="var(--color-chart-2)" radius={[4, 4, 0, 0]} name="Completed" />
              <Bar dataKey="total" fill="var(--color-primary)" radius={[4, 4, 0, 0]} name="Total" opacity={0.4} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>

      {/* Management tabs */}
      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">Users ({users.length})</TabsTrigger>
          <TabsTrigger value="projects">Projects ({projectsList.length})</TabsTrigger>
          <TabsTrigger value="tasks">Tasks ({tasksList.length})</TabsTrigger>
        </TabsList>

        {/* Users */}
        <TabsContent value="users" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm" aria-label="Users table">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">User</th>
                      <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Email</th>
                      <th className="text-center px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Role</th>
                      <th className="text-center px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Points</th>
                      <th className="text-right px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <span className="relative shrink-0">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className={cn('text-xs font-semibold', getAvatarColor(user.id))}>
                                  {getInitials(user.name)}
                                </AvatarFallback>
                              </Avatar>
                              {user.isOnline && (
                                <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-1 ring-card" />
                              )}
                            </span>
                            <div>
                              <p className="font-medium text-sm">{user.name}</p>
                              <p className="text-xs text-muted-foreground">@{user.username}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">{user.email}</td>
                        <td className="px-4 py-3 text-center">
                          <Badge
                            variant={user.role === 'admin' ? 'destructive' : 'secondary'}
                            className="text-xs"
                          >
                            {user.role}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-center font-semibold text-sm">{user.totalPoints}</td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 text-xs"
                            onClick={() => toggleRole(user.id, user.role)}
                            aria-label={`${user.role === 'admin' ? 'Revoke admin from' : 'Make admin'} ${user.name}`}
                          >
                            {user.role === 'admin' ? (
                              <>
                                <ShieldOff className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
                                Revoke admin
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
                                Make admin
                              </>
                            )}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Projects */}
        <TabsContent value="projects" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm" aria-label="Projects table">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Project</th>
                      <th className="text-center px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Status</th>
                      <th className="text-center px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Progress</th>
                      <th className="text-right px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {projectsList.map((project) => {
                      const progress =
                        project.taskCount > 0
                          ? Math.round((project.completedTasks / project.taskCount) * 100)
                          : 0
                      return (
                        <tr key={project.id} className="hover:bg-muted/20 transition-colors">
                          <td className="px-4 py-3">
                            <Link
                              href={`/projects/${project.id}`}
                              className="font-medium hover:underline"
                            >
                              {project.title}
                            </Link>
                            <p className="text-xs text-muted-foreground">Due {project.deadline}</p>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <StatusBadge status={project.status} />
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2 justify-center">
                              <Progress value={progress} className="h-1.5 w-20" aria-label={`${progress}%`} />
                              <span className="text-xs text-muted-foreground shrink-0">{progress}%</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-destructive hover:text-destructive hover:bg-destructive/10 text-xs"
                              onClick={() => setDeleteTarget({ type: 'project', id: project.id })}
                              aria-label={`Delete project ${project.title}`}
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
                              Delete
                            </Button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tasks */}
        <TabsContent value="tasks" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm" aria-label="Tasks table">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Task</th>
                      <th className="text-center px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Status</th>
                      <th className="text-center px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Deadline</th>
                      <th className="text-center px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Points</th>
                      <th className="text-right px-4 py-3 font-semibold text-xs uppercase tracking-wide text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {tasksList.map((task) => {
                      return (
                        <tr key={task.id} className="hover:bg-muted/20 transition-colors">
                          <td className="px-4 py-3">
                            <Link
                              href={`/tasks/${task.id}`}
                              className="font-medium hover:underline"
                            >
                              {task.title}
                            </Link>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <StatusBadge status={task.status} />
                          </td>
                          <td className="px-4 py-3 text-center text-muted-foreground text-xs">
                            {task.deadline}
                          </td>
                          <td className="px-4 py-3 text-center font-semibold text-sm">
                            {task.points}
                            {task.penalty > 0 && (
                              <span className="text-destructive text-xs ml-1">(-{task.penalty})</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-destructive hover:text-destructive hover:bg-destructive/10 text-xs"
                              onClick={() => setDeleteTarget({ type: 'task', id: task.id })}
                              aria-label={`Delete task ${task.title}`}
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
                              Delete
                            </Button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Delete confirm dialog */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.type ?? 'item'}?`}
        description={`"${deleteTargetName}" will be permanently deleted and cannot be recovered. All associated data will also be removed.`}
        confirmLabel={`Delete ${deleteTarget?.type ?? 'item'}`}
        onConfirm={handleDelete}
        loading={confirmLoading}
      />
    </div>
  )
}
