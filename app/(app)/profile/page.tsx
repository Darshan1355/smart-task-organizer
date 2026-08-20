'use client'

import { useState } from 'react'
import {
  Star,
  AlertTriangle,
  Trophy,
  FolderKanban,
  CheckSquare,
  TrendingUp,
  Edit2,
  Save,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChartCard } from '@/components/shared/ChartCard'
import { StatusBadge } from '@/components/shared/StatusBadge'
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
import { useEffect } from 'react'
import { api } from '@/lib/services/api'
import { useAuth } from '@/lib/auth-context'
import type { User, PointHistory } from '@/lib/mock-data'
import { getInitials, getAvatarColor } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import Link from 'next/link'
import { Loader2 } from 'lucide-react'

const RANK_THRESHOLDS = [
  { label: 'Starter', min: 0, max: 99, color: 'bg-slate-100 text-slate-700' },
  { label: 'Contributor', min: 100, max: 249, color: 'bg-sky-100 text-sky-700' },
  { label: 'Achiever', min: 250, max: 499, color: 'bg-indigo-100 text-indigo-700' },
  { label: 'Expert', min: 500, max: 999, color: 'bg-purple-100 text-purple-700' },
  { label: 'Legend', min: 1000, max: Infinity, color: 'bg-amber-100 text-amber-700' },
]

function getRank(points: number) {
  return (
    RANK_THRESHOLDS.find((r) => points >= r.min && points <= r.max) ?? RANK_THRESHOLDS[0]
  )
}

