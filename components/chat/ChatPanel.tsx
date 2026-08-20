'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import {
  MESSAGES,
  USERS,
  CURRENT_USER_ID,
  getInitials,
  getAvatarColor,
  type Message,
} from '@/lib/mock-data'

interface ProjectMemberEntry {
  userId: string
  role: 'leader' | 'member'
  user: {
    id: string
    name: string
    username: string
    isOnline: boolean
  }
}

interface ChatPanelProps {
  projectId: string
  members: ProjectMemberEntry[]
}

function formatTime(isoStr: string) {
  const d = new Date(isoStr)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function formatDate(isoStr: string) {
  const d = new Date(isoStr)
  const today = new Date()
  const diffDays = Math.floor((today.getTime() - d.getTime()) / 86400000)
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

function MessageBubble({ msg, isOwn }: { msg: Message; isOwn: boolean }) {
  const sender = USERS.find((u) => u.id === msg.senderId)
  if (!sender) return null

  return (
    <div className={cn('flex gap-2.5 group', isOwn && 'flex-row-reverse')}>
      {!isOwn && (
        <Avatar className="h-7 w-7 shrink-0 mt-0.5">
          <AvatarFallback className={cn('text-xs font-semibold', getAvatarColor(sender.id))}>
            {getInitials(sender.name)}
          </AvatarFallback>
        </Avatar>
      )}
      <div className={cn('flex flex-col gap-0.5 max-w-[75%]', isOwn && 'items-end')}>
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
        <span className="text-[10px] text-muted-foreground px-1">{formatTime(msg.sentAt)}</span>
      </div>
    </div>
  )
}

import { api } from '@/lib/services/api'
import { useAuth } from '@/lib/auth-context'

function GroupChat({ projectId, members }: ChatPanelProps) {
  const channelId = `group-${projectId}`
  const { user } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  async function loadMessages() {
    try {
      const res = await api.chat.getMessages(channelId)
      setMessages(res.data)
    } catch {
      // Ignore initial chat load errors
    }
  }

  useEffect(() => {
    loadMessages()
    const interval = setInterval(loadMessages, 3000)
    return () => clearInterval(interval)
  }, [channelId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleSend() {
    if (!draft.trim() || sending) return
    setSending(true)
    try {
      const res = await api.chat.sendMessage(channelId, draft.trim())
      setMessages((prev) => [...prev, res.data])
      setDraft('')
    } catch (err: any) {
      console.error('Failed to send message:', err)
    } finally {
      setSending(false)
    }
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
    const dateLabel = formatDate(msg.sentAt)
    const last = grouped[grouped.length - 1]
    if (last && last.date === dateLabel) {
      last.msgs.push(msg)
    } else {
      grouped.push({ date: dateLabel, msgs: [msg] })
    }
  }

  return (
    <div className="flex flex-col h-[520px]">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {grouped.length === 0 && (
          <p className="text-sm text-center text-muted-foreground py-10">
            No messages yet. Say hello!
          </p>
        )}
        {grouped.map(({ date, msgs }) => (
          <div key={date} className="space-y-3">
            <div className="flex items-center gap-2">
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
      <div className="border-t border-border p-3 flex items-end gap-2">
        <Textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message the team… (Enter to send)"
          className="min-h-[44px] max-h-28 resize-none text-sm"
          rows={1}
          aria-label="Message input"
        />
        <Button
          size="icon"
          onClick={handleSend}
          disabled={!draft.trim() || sending}
          aria-label="Send message"
          className="shrink-0"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}

function DirectChat({ otherUserId, projectId }: { otherUserId: string; projectId: string }) {
  const channelId = [`${projectId}-${CURRENT_USER_ID}`, `${projectId}-${otherUserId}`]
    .sort()
    .join('-')
  // Use a simplified channel key that matches mock data pattern
  const mockChannelId = `${projectId}-${otherUserId}`

  const [messages, setMessages] = useState<Message[]>(
    MESSAGES.filter(
      (m) => m.channelId === mockChannelId || m.channelId === `${projectId}-${CURRENT_USER_ID}`
    )
  )
  const [draft, setDraft] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function handleSend() {
    if (!draft.trim()) return
    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      channelId: mockChannelId,
      senderId: CURRENT_USER_ID,
      body: draft.trim(),
      sentAt: new Date().toISOString(),
      status: 'sent',
    }
    setMessages((prev) => [...prev, newMsg])
    setDraft('')
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-[520px]">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-sm text-center text-muted-foreground py-10">
            No messages yet. Start the conversation!
          </p>
        )}
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            msg={msg}
            isOwn={msg.senderId === CURRENT_USER_ID}
          />
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="border-t border-border p-3 flex items-end gap-2">
        <Textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Send a direct message… (Enter to send)"
          className="min-h-[44px] max-h-28 resize-none text-sm"
          rows={1}
          aria-label="Direct message input"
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
  )
}

export function ChatPanel({ projectId, members }: ChatPanelProps) {
  const otherMembers = members.filter((m) => m.userId !== CURRENT_USER_ID)
  const [dmTarget, setDmTarget] = useState<string | null>(
    otherMembers.length > 0 ? otherMembers[0].userId : null
  )

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
      {/* Channel list */}
      <aside className="lg:col-span-1">
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="px-3 py-2 border-b border-border">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Channels</p>
          </div>
          <ul className="p-2 space-y-0.5">
            <li>
              <button
                className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-left hover:bg-accent/60 bg-accent text-accent-foreground transition-colors"
                aria-current="true"
              >
                <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
                # group
              </button>
            </li>
          </ul>
          {otherMembers.length > 0 && (
            <>
              <div className="px-3 py-2 border-t border-border">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Direct Messages</p>
              </div>
              <ul className="p-2 space-y-0.5">
                {otherMembers.map((m) => (
                  <li key={m.userId}>
                    <button
                      onClick={() => setDmTarget(m.userId)}
                      className={cn(
                        'w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-left hover:bg-accent/60 transition-colors',
                        dmTarget === m.userId && 'bg-accent text-accent-foreground'
                      )}
                    >
                      <span className="relative shrink-0">
                        <Avatar className="h-5 w-5">
                          <AvatarFallback className={cn('text-[10px] font-semibold', getAvatarColor(m.userId))}>
                            {getInitials(m.user.name)}
                          </AvatarFallback>
                        </Avatar>
                        {m.user.isOnline && (
                          <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-1 ring-card" />
                        )}
                      </span>
                      <span className="truncate">{m.user.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </aside>

      {/* Chat area */}
      <div className="lg:col-span-3 rounded-xl border border-border bg-card overflow-hidden">
        <GroupChat projectId={projectId} members={members} />
      </div>
    </div>
  )
}
