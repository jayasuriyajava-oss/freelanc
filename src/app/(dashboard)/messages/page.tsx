'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, Send, Phone, Video, Info, Paperclip, Smile,
  ChevronLeft, MessageSquare, Check, CheckCheck, Circle, Loader2
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar as UIAvatar } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Participant {
  id: string
  name: string
  username: string | null
  avatarUrl: string | null
  headline: string | null
}

interface Message {
  id: string
  content: string
  fileUrl: string | null
  fileType: string | null
  isRead: boolean
  senderId: string
  sender: Participant
  conversationId: string
  createdAt: string
}

interface Conversation {
  id: string
  participants: Participant[]
  lastMessage: Message | null
  lastMessageAt: string | null
  unreadCount: number
  createdAt: string
}

// ─── Avatar Component ─────────────────────────────────────────────────────────

function Avatar({ participant, online, size = 'md' }: { participant: Participant; online?: boolean; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClass = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10'
  return (
    <div className="relative shrink-0">
      <UIAvatar src={participant.avatarUrl ?? undefined} fallback={participant.name} className={sizeClass} />
      {online !== undefined && (
        <span className={cn(
          'absolute bottom-0 right-0 rounded-full border-2 border-[var(--background)]',
          size === 'sm' ? 'size-2' : 'size-2.5',
          online ? 'bg-[var(--success)]' : 'bg-[var(--muted-foreground)]'
        )} />
      )}
    </div>
  )
}

function timeAgoShort(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'Now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d`
  return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

// ─── Conversation Row ─────────────────────────────────────────────────────────

function ConversationRow({
  conv,
  isActive,
  onClick,
  currentUserId,
}: {
  conv: Conversation
  isActive: boolean
  onClick: () => void
  currentUserId: string
}) {
  const otherParticipant = conv.participants.find(p => p.id !== currentUserId) || conv.participants[0]
  const lastTime = conv.lastMessageAt ? timeAgoShort(conv.lastMessageAt) : ''

  return (
    <motion.button
      variants={FADE_IN_UP}
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 px-4 py-3 text-left transition-colors rounded-[var(--radius-lg)] mx-1',
        isActive
          ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
          : 'hover:bg-[var(--muted)]/60 text-[var(--foreground)]'
      )}
    >
      <Avatar participant={otherParticipant} online={true} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className={cn('text-sm font-semibold truncate', isActive ? 'text-[var(--primary-foreground)]' : 'text-[var(--foreground)]')}>
            {otherParticipant.name}
          </p>
          <span className={cn('text-xs shrink-0', isActive ? 'text-[var(--primary-foreground)]/70' : 'text-[var(--muted-foreground)]')}>
            {lastTime}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 mt-0.5">
          <p className={cn('text-xs truncate', isActive ? 'text-[var(--primary-foreground)]/80' : 'text-[var(--muted-foreground)]')}>
            {conv.lastMessage?.content || 'Started a conversation'}
          </p>
          {conv.unreadCount > 0 && !isActive && (
            <Badge variant="default" size="sm" className="shrink-0 min-w-[1.25rem] justify-center">
              {conv.unreadCount}
            </Badge>
          )}
        </div>
      </div>
    </motion.button>
  )
}

// ─── Message Bubble ───────────────────────────────────────────────────────────