function StatCard({
  icon: Icon,
  iconClass,
  label,
  value,
  sub,
}: {
  icon: typeof Star
  iconClass: string
  label: string
  value: string | number
  sub?: string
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
          {sub && <p className="text-[11px] text-muted-foreground">{sub}</p>}
        </div>
      </CardContent>
    </Card>
  )
}

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const [profileUser, setProfileUser] = useState<User | null>(user)
  const [pointHistory, setPointHistory] = useState<PointHistory[]>([])
  const [leaderboard, setLeaderboard] = useState<User[]>([])
  const [myTasks, setMyTasks] = useState<any[]>([])
  const [myProjects, setMyProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [username, setUsername] = useState(user?.username || '')
  const [email, setEmail] = useState(user?.email || '')
  const [saving, setSaving] = useState(false)

  async function loadProfile() {
    if (!user) return
    try {
      const pRes = await api.users.getProfile(user.id)
      const lRes = await api.users.getLeaderboard()
      const tRes = await api.tasks.getTasks()
      const prRes = await api.projects.getProjects()
      setProfileUser(pRes.data.user)
      setPointHistory(pRes.data.pointHistory)
      setLeaderboard(lRes.data)
      setMyTasks(tRes.data)
      setMyProjects(prRes.data)
      setName(pRes.data.user.name)
      setUsername(pRes.data.user.username)
      setEmail(pRes.data.user.email || '')
    } catch (err) {
      console.error('Failed to load profile:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProfile()
  }, [user])

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const currentUser = profileUser || user
  if (!currentUser) return null

  const rank = getRank(currentUser.totalPoints || 0)
  const leaderboardRank = leaderboard.findIndex((u) => u.id === currentUser.id) + 1 || 1
  const completedTasks = myTasks.filter((t) => t.status === 'Completed').length
  const sortedUsers = leaderboard

  const taskBreakdown = ['To Do', 'In Progress', 'Submitted', 'Completed', 'Overdue'].map(
    (s) => ({
      status: s,
      count: myTasks.filter((t) => t.status === s).length,
    })
  )

  async function handleSave() {
    if (!currentUser) return
    setSaving(true)
    try {
      const res = await api.users.updateProfile(currentUser.id, { name, username, email })
      setProfileUser(res.data)
      toast.success('Profile updated successfully.')
      refreshUser()
      setEditing(false)
    } catch (err: any) {
      toast.error(err.message || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl mx-auto">
      {/* Profile header card */}
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="relative shrink-0">
              <Avatar className="h-20 w-20">
                <AvatarFallback
                  className={cn(
                    'text-2xl font-bold',
                    getAvatarColor(currentUser.id)
                  )}
                >
                  {getInitials(currentUser.name)}
                </AvatarFallback>
              </Avatar>
              {currentUser.isOnline && (
                <span className="absolute bottom-1 right-1 h-4 w-4 rounded-full bg-emerald-500 ring-2 ring-card" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              {editing ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="name" className="text-xs">Full name</Label>
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="username" className="text-xs">Username</Label>
                      <Input
                        id="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="space-y-1 sm:col-span-2">
                      <Label htmlFor="email" className="text-xs">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="h-8 text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleSave} disabled={saving}>
                      <Save className="h-4 w-4 mr-1.5" aria-hidden="true" />
                      {saving ? 'Saving…' : 'Save changes'}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h1 className="text-xl font-bold">{currentUser.name}</h1>
                    <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', rank.color)}>
                      {rank.label}
                    </span>
                    {currentUser.role === 'admin' && (
                      <Badge variant="destructive" className="text-xs">Admin</Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">@{currentUser.username}</p>
                  <p className="text-sm text-muted-foreground">{currentUser.email}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Member since {new Date(currentUser.joinedAt).toLocaleDateString([], { year: 'numeric', month: 'long' })}
                  </p>
                </>
              )}
            </div>

            {!editing && (
              <Button variant="outline" size="sm" className="shrink-0" onClick={() => setEditing(true)}>
                <Edit2 className="h-4 w-4 mr-1.5" aria-hidden="true" />
                Edit profile
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Stats row */}
      <section aria-label="User statistics">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard
            icon={Star}
            iconClass="bg-success text-success-foreground"
            label="Total points"
            value={currentUser.totalPoints}
          />
          <StatCard
            icon={AlertTriangle}
            iconClass="bg-destructive/10 text-destructive"
            label="Penalties"
            value={currentUser.totalPenalty}
            sub="deducted"
          />
          <StatCard
            icon={Trophy}
            iconClass="bg-warning text-warning-foreground"
            label="Leaderboard rank"
            value={`#${leaderboardRank}`}
          />
          <StatCard
            icon={CheckSquare}
            iconClass="bg-info text-info-foreground"
            label="Tasks done"
            value={completedTasks}
            sub={`of ${myTasks.length} total`}
          />
        </div>
      </section>

      {/* Tabs */}
      <Tabs defaultValue="activity">
        <TabsList>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="projects">Projects ({myProjects.length})</TabsTrigger>
          <TabsTrigger value="tasks">Tasks ({myTasks.length})</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
        </TabsList>

        {/* Activity */}
        <TabsContent value="activity" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard title="Points over time">
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={pointHistory} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Line
                    type="monotone"
                    dataKey="points"
                    stroke="var(--color-primary)"
                    strokeWidth={2}
                    dot={false}
                    name="Points"
                  />
                  <Line
                    type="monotone"
                    dataKey="penalty"
                    stroke="var(--color-destructive)"
                    strokeWidth={2}
                    dot={false}
                    name="Penalty"
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Task breakdown">
              <ResponsiveContainer width="100%" height={180}>
                <BarChart
                  data={taskBreakdown}
                  margin={{ top: 4, right: 8, bottom: 0, left: -20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="status" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Bar dataKey="count" fill="var(--color-primary)" radius={[4, 4, 0, 0]} name="Tasks" />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </TabsContent>

        {/* Projects */}
        <TabsContent value="projects" className="mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {myProjects.map((p) => {
              const progress = p.taskCount > 0 ? Math.round((p.completedTasks / p.taskCount) * 100) : 0
              return (
                <Link key={p.id} href={`/projects/${p.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-sm text-balance leading-snug">{p.title}</p>
                        <StatusBadge status={p.status} />
                      </div>
                      <p className="text-xs text-muted-foreground">Due {p.deadline}</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: `${progress}%` }} />
                        </div>
                        <span className="text-xs text-muted-foreground shrink-0">{progress}%</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        </TabsContent>

        {/* Tasks */}
        <TabsContent value="tasks" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <ul className="divide-y divide-border">
                {myTasks.map((task) => {
                  const daysLeft = Math.ceil(
                    (new Date(task.deadline).getTime() - Date.now()) / 86400000
                  )
                  return (
                    <li key={task.id}>
                      <Link
                        href={`/tasks/${task.id}`}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-muted/20 transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{task.title}</p>
                        </div>
                        <StatusBadge status={task.status} />
                        <span
                          className={cn(
                            'text-xs shrink-0',
                            daysLeft < 0
                              ? 'text-destructive'
                              : daysLeft <= 3
                              ? 'text-warning-foreground'
                              : 'text-muted-foreground'
                          )}
                        >
                          {daysLeft < 0 ? 'Overdue' : `${daysLeft}d`}
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Leaderboard */}
        <TabsContent value="leaderboard" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Team Leaderboard</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ul className="divide-y divide-border">
                {sortedUsers.map((u, idx) => {
                  const userRank = getRank(u.totalPoints)
                  const isMe = u.id === currentUser.id
                  return (
                    <li
                      key={u.id}
                      className={cn(
                        'flex items-center gap-3 px-4 py-3',
                        isMe && 'bg-accent/20'
                      )}
                    >
                      <span
                        className={cn(
                          'text-sm font-bold w-6 shrink-0 text-center',
                          idx === 0
                            ? 'text-amber-500'
                            : idx === 1
                            ? 'text-zinc-400'
                            : idx === 2
                            ? 'text-amber-700'
                            : 'text-muted-foreground'
                        )}
                      >
                        {idx + 1}
                      </span>
                      <Avatar className="h-8 w-8 shrink-0">
                        <AvatarFallback
                          className={cn('text-xs font-semibold', getAvatarColor(u.id))}
                        >
                          {getInitials(u.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className={cn('text-sm font-medium', isMe && 'font-semibold')}>
                          {u.name} {isMe && <span className="text-primary">(you)</span>}
                        </p>
                        <span
                          className={cn(
                            'text-[10px] font-semibold rounded-full px-1.5 py-0.5',
                            userRank.color
                          )}
                        >
                          {userRank.label}
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold text-primary">{u.totalPoints} pts</p>
                        {u.totalPenalty > 0 && (
                          <p className="text-[11px] text-destructive">-{u.totalPenalty}</p>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
