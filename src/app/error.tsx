'use client'

import * as React from 'react'
import { AlertCircle, RefreshCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { logger } from '@/lib/logger'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  React.useEffect(() => {
    logger.error('Route error boundary caught', error)
  }, [error])

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] w-full p-4">
      <div className="max-w-sm w-full bg-[var(--card)]/50 backdrop-blur-sm border border-[var(--destructive)]/20 rounded-2xl p-6 flex flex-col items-center text-center">
        <div className="size-12 bg-[var(--destructive)]/10 text-[var(--destructive)] rounded-full flex items-center justify-center mb-4">
          <AlertCircle className="size-6" />
        </div>
        
        <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">Something went wrong!</h2>
        <p className="text-sm text-[var(--muted-foreground)] mb-6">
          We encountered an unexpected error while loading this page.
        </p>
        
        <Button onClick={() => reset()} leadingIcon={<RefreshCcw className="size-4" />} variant="outline" size="sm">
          Try again
        </Button>
      </div>
    </div>
  )
}
