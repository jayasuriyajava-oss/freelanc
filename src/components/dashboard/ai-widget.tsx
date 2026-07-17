'use client'

import * as React from 'react'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Bot, Send, Sparkles } from 'lucide-react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { cn } from '@/lib/utils'

export function AIWidget() {
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
  })

  const [input, setInput] = React.useState('')
  const isLoading = status === 'submitted' || status === 'streaming'

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    sendMessage({ text: input })
    setInput('')
  }

  // Auto-scroll to bottom of messages
  const scrollRef = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  return (
    <Card className="h-full flex flex-col bg-gradient-to-br from-[var(--card)] to-[var(--muted)]/30 border border-[var(--primary)]/20 shadow-[0_0_20px_-5px_var(--primary-transparent)] relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--primary)]/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />
      
      <CardHeader className="pb-3 border-b border-[var(--border)]/50 relative z-10">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-md bg-[var(--primary)]/10">
            <Bot className="size-4 text-[var(--primary)]" />
          </div>
          <CardTitle className="text-base font-semibold">AI Assistant</CardTitle>
          <Sparkles className="size-3 text-amber-500 ml-auto animate-pulse" />
        </div>
      </CardHeader>
      
      <CardBody className="pt-0 flex flex-col flex-1 min-h-[250px] relative z-10 p-0">
        {/* Messages Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 scrollbar-thin"
        >
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-sm text-[var(--muted-foreground)] opacity-70 gap-2">
              <Bot className="size-8 opacity-20" />
              <p>Ask me anything about your tasks, projects, or goals.</p>
            </div>
          ) : (
            messages.map((m: any) => (
              <div 
                key={m.id} 
                className={cn(
                  "px-3 py-2 rounded-2xl max-w-[85%] text-sm",
                  m.role === 'user' 
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] self-end rounded-br-sm" 
                    : "bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)] self-start rounded-bl-sm"
                )}
              >
                {m.content}
              </div>
            ))
          )}
          {isLoading && (
             <div className="bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)] self-start rounded-2xl rounded-bl-sm px-3 py-2 text-sm flex gap-1 items-center">
               <span className="w-1.5 h-1.5 bg-[var(--muted-foreground)] rounded-full animate-bounce" />
               <span className="w-1.5 h-1.5 bg-[var(--muted-foreground)] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
               <span className="w-1.5 h-1.5 bg-[var(--muted-foreground)] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
             </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-3 border-t border-[var(--border)]/50 bg-[var(--card)]/50">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              className="flex-1 bg-[var(--background)] border border-[var(--border)] rounded-full px-4 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)] transition-all"
              value={input}
              placeholder="Ask AI..."
              onChange={handleInputChange}
            />
            <Button 
              type="submit" 
              size="sm" 
              disabled={isLoading || !input.trim()}
              className="rounded-full size-8 shrink-0 p-0 flex items-center justify-center"
            >
              <Send className="size-3.5" />
            </Button>
          </form>
        </div>
      </CardBody>
    </Card>
  )
}
