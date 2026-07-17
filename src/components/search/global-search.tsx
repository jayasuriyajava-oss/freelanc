'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, User, FileText, Briefcase, X, ArrowRight, Loader2, Users } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Avatar } from '@/components/ui/avatar'

interface SearchResult {
  id: string
  type: 'user' | 'post' | 'job' | 'community'
  title: string
  subtitle?: string
  href: string
  avatarUrl?: string | null
}

interface GlobalSearchProps {
  open: boolean
  onClose: () => void
}

const TYPE_ICONS = {
  user: User,
  post: FileText,
  job: Briefcase,
  community: Users,
}

const TYPE_LABELS = {
  user: 'People',
  post: 'Posts',
  job: 'Jobs',
  community: 'Communities',
}

const TYPE_COLORS = {
  user: 'text-blue-500',
  post: 'text-purple-500',
  job: 'text-emerald-500',
  community: 'text-amber-500',
}

export function GlobalSearch({ open, onClose }: GlobalSearchProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50)
      setQuery('')
      setResults([])
      setSelectedIndex(0)
    }
  }, [open])

  // Debounced search
  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setResults([])
      return
    }

    setIsLoading(true)
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
        if (res.ok) {
          const data = await res.json()
          setResults(data.results || [])
        }
      } catch {
        setResults([])
      } finally {
        setIsLoading(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  // Keyboard nav
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex(i => Math.min(i + 1, results.length - 1))
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex(i => Math.max(i - 1, 0))
      }
      if (e.key === 'Enter' && results[selectedIndex]) {
        navigateTo(results[selectedIndex])
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, results, selectedIndex])

  const navigateTo = useCallback((result: SearchResult) => {
    router.push(result.href)
    onClose()
  }, [router, onClose])

  // Group results by type
  const groupedResults = results.reduce<Record<string, SearchResult[]>>((acc, result) => {
    if (!acc[result.type]) acc[result.type] = []
    acc[result.type].push(result)
    return acc
  }, {})

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[9999]" role="dialog" aria-modal="true" aria-label="Global search">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Search panel */}
          <div className="relative flex flex-col items-center justify-start pt-[10vh] px-4">
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className="w-full max-w-2xl bg-[var(--popover)] border border-[var(--border)] rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Input */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border)]">
                {isLoading ? (
                  <Loader2 className="size-5 text-[var(--muted-foreground)] shrink-0 animate-spin" />
                ) : (
                  <Search className="size-5 text-[var(--muted-foreground)] shrink-0" />
                )}
                <input
                  ref={inputRef}
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search people, posts, jobs, communities..."
                  className="flex-1 bg-transparent text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] outline-none text-base"
                />
                {query && (
                  <button onClick={() => setQuery('')} className="p-1 rounded-md hover:bg-[var(--muted)] transition-colors">
                    <X className="size-4 text-[var(--muted-foreground)]" />
                  </button>
                )}
                <kbd className="hidden sm:flex items-center gap-1 px-2 py-1 text-xs bg-[var(--muted)] rounded border border-[var(--border)] text-[var(--muted-foreground)]">
                  ESC
                </kbd>
              </div>

              {/* Results */}
              <div className="max-h-[60vh] overflow-y-auto">
                {query.length >= 2 && !isLoading && results.length === 0 ? (
                  <div className="flex flex-col items-center gap-3 py-12 text-center">
                    <Search className="size-8 text-[var(--muted-foreground)] opacity-40" />
                    <p className="text-sm text-[var(--muted-foreground)]">No results for "{query}"</p>
                  </div>
                ) : query.length < 2 ? (
                  <div className="p-4">
                    <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-3">Quick Actions</p>
                    <div className="space-y-1">
                      {[
                        { label: 'Browse Jobs', href: '/jobs', icon: Briefcase, color: 'text-emerald-500' },
                        { label: 'Community Feed', href: '/community', icon: Users, color: 'text-purple-500' },
                        { label: 'Find People', href: '/community', icon: User, color: 'text-blue-500' },
                      ].map(action => {
                        const Icon = action.icon
                        return (
                          <button
                            key={action.label}
                            onClick={() => { router.push(action.href); onClose() }}
                            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-[var(--muted)] transition-colors text-left"
                          >
                            <Icon className={cn('size-4', action.color)} />
                            <span className="text-[var(--foreground)]">{action.label}</span>
                            <ArrowRight className="size-3.5 text-[var(--muted-foreground)] ml-auto" />
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="py-2">
                    {(Object.entries(groupedResults) as [string, SearchResult[]][]).map(([type, items]) => {
                      const Icon = TYPE_ICONS[type as keyof typeof TYPE_ICONS] || FileText
                      const color = TYPE_COLORS[type as keyof typeof TYPE_COLORS] || 'text-[var(--muted-foreground)]'
                      const label = TYPE_LABELS[type as keyof typeof TYPE_LABELS] || type

                      return (
                        <div key={type} className="mb-2">
                          <div className="flex items-center gap-2 px-4 py-1.5">
                            <Icon className={cn('size-3.5', color)} />
                            <span className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">
                              {label}
                            </span>
                          </div>
                          {items.map((result, idx) => {
                            const globalIdx = results.indexOf(result)
                            return (
                              <button
                                key={result.id}
                                onClick={() => navigateTo(result)}
                                onMouseEnter={() => setSelectedIndex(globalIdx)}
                                className={cn(
                                  'w-full flex items-center gap-3 px-4 py-2.5 transition-colors text-left',
                                  selectedIndex === globalIdx ? 'bg-[var(--muted)]' : 'hover:bg-[var(--muted)]/60'
                                )}
                              >
                                {result.type === 'user' ? (
                                  <Avatar
                                    src={result.avatarUrl ?? undefined}
                                    fallback={result.title}
                                    className="size-8 shrink-0"
                                  />
                                ) : (
                                  <div className={cn('size-8 rounded-lg bg-[var(--muted)] flex items-center justify-center shrink-0')}>
                                    <Icon className={cn('size-4', color)} />
                                  </div>
                                )}
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-medium text-[var(--foreground)] truncate">{result.title}</p>
                                  {result.subtitle && (
                                    <p className="text-xs text-[var(--muted-foreground)] truncate">{result.subtitle}</p>
                                  )}
                                </div>
                                <ArrowRight className="size-3.5 text-[var(--muted-foreground)] shrink-0 opacity-0 group-hover:opacity-100" />
                              </button>
                            )
                          })}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center gap-4 px-4 py-2.5 border-t border-[var(--border)] bg-[var(--muted)]/30">
                <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                  <kbd className="px-1.5 py-0.5 bg-[var(--muted)] rounded border border-[var(--border)] text-[10px]">↑↓</kbd>
                  Navigate
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                  <kbd className="px-1.5 py-0.5 bg-[var(--muted)] rounded border border-[var(--border)] text-[10px]">Enter</kbd>
                  Open
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] ml-auto">
                  <kbd className="px-1.5 py-0.5 bg-[var(--muted)] rounded border border-[var(--border)] text-[10px]">Esc</kbd>
                  Close
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  )
}
