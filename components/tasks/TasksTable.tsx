'use client'

import { useRouter } from 'next/navigation'
import { Plus, Star, AlertTriangle, CheckSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { DataTable, Column } from '@/components/shared/DataTable'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { EmptyState } from '@/components/shared/EmptyState'
import { getUser, getInitials, getAvatarColor, type Task } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

const STATUS_OPTIONS = [
  { label: 'To Do', value: 'To Do' },
  { label: 'In Progress', value: 'In Progress' },
  { label: 'Submitted', value: 'Submitted' },
  { label: 'Completed', value: 'Completed' },
  { label: 'Overdue', value: 'Overdue' },
]

interface TasksTableProps {
  tasks: Task[]
  projectId?: string
  isLeader?: boolean
  onCreateTask?: () => void
  isLoading?: boolean
}

export function TasksTable({ tasks, projectId, isLeader, onCreateTask, isLoading }: TasksTableProps) {
  const router = useRouter()

  const columns: Column<Task>[] = [
    {
      key: 'title',
      header: 'Title',
      sortable: true,
      render: (task) => (
        <div>
          <p className="text-sm font-medium line-clamp-1">{task.title}</p>
          <p className="text-xs text-muted-foreground">{task.deadline}</p>
        </div>
      ),
    },
    {
      key: 'assignee',
      header: 'Assignee',
      render: (task) => {
        const user = getUser(task.assigneeId)
        if (!user) return <span className="text-xs text-muted-foreground">Unassigned</span>
        return (
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarFallback className={cn('text-[10px] font-semibold', getAvatarColor(user.id))}>
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs hidden sm:inline">{user.name}</span>
          </div>
        )
      },
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (task) => <StatusBadge status={task.status} />,
    },
    {
      key: 'points',
      header: 'Points',
      render: (task) => (
        <div className="flex items-center gap-1 text-xs font-medium">
          <Star className="h-3 w-3 text-amber-500" aria-hidden="true" />
          <span>{task.points}</span>
          {task.penalty > 0 && (
            <span className="text-destructive flex items-center gap-0.5 ml-1">
              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
              -{task.penalty}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'assignment',
      header: 'Assignment',
      render: (task) => (
        <span className={cn(
          'text-xs font-medium',
          task.assignmentStatus === 'accepted' ? 'text-success-foreground' :
          task.assignmentStatus === 'declined' ? 'text-destructive' :
          'text-warning-foreground'
        )}>
          {task.assignmentStatus === 'accepted' ? 'Accepted' : task.assignmentStatus === 'declined' ? 'Declined' : 'Pending'}
        </span>
      ),
    },
  ]

  return (
    <DataTable<Task>
      data={tasks}
      columns={columns}
      filterOptions={STATUS_OPTIONS}
      searchPlaceholder="Search tasks…"
      getRowKey={(t) => t.id}
      isLoading={isLoading}
      onRowClick={(task) => router.push(`/tasks/${task.id}`)}
      emptyState={
        <EmptyState
          icon={CheckSquare}
          title="No tasks yet"
          description={isLeader ? 'Create the first task for this project.' : 'The project leader hasn\'t added tasks yet.'}
          action={isLeader && onCreateTask ? { label: 'Create task', onClick: onCreateTask } : undefined}
        />
      }
      actions={
        isLeader && onCreateTask ? (
          <Button size="sm" onClick={onCreateTask}>
            <Plus className="h-4 w-4 mr-2" aria-hidden="true" />
            Add task
          </Button>
        ) : undefined
      }
    />
  )
}
