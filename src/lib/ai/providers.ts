import { openai } from '@ai-sdk/openai'
import { anthropic } from '@ai-sdk/anthropic'
import { google } from '@ai-sdk/google'

/**
 * Standard configuration for AI Models
 */
export const AI_MODELS = {
  // Fast, cheaper model for generic tasks
  fast: openai('gpt-4o-mini'),
  
  // Powerful model for complex reasoning
  smart: openai('gpt-4o'),
  
  // Alternative powerful model
  claude: anthropic('claude-3-5-sonnet-20241022'),

  // Google's top model
  gemini: google('gemini-1.5-pro'),
}

export type AIModelType = keyof typeof AI_MODELS

/**
 * Helper to get an AI provider instance based on a string key
 */
export function getModel(modelName: AIModelType = 'fast') {
  return AI_MODELS[modelName] || AI_MODELS.fast
}
