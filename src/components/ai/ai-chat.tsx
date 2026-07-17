'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Plus, MessageSquare, Trash2, Bot, User, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar } from '@/components/ui/avatar'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

interface AIMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  context?: any
  createdAt: string
}

interface AIConversation {
  id: string
  title: string
  summary?: string
  category?: string
  lastMessage?: AIMessage
  messageCount: number
  createdAt: string
  updatedAt: string
}

interface AIChatProps {
  conversationId?: string
  onConversationSelect?: (conversationId: string) => void
}

export function AIChat({ conversationId, onConversationSelect }: AIChatProps) {
  const { toast } = useToast()
  const [conversations, setConversations] = React.useState<AIConversation[]>([])
  const [activeConversation, setActiveConversation] = React.useState<string | null>(conversationId || null)
  const [messages, setMessages] = React.useState<AIMessage[]>([])
  const [input, setInput] = React.useState('')
  const [isLoading, setIsLoading] = React.useState(false)
  const [isTyping, setIsTyping] = React.useState(false)
  const [showNewConversation, setShowNewConversation] = React.useState(false)
  const [newConversationTitle, setNewConversationTitle] = React.useState('')
  const messagesEndRef = React.useRef<HTMLDivElement>(null)

  // Fetch conversations
  React.useEffect(() => {
    fetchConversations()
  }, [])

  // Fetch messages when conversation changes
  React.useEffect(() => {
    if (activeConversation) {
      fetchMessages(activeConversation)
    }
  }, [activeConversation])

  // Scroll to bottom when messages change
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/ai/conversations')
      if (res.ok) {
        const data = await res.json()
        setConversations(data.conversations)
      }
    } catch (error) {
      console.error('Failed to fetch conversations', error)
    }
  }

  const fetchMessages = async (convId: string) => {
    try {
      const res = await fetch(`/api/ai/conversations/${convId}`)
      if (res.ok) {
        const data = await res.json()
        setMessages(data.messages)
      }
    } catch (error) {
      console.error('Failed to fetch messages', error)
    }
  }

  const createConversation = async () => {
    try {
      const res = await fetch('/api/ai/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newConversationTitle || 'New Conversation' }),
      })

      if (res.ok) {
        const data = await res.json()
        setShowNewConversation(false)
        setNewConversationTitle('')
        setActiveConversation(data.id)
        onConversationSelect?.(data.id)
        await fetchConversations()
        toast({ title: 'Conversation created', variant: 'success' })
      }
    } catch (error) {
      toast({ title: 'Failed to create conversation', variant: 'error' })
    }
  }

  const deleteConversation = async (convId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm('Delete this conversation?')) return

    try {
      const res = await fetch(`/api/ai/conversations/${convId}`, { method: 'DELETE' })
      if (res.ok) {
        setConversations(prev => prev.filter(c => c.id !== convId))
        if (activeConversation === convId) {
          setActiveConversation(null)
          setMessages([])
        }
        toast({ title: 'Conversation deleted', variant: 'success' })
      }
    } catch (error) {
      toast({ title: 'Failed to delete conversation', variant: 'error' })
    }
  }

  const sendMessage = async () => {
    if (!input.trim() || !activeConversation || isLoading) return

    const userMessage = input.trim()
    setInput('')
    setIsLoading(true)
    setIsTyping(true)

    // Optimistically add user message
    setMessages(prev => [...prev, {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: userMessage,
      createdAt: new Date().toISOString(),
    }])

    try {
      const res = await fetch(`/api/ai/conversations/${activeConversation}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: userMessage }),
      })

      if (res.ok) {
        const data = await res.json()
        // Replace temp message with real message and add AI response
        setMessages(prev => [
          ...prev.filter(m => !m.id.startsWith('temp-')),
          data.userMessage,
          data.assistantMessage,
        ])
        
        // Update conversation in list
        await fetchConversations()
      } else {
        throw new Error()
      }
    } catch (error) {
      toast({ title: 'Failed to send message', variant: 'error' })
      setMessages(prev => prev.filter(m => !m.id.startsWith('temp-')))
    } finally {
      setIsLoading(false)
      setIsTyping(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex h-full bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] overflow-hidden">
      {/* Sidebar - Conversations List */}
      <div className="w-72 border-r border-[var(--border)] flex flex-col bg-[var(--muted)]/20">
        <div className="p-4 border-b border-[var(--border)]">
          <Button
            onClick={() => setShowNewConversation(true)}
            className="w-full"
            leadingIcon={<Plus className="size-4" />}
          >
            New Conversation
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {conversations.length === 0 ? (
            <div className="text-center py-8 text-sm text-[var(--muted-foreground)]">
              <MessageSquare className="size-8 mx-auto mb-2 opacity-50" />
              <p>No conversations yet</p>
              <p className="text-xs mt-1">Start a new conversation to begin</p>
            </div>
          ) : (
            <div className="space-y-1">
              {conversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => setActiveConversation(conv.id)}
                  className={cn(
                    'w-full text-left p-3 rounded-[var(--radius-md)] transition-colors group relative cursor-pointer',
                    activeConversation === conv.id
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                      : 'hover:bg-[var(--muted)] text-[var(--foreground)]'
                  )}
                >
                  <div className="flex items-start gap-2">
                    <Bot className="size-4 mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{conv.title}</p>
                      <p className="text-xs opacity-70 truncate mt-0.5">
                        {conv.lastMessage?.content || 'No messages yet'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      deleteConversation(conv.id, e)
                    }}
                    className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-[var(--destructive)]/20 text-[var(--destructive)] transition-all"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {!activeConversation ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Sparkles className="size-12 mx-auto mb-4 text-[var(--primary)] opacity-50" />
              <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">
                AI Memory Assistant
              </h3>
              <p className="text-sm text-[var(--muted-foreground)] max-w-md">
                I remember your goals, tasks, preferences, and community activity. 
                Start a conversation to get personalized assistance.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-8 text-sm text-[var(--muted-foreground)]">
                  <p>Start the conversation by sending a message</p>
                </div>
              ) : (
                messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      'flex gap-3',
                      message.role === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    {message.role === 'assistant' && (
                      <Avatar className="size-8 bg-[var(--primary)] text-[var(--primary-foreground)]">
                        <Bot className="size-4" />
                      </Avatar>
                    )}
                    <div
                      className={cn(
                        'max-w-[70%] rounded-[var(--radius-lg)] p-3',
                        message.role === 'user'
                          ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                          : 'bg-[var(--muted)] text-[var(--foreground)]'
                      )}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      {message.context?.intent && (
                        <p className="text-xs mt-2 opacity-60">
                          Intent: {message.context.intent}
                        </p>
                      )}
                    </div>
                    {message.role === 'user' && (
                      <Avatar className="size-8">
                        <User className="size-4" />
                      </Avatar>
                    )}
                  </motion.div>
                ))
              )}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-3"
                >
                  <Avatar className="size-8 bg-[var(--primary)] text-[var(--primary-foreground)]">
                    <Bot className="size-4" />
                  </Avatar>
                  <div className="bg-[var(--muted)] rounded-[var(--radius-lg)] p-3">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-[var(--muted-foreground)] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-[var(--muted-foreground)] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-[var(--muted-foreground)] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-[var(--border)]">
              <div className="flex gap-2">
                <Input
                  placeholder="Ask me anything about your tasks, goals, or community..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={isLoading}
                  className="flex-1"
                />
                <Button
                  onClick={sendMessage}
                  disabled={!input.trim() || isLoading}
                  leadingIcon={<Send className="size-4" />}
                >
                  Send
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* New Conversation Modal */}
      <AnimatePresence>
        {showNewConversation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowNewConversation(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] p-6 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold text-[var(--foreground)] mb-4">New Conversation</h3>
              <Input
                placeholder="Conversation title (optional)"
                value={newConversationTitle}
                onChange={(e) => setNewConversationTitle(e.target.value)}
                className="mb-4"
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowNewConversation(false)}>
                  Cancel
                </Button>
                <Button onClick={createConversation}>
                  Create
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
