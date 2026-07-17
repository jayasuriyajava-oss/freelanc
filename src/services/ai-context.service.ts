import { db } from '@/lib/db'
import { memoryService, type AIContext } from './memory.service'

// ─── Types ────────────────────────────────────────────────────────────────────

export type IntentType = 
  | 'question'
  | 'task_management'
  | 'goal_planning'
  | 'career_advice'
  | 'learning_guidance'
  | 'problem_solving'
  | 'community_help'
  | 'general_chat'
  | 'memory_update'

export interface Intent {
  type: IntentType
  confidence: number
  entities: Record<string, any>
  context: string
}

export interface AIResponse {
  content: string
  intent: Intent
  contextUsed: AIContext
  suggestions?: string[]
  actions?: Array<{ type: string; data: any }>
}

// ─── AI Context Service ─────────────────────────────────────────────────────────

export class AIContextService {
  // Intent Detection
  async detectIntent(message: string, context: AIContext): Promise<Intent> {
    const lowerMessage = message.toLowerCase()
    
    // Simple keyword-based intent detection (can be enhanced with ML)
    const intents: Array<{ type: IntentType; keywords: string[]; confidence: number }> = [
      {
        type: 'task_management',
        keywords: ['task', 'todo', 'reminder', 'deadline', 'schedule', 'complete', 'finish'],
        confidence: 0.8,
      },
      {
        type: 'goal_planning',
        keywords: ['goal', 'objective', 'target', 'achieve', 'plan', 'roadmap'],
        confidence: 0.8,
      },
      {
        type: 'career_advice',
        keywords: ['career', 'job', 'resume', 'interview', 'salary', 'promotion', 'hiring'],
        confidence: 0.8,
      },
      {
        type: 'learning_guidance',
        keywords: ['learn', 'study', 'course', 'tutorial', 'skill', 'practice', 'improve'],
        confidence: 0.8,
      },
      {
        type: 'problem_solving',
        keywords: ['problem', 'issue', 'bug', 'error', 'help', 'solve', 'fix'],
        confidence: 0.8,
      },
      {
        type: 'community_help',
        keywords: ['community', 'post', 'share', 'discuss', 'ask', 'answer'],
        confidence: 0.8,
      },
      {
        type: 'memory_update',
        keywords: ['remember', 'forget', 'preference', 'like', 'dislike', 'interest'],
        confidence: 0.7,
      },
    ]

    // Find matching intent
    let bestMatch: Intent = {
      type: 'general_chat',
      confidence: 0.5,
      entities: {},
      context: 'general',
    }

    for (const intent of intents) {
      const matchCount = intent.keywords.filter(keyword => lowerMessage.includes(keyword)).length
      if (matchCount > 0) {
        const confidence = Math.min(intent.confidence + (matchCount * 0.1), 1.0)
        if (confidence > bestMatch.confidence) {
          bestMatch = {
            type: intent.type,
            confidence,
            entities: this.extractEntities(message, intent.type),
            context: this.determineContext(intent.type, context),
          }
        }
      }
    }

    return bestMatch
  }

  // Extract entities from message
  private extractEntities(message: string, intent: IntentType): Record<string, any> {
    const entities: Record<string, any> = {}
    const lowerMessage = message.toLowerCase()

    // Extract task-related entities
    if (intent === 'task_management') {
      const priorityMatch = lowerMessage.match(/(high|medium|low|urgent)/)
      if (priorityMatch) entities.priority = priorityMatch[0]
      
      const dateMatch = lowerMessage.match(/(today|tomorrow|next week|monday|tuesday|wednesday|thursday|friday|saturday|sunday)/)
      if (dateMatch) entities.dueDate = dateMatch[0]
    }

    // Extract goal-related entities
    if (intent === 'goal_planning') {
      const timeMatch = lowerMessage.match(/(\d+ (day|week|month|year)s?)/)
      if (timeMatch) entities.timeframe = timeMatch[0]
    }

    // Extract skill-related entities
    if (intent === 'learning_guidance') {
      const skillMatch = message.match(/(?:learn|study|practice)\s+(.+?)(?:\s|$)/i)
      if (skillMatch) entities.skill = skillMatch[1].trim()
    }

    return entities
  }

