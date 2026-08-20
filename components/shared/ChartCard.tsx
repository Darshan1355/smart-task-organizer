import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SkeletonChart } from './Skeletons'

interface ChartCardProps {
  title: string
  isLoading?: boolean
  isEmpty?: boolean
  emptyMessage?: string
  children: React.ReactNode
  className?: string
}

export function ChartCard({ title, isLoading, isEmpty, emptyMessage, children, className }: ChartCardProps) {
  if (isLoading) return <SkeletonChart />

  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isEmpty ? (
          <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
            {emptyMessage ?? 'No data yet'}
          </div>
        ) : (
          children
        )}
      </CardContent>
    </Card>
  )
}
