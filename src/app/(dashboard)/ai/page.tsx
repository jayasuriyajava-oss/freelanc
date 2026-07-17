import * as React from 'react'
import { Bot } from 'lucide-react'
import { AIChat } from '@/components/ai/ai-chat'

export default function AIPage() {
  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-6xl mx-auto w-full">
      <div className="mb-4">
        <h1 className="text-3xl font-bold text-[var(--foreground)] tracking-tight flex items-center gap-3">
          <Bot className="size-8 text-[var(--primary)]" />
          AI Memory Assistant
        </h1>
        <p className="text-[var(--muted-foreground)] mt-2">
          Your personal assistant that remembers your goals, tasks, preferences, and community activity.
        </p>
      </div>

      <div className="flex-1">
        <AIChat />
      </div>
    </div>
  )
}
