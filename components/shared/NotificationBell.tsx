'use client'

import { useState } from 'react'
import { Bell, Check, CheckCheck, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { NOTIFICATIONS, type Notification } from '@/lib/mock-data'
import { useRouter } from 'next/navigation'

const TYPE_ICONS: Record<Notification['type'], string> = {
  task: 'bg-info text-info-foreground',
  project: 'bg-accent text-accent-foreground',
  request: 'bg-warning text-warning-foreground',
  deadline: 'bg-destructive/15 text-destructive',
  admin: 'bg-muted text-muted-foreground',
  points: 'bg-success text-success-foreground',
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

import { useEffect } from 'react'
import { api } from '@/lib/services/api'

export function NotificationBell() {
  const router = useRouter()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [open, setOpen] = useState(false)

  async function fetchNotifications() {
    try {
      const res = await api.notifications.getNotifications(10)
      setNotifications(res.data)
    } catch {
      // Ignore notification fetch errors silently
    }
  }

  useEffect(() => {
    fetchNotifications()
  }, [open])

  const unread = notifications.filter((n) => !n.isRead)
  const recent = notifications.slice(0, 5)

  async function markRead(id: string) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)))
    try {
      await api.notifications.markAsRead(id)
    } catch {
      // Ignore error
    }
  }

  async function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
    try {
      await api.notifications.markAllAsRead()
    } catch {
      // Ignore error
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`Notifications — ${unread.length} unread`}
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unread.length > 0 && (
          <span
            className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white"
            aria-hidden="true"
          >
            {unread.length}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h3 className="text-sm font-semibold">Notifications</h3>
          {unread.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs gap-1 text-muted-foreground"
              onClick={markAllRead}
            >
              <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Mark all read
            </Button>
          )}
        </div>
        <ul className="divide-y divide-border max-h-72 overflow-y-auto" aria-live="polite">
          {recent.map((n) => (
            <li
              key={n.id}
              className={cn(
                'px-4 py-3 flex gap-3 cursor-pointer hover:bg-muted/40 transition-colors',
                !n.isRead && 'bg-accent/30'
              )}
              onClick={() => {
                markRead(n.id)
                if (n.linkTo) router.push(n.linkTo)
                setOpen(false)
              }}
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && markRead(n.id)}
              role="button"
              aria-label={n.title}
            >
              <span className={cn('mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold', TYPE_ICONS[n.type])}>
                {n.type === 'task' ? '✓' : n.type === 'points' ? '★' : n.type === 'deadline' ? '⏰' : '!'}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-foreground leading-snug">{n.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-snug line-clamp-2">{n.body}</p>
                <p className="text-[10px] text-muted-foreground mt-1">{timeAgo(n.createdAt)}</p>
              </div>
              {!n.isRead && (
                <button
                  className="mt-1 h-4 w-4 shrink-0 rounded-full bg-primary/20 hover:bg-primary/40 flex items-center justify-center"
                  onClick={(e) => { e.stopPropagation(); markRead(n.id) }}
                  aria-label="Mark as read"
                >
                  <Check className="h-2.5 w-2.5 text-primary" />
                </button>
              )}
            </li>
          ))}
        </ul>
        <Separator />
        <div className="p-2">
          <Button
            variant="ghost"
            className="w-full text-xs justify-between"
            onClick={() => { router.push('/notifications'); setOpen(false) }}
          >
            View all notifications
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
