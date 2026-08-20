'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  MessageSquare,
  User,
  ShieldCheck,
  Inbox,
  X,
  Zap,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useAuth } from '@/lib/auth-context'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/projects', label: 'My Projects', icon: FolderKanban },
  { href: '/tasks', label: 'My Tasks', icon: CheckSquare },
  { href: '/requests', label: 'Requests', icon: Inbox },
  { href: '/chat', label: 'Chat', icon: MessageSquare },
  { href: '/profile', label: 'Profile', icon: User },
]

const ADMIN_ITEMS = [
  { href: '/admin', label: 'Admin Dashboard', icon: ShieldCheck },
]

interface AppSidebarProps {
  collapsed?: boolean
  onClose?: () => void
  isMobile?: boolean
}

export function AppSidebar({ collapsed = false, onClose, isMobile }: AppSidebarProps) {
  const pathname = usePathname()
  const { user } = useAuth()

  function isActive(href: string) {
    if (href === '/dashboard') return pathname === '/dashboard'
    return pathname.startsWith(href)
  }

  return (
    <nav
      className={cn(
        'flex flex-col h-full bg-sidebar border-r border-sidebar-border transition-all duration-200',
        collapsed && !isMobile ? 'w-16' : 'w-60'
      )}
      aria-label="Main navigation"
    >
      {/* Logo */}
      <div className={cn('flex items-center gap-2.5 px-4 py-4 border-b border-sidebar-border', collapsed && !isMobile && 'px-3 justify-center')}>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary">
          <Zap className="h-4 w-4 text-primary-foreground" aria-hidden="true" />
        </div>
        {(!collapsed || isMobile) && (
          <span className="text-sm font-bold text-sidebar-foreground tracking-tight">
            Smart Tasks
          </span>
        )}
        {isMobile && (
          <Button variant="ghost" size="icon" className="ml-auto h-7 w-7" onClick={onClose} aria-label="Close menu">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Main nav */}
      <div className="flex-1 overflow-y-auto py-3 px-2">
        <ul className="space-y-0.5" role="list">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring',
                  isActive(href)
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
                  collapsed && !isMobile && 'justify-center px-2'
                )}
                aria-current={isActive(href) ? 'page' : undefined}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                {(!collapsed || isMobile) && <span>{label}</span>}
              </Link>
            </li>
          ))}
        </ul>

        {user?.role === 'admin' && (
          <>
            <Separator className="my-3 bg-sidebar-border" />
            <p className={cn('px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground', collapsed && !isMobile && 'hidden')}>
              Admin
            </p>
            <ul className="space-y-0.5" role="list">
              {ADMIN_ITEMS.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onClose}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring',
                      isActive(href)
                        ? 'bg-primary/15 text-primary'
                        : 'text-sidebar-foreground hover:bg-primary/10 hover:text-primary',
                      collapsed && !isMobile && 'justify-center px-2'
                    )}
                    aria-current={isActive(href) ? 'page' : undefined}
                  >
                    <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                    {(!collapsed || isMobile) && <span>{label}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </nav>
  )
}
