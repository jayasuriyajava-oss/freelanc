import { streamText } from 'ai'
import { getModel } from './providers'
import { aiTools } from './tools'
import { PromptEngine } from './prompt-engine'

interface User {
  id?: string
  name?: string | null
  email?: string
  role?: string
  level?: number
  xp?: number
}

interface ChatEngineOptions {
  messages: any[]
  user?: Partial<User> | null
  modelName?: keyof typeof import('./providers').AI_MODELS
}

export class ChatEngine {
  /**
   * Initializes a chat stream using the Vercel AI SDK
   */
  static async streamChat({ messages, user, modelName = 'fast' }: ChatEngineOptions) {
    const model = getModel(modelName)
    const systemPrompt = PromptEngine.generateSystemPrompt(user)

    // Using Vercel AI SDK streamText
    const result = streamText({
      model,
      messages,
      system: systemPrompt,
      tools: aiTools,
      onError: (error) => {
        console.error('AI Stream Error:', error)
      }
    })

    return result
  }
}
