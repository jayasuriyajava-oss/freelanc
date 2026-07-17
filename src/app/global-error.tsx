'use client'

import * as React from 'react'
import { AlertTriangle, RefreshCcw, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { logger } from '@/lib/logger'
import Link from 'next/link'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  React.useEffect(() => {
    logger.error('Global error caught', error)
  }, [error])

  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-[var(--background)] flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-xl p-8 flex flex-col items-center text-center">
          <div className="size-16 bg-[var(--destructive)]/10 text-[var(--destructive)] rounded-full flex items-center justify-center mb-6">
            <AlertTriangle className="size-8" />
          </div>
          
          <h1 className="text-2xl font-bold text-[var(--foreground)] mb-2">Application Error</h1>
          <p className="text-[var(--muted-foreground)] mb-8">
            A critical error occurred while rendering the application. Our team has been notified.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
            <Button onClick={() => reset()} leadingIcon={<RefreshCcw className="size-4" />} variant="primary">
              Try again
            </Button>
            <Link href="/">
              <Button leadingIcon={<Home className="size-4" />} variant="outline" className="w-full">
                Go to Home
              </Button>
            </Link>
          </div>
        </div>
      </body>
    </html>
  )
}
