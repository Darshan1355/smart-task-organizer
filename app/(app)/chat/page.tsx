'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Users, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  MESSAGES,
  PROJECTS,
  USERS,
  CURRENT_USER_ID,
  getUserProjects,
  getInitials,
  getAvatarColor,
  type Message,
} from '@/lib/mock-data'

// TODO: API — GET /chat/channels
// TODO: API — GET /chat/channels/:id/messages
// TODO: API — POST /chat/channels/:id/messages (WebSocket / SSE)

type Channel = {
  id: string
  label: string
  type: 'group' | 'dm'
  projectId?: string
  otherUserId?: string
  lastMessage?: string
  unread?: number
}

function formatTime(isoStr: string) {
  const d = new Date(isoStr)
  const today = new Date()
  const diffDays = Math.floor((today.getTime() - d.getTime()) / 86400000)
  if (diffDays === 0)
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  if (diffDays === 1) return 'Yesterday'
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

function formatDateLabel(isoStr: string) {
  const d = new Date(isoStr)
  const today = new Date()
  const diffDays = Math.floor((today.getTime() - d.getTime()) / 86400000)
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  return d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })
}

function MessageBubble({ msg, isOwn }: { msg: Message; isOwn: boolean }) {
  const sender = USERS.find((u) => u.id === msg.senderId)
  if (!sender) return null
  return (
    <div className={cn('flex gap-2.5', isOwn && 'flex-row-reverse')}>
      {!isOwn && (
        <Avatar className="h-7 w-7 shrink-0 mt-0.5">
          <AvatarFallback className={cn('text-xs font-semibold', getAvatarColor(sender.id))}>
            {getInitials(sender.name)}
          </AvatarFallback>
        </Avatar>
      )}
      <div className={cn('flex flex-col gap-0.5 max-w-[72%]', isOwn && 'items-end')}>
        {!isOwn && (
          <span className="text-xs font-medium text-muted-foreground px-1">{sender.name}</span>
        )}
        <div
          className={cn(
            'rounded-2xl px-3.5 py-2 text-sm leading-relaxed',
            isOwn
              ? 'bg-primary text-primary-foreground rounded-tr-sm'
              : 'bg-secondary text-secondary-foreground rounded-tl-sm'
          )}
        >
          {msg.body}
        </div>
        <span className="text-[10px] text-muted-foreground px-1">
          {formatTime(msg.sentAt)}
        </span>
      </div>
    </div>
  )
}

