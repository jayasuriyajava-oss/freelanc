import { ChatEngine } from '@/lib/ai/chat-engine'
import { rateLimit } from '@/lib/rate-limit'
import { handleError } from '@/lib/api-utils'

export async function POST(req: Request) {
  try {
    // Basic IP-based rate limiting
    const ip = req.headers.get('x-forwarded-for') || 'anonymous'
    await rateLimit(ip, { limit: 20, windowMs: 60000 }) // 20 requests per minute

    const { messages, user } = await req.json()

    if (!messages || !Array.isArray(messages)) {
      return new Response('Invalid messages format', { status: 400 })
    }

    const result = await ChatEngine.streamChat({
      messages,
      user, // Pass the user context if authenticated
      modelName: 'fast'
    })

    return result.toTextStreamResponse()
    
  } catch (error: any) {
    // If it's a rate limit error, return a nice response, otherwise standard handler
    if (error.code === 'RATE_LIMIT_EXCEEDED') {
      return new Response(error.message, { status: 429 })
    }
    return handleError(error)
  }
}
