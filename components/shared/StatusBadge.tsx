import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { ProjectStatus, TaskStatus } from '@/lib/mock-data'

type Status = ProjectStatus | TaskStatus

const STATUS_STYLES: Record<Status, string> = {
  'Not Started': 'bg-secondary text-secondary-foreground border-border',
  'In Progress': 'bg-info text-info-foreground border-transparent',
  'Completed': 'bg-success text-success-foreground border-transparent',
  'Overdue': 'bg-destructive/10 text-destructive border-transparent',
  'To Do': 'bg-secondary text-secondary-foreground border-border',
  'Submitted': 'bg-warning text-warning-foreground border-transparent',
}

interface StatusBadgeProps {
  status: Status
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn('text-xs font-medium whitespace-nowrap', STATUS_STYLES[status] ?? 'bg-muted text-muted-foreground', className)}
    >
      {status}
    </Badge>
  )
}