export default function ChatPage() {
  const myProjects = getUserProjects(CURRENT_USER_ID)
  const otherUsers = USERS.filter((u) => u.id !== CURRENT_USER_ID && u.role !== 'admin')

  // Build channels
  const channels: Channel[] = [
    ...myProjects.map((p) => {
      const msgs = MESSAGES.filter((m) => m.channelId === `${p.id}-group`)
      const last = msgs[msgs.length - 1]
      return {
        id: `${p.id}-group`,
        label: p.title,
        type: 'group' as const,
        projectId: p.id,
        lastMessage: last?.body,
        unread: Math.floor(Math.random() * 3),
      }
    }),
    ...otherUsers.slice(0, 3).map((u) => {
      const msgs = MESSAGES.filter(
        (m) =>
          (m.senderId === CURRENT_USER_ID && m.channelId.includes(u.id)) ||
          (m.senderId === u.id)
      )
      const last = msgs[msgs.length - 1]
      return {
        id: `dm-${u.id}`,
        label: u.name,
        type: 'dm' as const,
        otherUserId: u.id,
        lastMessage: last?.body,
        unread: 0,
      }
    }),
  ]

  const [activeChannelId, setActiveChannelId] = useState(channels[0]?.id ?? '')
  const [allMessages, setAllMessages] = useState<Record<string, Message[]>>(() => {
    const map: Record<string, Message[]> = {}
    for (const ch of channels) {
      if (ch.type === 'group') {
        map[ch.id] = MESSAGES.filter((m) => m.channelId === ch.id)
      } else {
        map[ch.id] = MESSAGES.filter(
          (m) =>
            (m.senderId === CURRENT_USER_ID && m.channelId.includes(ch.otherUserId ?? '')) ||
            (m.senderId === ch.otherUserId)
        )
      }
    }
    return map
  })
  const [draft, setDraft] = useState('')
  const [search, setSearch] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  const activeChannel = channels.find((c) => c.id === activeChannelId)
  const messages = allMessages[activeChannelId] ?? []

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, activeChannelId])

  function handleSend() {
    if (!draft.trim()) return
    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      channelId: activeChannelId,
      senderId: CURRENT_USER_ID,
      body: draft.trim(),
      sentAt: new Date().toISOString(),
      status: 'sent',
    }
    setAllMessages((prev) => ({
      ...prev,
      [activeChannelId]: [...(prev[activeChannelId] ?? []), newMsg],
    }))
    setDraft('')
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      handleSend()
    }
  }

  // Group messages by date
  const grouped: { date: string; msgs: Message[] }[] = []
  for (const msg of messages) {
    const dateLabel = formatDateLabel(msg.sentAt)
    const last = grouped[grouped.length - 1]
    if (last && last.date === dateLabel) last.msgs.push(msg)
    else grouped.push({ date: dateLabel, msgs: [msg] })
  }

  const filteredChannels = channels.filter((c) =>
    c.label.toLowerCase().includes(search.toLowerCase())
  )
  const groupChannels = filteredChannels.filter((c) => c.type === 'group')
  const dmChannels = filteredChannels.filter((c) => c.type === 'dm')

  return (
    <div className="flex h-full overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 shrink-0 border-r border-border flex flex-col bg-sidebar">
        <div className="p-3 border-b border-border">
          <h1 className="text-base font-bold mb-2">Chat</h1>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" aria-hidden="true" />
            <Input
              placeholder="Search channels…"
              className="pl-8 h-8 text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search channels"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {groupChannels.length > 0 && (
            <div className="mb-1">
              <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                Projects
              </p>
              {groupChannels.map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => setActiveChannelId(ch.id)}
                  className={cn(
                    'w-full flex items-center gap-2.5 px-3 py-2 text-sm hover:bg-sidebar-accent/60 transition-colors',
                    activeChannelId === ch.id &&
                      'bg-sidebar-accent text-sidebar-accent-foreground'
                  )}
                  aria-current={activeChannelId === ch.id ? 'true' : undefined}
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Users className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <p className="font-medium truncate text-xs">{ch.label}</p>
                    {ch.lastMessage && (
                      <p className="text-[11px] text-muted-foreground truncate">{ch.lastMessage}</p>
                    )}
                  </div>
                  {(ch.unread ?? 0) > 0 && (
                    <Badge className="h-4 w-4 p-0 text-[10px] flex items-center justify-center rounded-full shrink-0">
                      {ch.unread}
                    </Badge>
                  )}
                </button>
              ))}
            </div>
          )}

          {dmChannels.length > 0 && (
            <div>
              <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                Direct Messages
              </p>
              {dmChannels.map((ch) => {
                const otherUser = USERS.find((u) => u.id === ch.otherUserId)
                return (
                  <button
                    key={ch.id}
                    onClick={() => setActiveChannelId(ch.id)}
                    className={cn(
                      'w-full flex items-center gap-2.5 px-3 py-2 text-sm hover:bg-sidebar-accent/60 transition-colors',
                      activeChannelId === ch.id &&
                        'bg-sidebar-accent text-sidebar-accent-foreground'
                    )}
                    aria-current={activeChannelId === ch.id ? 'true' : undefined}
                  >
                    <span className="relative shrink-0">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback
                          className={cn(
                            'text-xs font-semibold',
                            getAvatarColor(ch.otherUserId ?? '')
                          )}
                        >
                          {getInitials(ch.label)}
                        </AvatarFallback>
                      </Avatar>
                      {otherUser?.isOnline && (
                        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-sidebar" />
                      )}
                    </span>
                    <div className="flex-1 min-w-0 text-left">
                      <p className="font-medium text-xs truncate">{ch.label}</p>
                      {ch.lastMessage && (
                        <p className="text-[11px] text-muted-foreground truncate">{ch.lastMessage}</p>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}

          {filteredChannels.length === 0 && (
            <p className="px-3 py-4 text-sm text-muted-foreground text-center">No channels found.</p>
          )}
        </div>
      </aside>

      {/* Main chat area */}
      {activeChannel ? (
        <div className="flex flex-1 flex-col min-w-0">
          {/* Chat header */}
          <div className="h-14 flex items-center gap-3 px-5 border-b border-border bg-card shrink-0">
            {activeChannel.type === 'group' ? (
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                <Users className="h-4 w-4" aria-hidden="true" />
              </div>
            ) : (
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarFallback
                  className={cn(
                    'text-xs font-semibold',
                    getAvatarColor(activeChannel.otherUserId ?? '')
                  )}
                >
                  {getInitials(activeChannel.label)}
                </AvatarFallback>
              </Avatar>
            )}
            <div>
              <p className="font-semibold text-sm">{activeChannel.label}</p>
              <p className="text-xs text-muted-foreground">
                {activeChannel.type === 'group' ? 'Project group chat' : 'Direct message'}
              </p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {grouped.length === 0 && (
              <p className="text-sm text-center text-muted-foreground py-16">
                No messages yet. Say something!
              </p>
            )}
            {grouped.map(({ date, msgs }) => (
              <div key={date} className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
                    {date}
                  </span>
                  <div className="h-px flex-1 bg-border" />
                </div>
                {msgs.map((msg) => (
                  <MessageBubble
                    key={msg.id}
                    msg={msg}
                    isOwn={msg.senderId === CURRENT_USER_ID}
                  />
                ))}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="border-t border-border p-4 flex items-end gap-2 bg-card">
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Message ${activeChannel.type === 'group' ? '# ' + activeChannel.label : activeChannel.label}…`}
              className="min-h-[44px] max-h-32 resize-none text-sm"
              rows={1}
              aria-label="Message input"
            />
            <Button
              size="icon"
              onClick={handleSend}
              disabled={!draft.trim()}
              aria-label="Send message"
              className="shrink-0"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
          Select a channel to start chatting.
        </div>
      )}
    </div>
  )
}
