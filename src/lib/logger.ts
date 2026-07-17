export type LogLevel = 'info' | 'warn' | 'error' | 'debug'

class Logger {
  private log(level: LogLevel, message: string, meta?: Record<string, any>) {
    const timestamp = new Date().toISOString()
    const logData = {
      timestamp,
      level,
      message,
      ...(meta && { meta }),
    }

    // In production, this could send data to Datadog, Axiom, or Vercel logs.
    const output = JSON.stringify(logData)

    switch (level) {
      case 'info':
        console.info(output)
        break
      case 'warn':
        console.warn(output)
        break
      case 'error':
        console.error(output)
        break
      case 'debug':
        if (process.env.NODE_ENV !== 'production') {
          console.debug(output)
        }
        break
    }
  }

  info(message: string, meta?: Record<string, any>) {
    this.log('info', message, meta)
  }

  warn(message: string, meta?: Record<string, any>) {
    this.log('warn', message, meta)
  }

  error(message: string, error?: Error | unknown, meta?: Record<string, any>) {
    this.log('error', message, {
      ...meta,
      error: error instanceof Error ? { message: error.message, stack: error.stack } : error,
    })
  }

  debug(message: string, meta?: Record<string, any>) {
    this.log('debug', message, meta)
  }
}

export const logger = new Logger()
