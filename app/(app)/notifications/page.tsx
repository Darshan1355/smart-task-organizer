'use client'

import { useState } from 'react'
import { Bell, CheckCheck, Star, AlertTriangle, FolderKanban, CheckSquare, Clock, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { EmptyState } from '@/components/shared/EmptyState'
import { cn } from '@/lib/utils'
import { NOTIFICATIONS, CURRENT_USER_ID, type Notification } from '@/lib/mock-data'
import { useRouter } from 'next/navigation'

// TODO: API — GET /notifications?userId=me
// TODO: API — PATCH /notifications/:id/read
// TODO: API — POST /notifications/read-all

const TYPE_ICONS: Record<Notification['type'], typeof Bell> = {
  task: CheckSquare,
  project: FolderKanban,
  request: Bell,
  deadline: Clock,
  admin: Zap,
  points: Star,
}

const TYPE_COLORS: Record<Notification['type'], string> = {
  task: 'bg-info text-info-foreground',
  project: 'bg-accent text-accent-foreground',
  request: 'bg-secondary text-secondary-foreground',
  deadline: 'bg-warning text-warning-foreground',
  admin: 'bg-primary/10 text-primary',
  points: 'bg-success text-success-foreground',
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString([], { month: 'short', day: 'numeric' })
}

import { useEffect } from 'react'
import { api } from '@/lib/services/api'
import { Loader2 } from 'lucide-react'

export default function NotificationsPage() {
  const router = useRouter()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  async function loadNotifications() {
    try {
      const res = await api.notifications.getNotifications(50)
      setNotifications(res.data)
    } catch (err) {
      console.error('Failed to load notifications:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  const unreadCount = notifications.filter((n) => !n.isRead).length

  async function markRead(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    )
    try {
      await api.notifications.markAsRead(id)
    } catch {
      // Ignore
    }
  }

  async function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
    try {
      await api.notifications.markAllAsRead()
    } catch {
      // Ignore
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  function handleClick(notif: Notification) {
    markRead(notif.id)
    if (notif.linkTo) router.push(notif.linkTo)
  }

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-sm text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4 mr-2" aria-hidden="true" />
            Mark all as read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="You are all caught up! Notifications about your tasks, projects, and requests will appear here."
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <ul className="divide-y divide-border">
              {notifications.map((notif) => {
                const Icon = TYPE_ICONS[notif.type] ?? Bell
                const iconClass = TYPE_COLORS[notif.type] ?? 'bg-muted text-muted-foreground'
                return (
                  <li
                    key={notif.id}
                    className={cn(
                      'flex items-start gap-3.5 px-4 py-3.5 cursor-pointer hover:bg-muted/20 transition-colors',
                      !notif.isRead && 'bg-accent/20'
                    )}
                    onClick={() => handleClick(notif)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && handleClick(notif)}
                    aria-label={`${notif.title}. ${notif.isRead ? 'Read' : 'Unread'}`}
                  >
                    {/* Icon */}
                    <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', iconClass)}>
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={cn('text-sm font-medium', !notif.isRead && 'font-semibold')}>
                          {notif.title}
                        </p>
                        <span className="text-[11px] text-muted-foreground shrink-0">
                          {timeAgo(notif.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5 leading-relaxed">
                        {notif.body}
                      </p>
                    </div>

                    {/* Unread dot */}
                    {!notif.isRead && (
                      <div
                        className="h-2 w-2 rounded-full bg-primary shrink-0 mt-1.5"
                        aria-label="Unread"
                      />
                    )}
                  </li>
                )
              })}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
