import { User } from '@prisma/client'

/**
 * Manages system prompts and context injection for the LLM
 */
export class PromptEngine {
  
  /**
   * Generates the base system prompt including dynamic context
   */
  static generateSystemPrompt(user?: Partial<User> | null): string {
    const timeContext = new Date().toISOString()
    
    let basePrompt = `You are an intelligent, helpful AI assistant built into the lightisgod application.
Your goal is to assist the user with tasks, answer questions, and manage their workspace.
You have access to tool-calling capabilities. Use them when you need to fetch real-time data or perform actions.
Current Time: ${timeContext}
`

    if (user) {
      basePrompt += `\nUser Context:\n`
      basePrompt += `- Name: ${user.name || 'Unknown'}\n`
      basePrompt += `- Email: ${user.email}\n`
      basePrompt += `- Role: ${user.role}\n`
    }

    return basePrompt
  }
}
