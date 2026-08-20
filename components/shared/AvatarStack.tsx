import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import { getInitials, getAvatarColor, type User } from '@/lib/mock-data'

interface AvatarStackProps {
  users: Pick<User, 'id' | 'name'>[]
  max?: number
  size?: 'sm' | 'md'
}

export function AvatarStack({ users, max = 4, size = 'sm' }: AvatarStackProps) {
  const visible = users.slice(0, max)
  const overflow = users.length - max

  const sizeClass = size === 'sm' ? 'h-6 w-6 text-[10px]' : 'h-8 w-8 text-xs'
  const borderClass = 'ring-2 ring-background'

  return (
    <div className="flex items-center" role="group" aria-label={`${users.length} members`}>
      {visible.map((user, i) => (
        <Avatar
          key={user.id}
          className={cn(sizeClass, borderClass, i > 0 && '-ml-2')}
          title={user.name}
        >
          <AvatarFallback className={cn('text-[10px] font-semibold', getAvatarColor(user.id))}>
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
      ))}
      {overflow > 0 && (
        <span
          className={cn(
            'flex items-center justify-center rounded-full bg-muted text-muted-foreground font-semibold -ml-2 ring-2 ring-background',
            sizeClass
          )}
          aria-label={`${overflow} more members`}
        >
          +{overflow}
        </span>
      )}
    </div>
  )
}
