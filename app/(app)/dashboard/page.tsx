'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, Star, AlertTriangle, FolderKanban, CheckSquare, Clock, Plus, ArrowRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button, buttonVariants } from '@/components/ui/button'
import { ChartCard } from '@/components/shared/ChartCard'
import { SkeletonCard, SkeletonChart } from '@/components/shared/Skeletons'
import {
  LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { api } from '@/lib/services/api'
import { useAuth } from '@/lib/auth-context'
import type { User, Project, Task, Notification, PointHistory } from '@/lib/mock-data'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

function StatCard({
  title, value, sub, icon: Icon, iconClass,
}: { title: string; value: string | number; sub?: string; icon: typeof TrendingUp; iconClass: string }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg', iconClass)}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
          <p className="text-2xl font-bold leading-tight">{value}</p>
          {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
        </div>
      </CardContent>
    </Card>
  )
}

const TASK_COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#94a3b8']
const TASK_STATUS_KEYS = ['To Do', 'In Progress', 'Submitted', 'Completed', 'Overdue']

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function DashboardPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState<{
    user: User
    projects: Project[]
    tasks: Task[]
    upcomingDeadlines: Task[]
    recentNotifications: Notification[]
    pointHistory: PointHistory[]
  } | null>(null)

  useEffect(() => {
    async function loadSummary() {
      try {
        const res = await api.dashboard.getSummary()
        setSummary(res.data)
      } catch (err) {
        console.error('Failed to load dashboard summary:', err)
      } finally {
        setLoading(false)
      }
    }
    loadSummary()
  }, [])

  const currentUser = summary?.user || user
  const myTasks = summary?.tasks || []
  const myProjects = summary?.projects || []
  const upcoming = summary?.upcomingDeadlines || []
  const recentNotifs = summary?.recentNotifications || []
  const pointHistory = summary?.pointHistory || []

  const activeTasks = myTasks.filter((t) => t.status === 'In Progress' || t.status === 'To Do')
  const overdueTasks = myTasks.filter((t) => t.status === 'Overdue')

  const taskStatusData = TASK_STATUS_KEYS.map((key) => ({
    name: key,
    value: myTasks.filter((t) => t.status === key).length,
  })).filter((d) => d.value > 0)

  const isEmpty = !loading && myProjects.length === 0

  if (loading) {
    return (
      <div className="p-6 space-y-6 max-w-screen-2xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SkeletonChart /><SkeletonChart />
        </div>
      </div>
    )
  }

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-10 text-center gap-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <FolderKanban className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-xl font-semibold">Welcome to Smart Task Organizer!</h2>
          <p className="text-sm text-muted-foreground mt-1">Create or join your first project to get started.</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => router.push('/projects')}><Plus className="h-4 w-4 mr-2" />Create a project</Button>
          <Button variant="outline" onClick={() => router.push('/projects')}>Browse projects</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-screen-2xl mx-auto">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Welcome back, {currentUser?.name ? currentUser.name.split(' ')[0] : 'User'}.</p>
      </div>

      {/* Stat cards */}
      <section aria-label="Summary statistics">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          <StatCard title="Total Points" value={currentUser?.totalPoints ?? 0} sub="earned on-time" icon={Star} iconClass="bg-success text-success-foreground" />
          <StatCard title="Penalties" value={currentUser?.totalPenalty ?? 0} sub="points deducted" icon={AlertTriangle} iconClass="bg-destructive/10 text-destructive" />
          <StatCard title="Active Projects" value={myProjects.filter((p) => p.status === 'In Progress').length} icon={FolderKanban} iconClass="bg-info text-info-foreground" />
          <StatCard title="Active Tasks" value={activeTasks.length} icon={CheckSquare} iconClass="bg-accent text-accent-foreground" />
          <StatCard title="Overdue" value={overdueTasks.length} sub="tasks past deadline" icon={AlertTriangle} iconClass="bg-warning text-warning-foreground" />
        </div>
      </section>

      {/* Charts */}
      <section aria-label="Charts" className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <ChartCard title="Points over time" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={pointHistory} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Line type="monotone" dataKey="points" stroke="var(--color-primary)" strokeWidth={2} dot={false} name="Points" />
              <Line type="monotone" dataKey="penalty" stroke="var(--color-destructive)" strokeWidth={2} dot={false} name="Penalty" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Task status breakdown">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={taskStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                {taskStatusData.map((_, i) => (
                  <Cell key={i} fill={TASK_COLORS[i % TASK_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Upcoming deadlines */}
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">Upcoming Deadlines</CardTitle>
            <Link href="/tasks" className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'h-7 text-xs gap-1')}>
              View all <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {upcoming.length === 0 ? (
              <p className="px-4 pb-4 text-sm text-muted-foreground">No upcoming deadlines.</p>
            ) : (
              <ul className="divide-y divide-border">
                {upcoming.map((task) => {
                  const daysLeft = Math.ceil((new Date(task.deadline).getTime() - Date.now()) / 86400000)
                  return (
                    <li key={task.id} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 cursor-pointer transition-colors" onClick={() => router.push(`/tasks/${task.id}`)}>
                      <Clock className={cn('h-4 w-4 shrink-0', daysLeft <= 3 ? 'text-destructive' : 'text-muted-foreground')} aria-hidden="true" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{task.title}</p>
                        <p className="text-xs text-muted-foreground">{task.deadline}</p>
                      </div>
                      <span className={cn('text-xs font-semibold shrink-0', daysLeft <= 3 ? 'text-destructive' : daysLeft <= 7 ? 'text-warning-foreground' : 'text-muted-foreground')}>
                        {daysLeft}d left
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">Recent Activity</CardTitle>
            <Link href="/notifications" className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'h-7 text-xs gap-1')}>
              View all <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {recentNotifs.length === 0 ? (
              <p className="px-4 pb-4 text-sm text-muted-foreground">No recent activity.</p>
            ) : (
              <ul className="divide-y divide-border">
                {recentNotifs.map((n) => (
                  <li key={n.id} className={cn('px-4 py-3 hover:bg-muted/30 cursor-pointer transition-colors', !n.isRead && 'bg-accent/20')}>
                    <p className="text-sm font-medium">{n.title}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1">{n.body}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{timeAgo(n.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