function MessageBubble({ msg, isOwn }: { msg: Message, isOwn: boolean }) {
  const time = new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('flex gap-2', isOwn ? 'flex-row-reverse' : 'flex-row')}
    >
      <div className={cn(
        'max-w-[70%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap',
        isOwn
          ? 'bg-[var(--primary)] text-[var(--primary-foreground)] rounded-br-sm'
          : 'bg-[var(--muted)] text-[var(--foreground)] rounded-bl-sm'
      )}>
        {msg.content}
      </div>
      <div className={cn('flex flex-col justify-end pb-0.5', isOwn ? 'items-end' : 'items-start')}>
        <span className="text-[10px] text-[var(--muted-foreground)]">{time}</span>
        {isOwn && (
          <span className="text-[var(--muted-foreground)]">
            {msg.isRead ? <CheckCheck className="size-3" /> : <Check className="size-3" />}
          </span>
        )}
      </div>
    </motion.div>
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function NoConversationSelected() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-8">
      <div className="size-16 rounded-full bg-[var(--muted)] flex items-center justify-center">
        <MessageSquare className="size-8 text-[var(--muted-foreground)]" />
      </div>
      <div>
        <h2 className="text-lg font-semibold text-[var(--foreground)]">Your Messages</h2>
        <p className="text-sm text-[var(--muted-foreground)] mt-1">
          Select a conversation to start messaging
        </p>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function MessagesPage() {
  const [search, setSearch] = React.useState('')
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [input, setInput] = React.useState('')
  const [conversations, setConversations] = React.useState<Conversation[]>([])
  const [messages, setMessages] = React.useState<Record<string, Message[]>>({})
  const [mobileShowThread, setMobileShowThread] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSending, setIsSending] = React.useState(false)
  const [currentUserId, setCurrentUserId] = React.useState<string | null>(null)
  const messagesEndRef = React.useRef<HTMLDivElement>(null)

  // Fetch current user id once (could also be passed from layout context)
  React.useEffect(() => {
    fetch('/api/users/me').then(res => res.json()).then(data => setCurrentUserId(data.id)).catch(() => {})
  }, [])

  // Poll conversations
  React.useEffect(() => {
    async function fetchConversations() {
      try {
        const res = await fetch('/api/messages/conversations')
        if (res.ok) {
          const data = await res.json()
          setConversations(data.conversations)
        }
      } catch (error) {
        console.error('Failed to load conversations', error)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchConversations()
    const interval = setInterval(fetchConversations, 5000)
    return () => clearInterval(interval)
  }, [])

  // Poll messages for active conversation
  React.useEffect(() => {
    if (!activeId) return
    async function fetchMessages() {
      try {
        const res = await fetch(`/api/messages/conversations/${activeId}/messages`)
        if (res.ok) {
          const data = await res.json()
          setMessages(prev => ({ ...prev, [activeId as string]: data.messages }))
        }
      } catch (error) {
        console.error('Failed to load messages', error)
      }
    }
    
    fetchMessages()
    const interval = setInterval(fetchMessages, 3000)
    return () => clearInterval(interval)
  }, [activeId])

  const filtered = conversations.filter((c) =>
    c.participants.some(p => p.name.toLowerCase().includes(search.toLowerCase())) ||
    c.lastMessage?.content?.toLowerCase().includes(search.toLowerCase())
  )

  const activeConv = conversations.find((c) => c.id === activeId) ?? null
  const activeMessages = activeId ? (messages[activeId] || []) : []
  const otherParticipant = activeConv?.participants.find(p => p.id !== currentUserId) || activeConv?.participants[0]

  // Auto-scroll to bottom when messages change
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeId, activeMessages.length])

  const handleSelect = (id: string) => {
    setActiveId(id)
    setMobileShowThread(true)
    // Optimistically clear unread count
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c))
    )
  }

  const handleSend = async () => {
    if (!input.trim() || !activeId || !currentUserId) return
    const content = input.trim()
    setInput('')
    setIsSending(true)

    // Optimistic message
    const tempId = `temp-${Date.now()}`
    const tempMsg: Message = {
      id: tempId,
      content,
      fileUrl: null,
      fileType: null,
      isRead: false,
      senderId: currentUserId,
      sender: { id: currentUserId, name: 'You', username: null, avatarUrl: null, headline: null },
      conversationId: activeId,
      createdAt: new Date().toISOString()
    }
    setMessages(prev => ({ ...prev, [activeId as string]: [...(prev[activeId as string] || []), tempMsg] }))

    try {
      const res = await fetch(`/api/messages/conversations/${activeId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      })
      if (res.ok) {
        const data = await res.json()
        setMessages(prev => ({
          ...prev,
          [activeId as string]: prev[activeId as string].map(m => m.id === tempId ? data.message : m)
        }))
        // Update conversation last message
        setConversations(prev => prev.map(c => c.id === activeId ? { ...c, lastMessage: data.message, lastMessageAt: data.message.createdAt } : c))
      }
    } catch (e) {
      console.error(e)
    } finally {
      setIsSending(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0)

  if (isLoading && conversations.length === 0) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] -m-6 items-center justify-center">
        <Loader2 className="size-8 animate-spin text-[var(--muted-foreground)]" />
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] -m-6 overflow-hidden">
      {/* ─── Sidebar ─────────────────────────────────────────────── */}
      <aside className={cn(
        'flex flex-col w-full md:w-80 lg:w-96 border-r border-[var(--border)] bg-[var(--background)] shrink-0',
        mobileShowThread ? 'hidden md:flex' : 'flex'
      )}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-[var(--foreground)]">Messages</h1>
            {totalUnread > 0 && (
              <Badge variant="default" size="sm">{totalUnread}</Badge>
            )}
          </div>
          <button className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-colors" title="New message">
            <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M9 11l6-6m-6 6l-1.5 7 7-1.5L21 9a2.121 2.121 0 00-3-3L9 11z" />
            </svg>
          </button>
        </div>

        {/* Search */}
        <div className="px-3 py-3 border-b border-[var(--border)]">
          <Input
            placeholder="Search messages…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leadingIcon={<Search className="size-4" />}
            className="h-9"
          />
        </div>

        {/* Conversation List */}
        <motion.div
          variants={STAGGER_CHILDREN}
          initial="initial"
          animate="animate"
          className="flex-1 overflow-y-auto py-2 space-y-0.5"
        >
          {filtered.length === 0 ? (
            <p className="text-sm text-[var(--muted-foreground)] text-center py-8">No conversations found</p>
          ) : (
            filtered.map((conv) => (
              <ConversationRow
                key={conv.id}
                conv={conv}
                isActive={activeId === conv.id}
                onClick={() => handleSelect(conv.id)}
                currentUserId={currentUserId || ''}
              />
            ))
          )}
        </motion.div>
      </aside>

      {/* ─── Thread ──────────────────────────────────────────────── */}
      <main className={cn(
        'flex-1 flex flex-col bg-[var(--background)]',
        mobileShowThread ? 'flex' : 'hidden md:flex'
      )}>
        {activeConv && otherParticipant ? (
          <>
            {/* Thread Header */}
            <div className="flex items-center gap-3 px-5 py-3.5 border-b border-[var(--border)] bg-[var(--card)]">
              <button
                className="md:hidden p-1.5 rounded-[var(--radius-md)] hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-colors"
                onClick={() => setMobileShowThread(false)}
                aria-label="Back to conversations"
              >
                <ChevronLeft className="size-5" />
              </button>
              <Avatar participant={otherParticipant} online={true} size="md" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[var(--foreground)]">{otherParticipant.name}</p>
                <p className="text-xs text-[var(--muted-foreground)] flex items-center gap-1">
                  <Circle className="size-2 fill-[var(--success)] text-[var(--success)]" /> Active now
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-colors" title="Voice call">
                  <Phone className="size-4" />
                </button>
                <button className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-colors" title="Video call">
                  <Video className="size-4" />
                </button>
                <button className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-colors" title="Conversation info">
                  <Info className="size-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-6 space-y-3">
              <AnimatePresence initial={false}>
                {activeMessages.map((msg) => (
                  <MessageBubble key={msg.id} msg={msg} isOwn={msg.senderId === currentUserId} />
                ))}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <div className="px-4 py-3 border-t border-[var(--border)] bg-[var(--card)]">
              <div className="flex items-end gap-2 bg-[var(--muted)]/50 border border-[var(--border)] rounded-[var(--radius-xl)] px-3 py-2">
                <button className="p-1.5 rounded-[var(--radius-md)] hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-colors shrink-0" title="Attach file">
                  <Paperclip className="size-4" />
                </button>
                <textarea
                  id="message-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`Message ${otherParticipant.name}…`}
                  rows={1}
                  className="flex-1 resize-none bg-transparent text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] outline-none py-1 max-h-32 leading-relaxed"
                  style={{ overflowY: 'auto' }}
                />
                <button className="p-1.5 rounded-[var(--radius-md)] hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-colors shrink-0" title="Emoji">
                  <Smile className="size-4" />
                </button>
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isSending}
                  className={cn(
                    'p-2 rounded-[var(--radius-lg)] transition-all shrink-0',
                    input.trim() && !isSending
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90'
                      : 'bg-[var(--muted)] text-[var(--muted-foreground)] cursor-not-allowed'
                  )}
                  title="Send message"
                >
                  {isSending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                </button>
              </div>
              <p className="text-[10px] text-[var(--muted-foreground)] mt-1.5 text-center">
                Press <kbd className="font-mono">Enter</kbd> to send · <kbd className="font-mono">Shift+Enter</kbd> for new line
              </p>
            </div>
          </>
        ) : (
          <NoConversationSelected />
        )}
      </main>
    </div>
  )
}
