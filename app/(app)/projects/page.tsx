'use client'

import { useState } from 'react'
import { Plus, FolderKanban, Search, Compass } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { AvatarStack } from '@/components/shared/AvatarStack'
import { EmptyState } from '@/components/shared/EmptyState'
import { CreateProjectModal } from '@/components/projects/CreateProjectModal'
import { JoinProjectModal } from '@/components/projects/JoinProjectModal'
import { useEffect } from 'react'
import { api } from '@/lib/services/api'
import { useAuth } from '@/lib/auth-context'
import type { Project } from '@/lib/mock-data'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

export default function ProjectsPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState<'all' | 'leading' | 'member'>('all')
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [joinOpen, setJoinOpen] = useState(false)

  async function loadProjects() {
    setLoading(true)
    try {
      const res = await api.projects.getProjects(search, tab)
      setProjects(res.data)
    } catch (err) {
      console.error('Failed to load projects:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const handler = setTimeout(() => {
      loadProjects()
    }, 200)
    return () => clearTimeout(handler)
  }, [search, tab])

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-screen-2xl mx-auto">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Projects</h1>
          <p className="text-sm text-muted-foreground">{projects.length} total projects</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setJoinOpen(true)}>
            <Compass className="h-4 w-4 mr-2" aria-hidden="true" />
            Join a project
          </Button>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4 mr-2" aria-hidden="true" />
            Create project
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" aria-hidden="true" />
          <Input
            placeholder="Search projects…"
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search projects"
          />
        </div>
        <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="leading">Leading</TabsTrigger>
            <TabsTrigger value="member">Member</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Grid */}
      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title={search ? 'No projects match your search' : 'No projects yet'}
          description={search ? 'Try a different search term.' : 'Create a new project or ask to join one.'}
          action={!search ? { label: 'Create project', onClick: () => setCreateOpen(true) } : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {projects.map((project) => {
            const members = (project.members || []).map((m: any) => ({
              id: m.userId || m.id,
              name: m.name || m.userName || 'Member',
              username: m.username || 'user',
              role: m.role || 'member',
              totalPoints: 0,
              totalPenalty: 0,
            }))
            const progress = project.taskCount > 0 ? Math.round((project.completedTasks / project.taskCount) * 100) : 0
            const isLeader = project.leaderId === user?.id
            return (
              <Card
                key={project.id}
                className="cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5 active:translate-y-0"
                onClick={() => router.push(`/projects/${project.id}`)}
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && router.push(`/projects/${project.id}`)}
                role="button"
                aria-label={`Open project ${project.title}`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-sm font-semibold leading-snug line-clamp-2">{project.title}</CardTitle>
                    <StatusBadge status={project.status} />
                  </div>
                  {isLeader && (
                    <span className="inline-flex items-center text-[10px] font-semibold text-primary">
                      Leader
                    </span>
                  )}
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-muted-foreground line-clamp-2">{project.description}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Due {project.deadline}</span>
                    <span>{project.completedTasks}/{project.taskCount} tasks</span>
                  </div>
                  <Progress value={progress} className="h-1.5" aria-label={`${progress}% complete`} />
                  <div className="flex items-center justify-between">
                    <AvatarStack users={members} max={4} size="sm" />
                    <span className="text-xs text-muted-foreground">{members.length} members</span>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <CreateProjectModal open={createOpen} onOpenChange={setCreateOpen} />
      <JoinProjectModal open={joinOpen} onOpenChange={setJoinOpen} />
    </div>
  )
}