  // Determine context based on intent
  private determineContext(intent: IntentType, context: AIContext): string {
    switch (intent) {
      case 'task_management':
        return context.session.activeTasks.length > 0 ? 'existing_tasks' : 'new_task'
      case 'goal_planning':
        return context.session.activeGoals.length > 0 ? 'existing_goals' : 'new_goal'
      case 'career_advice':
        return 'career'
      case 'learning_guidance':
        return 'learning'
      case 'problem_solving':
        return 'problem'
      case 'community_help':
        return 'community'
      default:
        return 'general'
    }
  }

  // Retrieve context based on intent
  async retrieveContext(userId: string, intent: Intent): Promise<AIContext> {
    const context = await memoryService.buildFullContext(userId)
    
    // Enhance context based on intent
    if (intent.type === 'task_management') {
      // Add more task-related context
      const allTasks = await db.task.findMany({
        where: { goal: { userId } },
        orderBy: { createdAt: 'desc' },
        take: 20,
      })
      context.session.activeTasks = allTasks
        .filter(t => !t.completedAt)
        .map((t: any) => ({ id: t.id, title: t.title, priority: t.priority }))
    }

    if (intent.type === 'goal_planning') {
      // Add more goal-related context
      const allGoals = await db.goal.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
      })
      context.session.activeGoals = allGoals.map(g => ({
        id: g.id,
        title: g.title,
        progress: g.progress,
      }))
    }

    return context
  }

  // Generate AI response
  async generateResponse(message: string, context: AIContext, intent: Intent): Promise<string> {
    // Build context-aware prompt
    const prompt = this.buildPrompt(message, context, intent)

    // In production, this would call an actual LLM API
    // For now, return a contextual response based on intent
    return this.generateContextualResponse(message, context, intent)
  }

  // Build prompt for LLM
  private buildPrompt(message: string, context: AIContext, intent: Intent): string {
    const sections: string[] = []

    // User profile
    sections.push(`User Profile:
- Name: ${context.userProfile.name}
- Level: ${context.userProfile.level}
- XP: ${context.userProfile.xp}
- Role: ${context.userProfile.role}`)

    // Active tasks
    if (context.session.activeTasks.length > 0) {
      sections.push(`Active Tasks:
${context.session.activeTasks.map(t => `- ${t.title} (${t.priority})`).join('\n')}`)
    }

    // Active goals
    if (context.session.activeGoals.length > 0) {
      sections.push(`Active Goals:
${context.session.activeGoals.map(g => `- ${g.title} (${Math.round(g.progress)}% complete)`).join('\n')}`)
    }

    // User memories
    if (context.userMemory.length > 0) {
      const relevantMemories = context.userMemory.slice(0, 5)
      sections.push(`Relevant Memories:
${relevantMemories.map(m => `- ${m.key}: ${m.value}`).join('\n')}`)
    }

    // Recent activity
    if (context.session.recentActivity.length > 0) {
      sections.push(`Recent Activity:
${context.session.recentActivity.map(a => `- ${a.type}: ${a.description}`).join('\n')}`)
    }

    // Community context
    if (context.community.unreadMessages > 0 || context.community.pendingConnections > 0) {
      sections.push(`Community Status:
- Unread messages: ${context.community.unreadMessages}
- Pending connections: ${context.community.pendingConnections}`)
    }

    // Conversation context
    if (context.conversation.recentMessages.length > 0) {
      sections.push(`Recent Messages:
${context.conversation.recentMessages.slice(-3).map(m => `${m.role}: ${m.content}`).join('\n')}`)
    }

    sections.push(`\nUser Message: ${message}`)
    sections.push(`\nIntent: ${intent.type} (confidence: ${intent.confidence})`)

    return sections.join('\n\n')
  }

  // Generate contextual response (placeholder for actual LLM)
  private generateContextualResponse(message: string, context: AIContext, intent: Intent): string {
    const lowerMessage = message.toLowerCase()

    switch (intent.type) {
      case 'task_management':
        if (context.session.activeTasks.length > 0) {
          return `You have ${context.session.activeTasks.length} active tasks. Would you like me to help you prioritize them, create a new task, or update an existing one?`
        }
        return `I can help you manage your tasks. What task would you like to create or work on?`

      case 'goal_planning':
        if (context.session.activeGoals.length > 0) {
          return `You're working on ${context.session.activeGoals.length} goals. I can help you break them down into smaller tasks or track your progress. Which goal would you like to focus on?`
        }
        return `Let's set some goals! What would you like to achieve? I can help you create a roadmap and track your progress.`

      case 'career_advice':
        return `Based on your profile (Level ${context.userProfile.level}), I can provide career guidance. What specific aspect of your career would you like to discuss - job searching, skill development, or career planning?`

      case 'learning_guidance':
        const skill = intent.entities.skill || 'a new skill'
        return `I can help you learn ${skill}. Would you like me to suggest resources, create a learning plan, or track your progress?`

      case 'problem_solving':
        return `I'm here to help you solve problems. Could you provide more details about the issue you're facing? I can also search our community for similar problems and solutions.`

      case 'community_help':
        return `Our community has ${context.community.activeCommunities.length} active spaces. Would you like me to help you find relevant communities, draft a post, or connect with experts?`

      case 'memory_update':
        return `I'll remember that for you. Is there anything specific about your preferences or interests you'd like me to store?`

      default:
        return `I'm here to help you with tasks, goals, learning, career advice, or community engagement. What would you like to work on today?`
    }
  }

  // Update memory after conversation
  async updateMemory(
    userId: string,
    conversationId: string,
    message: string,
    response: string,
    context: AIContext,
    intent: Intent
  ): Promise<void> {
    // Extract and store user preferences from conversation
    if (intent.type === 'memory_update') {
      const preferences = this.extractPreferences(message)
      for (const pref of preferences) {
        await memoryService.updateUserMemory(
          userId,
          pref.key,
          pref.value,
          'preference',
          'user_explicit'
        )
      }
    }

    // Update conversation summary periodically
    const messageCount = await db.aIMessage.count({ where: { conversationId } })
    if (messageCount % 10 === 0) {
      await this.generateConversationSummary(conversationId)
    }
  }

  // Extract preferences from message
  private extractPreferences(message: string): Array<{ key: string; value: string }> {
    const preferences: Array<{ key: string; value: string }> = []
    const lowerMessage = message.toLowerCase()

    // Simple preference extraction patterns
    const patterns = [
      { regex: /i (?:like|prefer|enjoy) (.+)/i, key: 'interest' },
      { regex: /i (?:don't like|dislike|hate) (.+)/i, key: 'dislike' },
      { regex: /my (?:goal|objective) is to (.+)/i, key: 'goal' },
      { regex: /i want to (?:become|learn|master) (.+)/i, key: 'learning_goal' },
    ]

    for (const pattern of patterns) {
      const match = message.match(pattern.regex)
      if (match) {
        preferences.push({
          key: pattern.key,
          value: match[1].trim(),
        })
      }
    }

    return preferences
  }

  // Generate conversation summary
  private async generateConversationSummary(conversationId: string): Promise<void> {
    const messages = await db.aIMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      take: 20,
    })

    if (messages.length < 5) return

    // Simple summary generation (in production, use LLM)
    const summary = `Conversation with ${messages.length} messages. Topics discussed: ${messages.slice(0, 3).map(m => m.content.slice(0, 50)).join(', ')}...`

    await db.aIConversation.update({
      where: { id: conversationId },
      data: { summary },
    })
  }
}

export const aiContextService = new AIContextService()
