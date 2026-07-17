import { db } from '@/lib/db'
import { getCurrentUserId } from '@/lib/auth-server'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ConversationContext {
  conversationId?: string
  recentMessages: Array<{ role: string; content: string; timestamp: string }>
  currentTopic?: string
}

export interface SessionContext {
  recentConversations: Array<{ id: string; title: string; timestamp: string }>
  activeTasks: Array<{ id: string; title: string; priority: string }>
  activeGoals: Array<{ id: string; title: string; progress: number }>
  recentActivity: Array<{ type: string; description: string; timestamp: string }>
}

export interface UserMemory {
  id: string
  key: string
  value: string
  category: string
  confidence: number
  source: string
  expiresAt?: Date
}

export interface CommunityContext {
  recentPosts: Array<{ id: string; title: string; category: string; timestamp: string }>
  activeCommunities: Array<{ id: string; name: string; memberCount: number }>
  unreadMessages: number
  pendingConnections: number
}

export interface AIContext {
  conversation: ConversationContext
  session: SessionContext
  userMemory: UserMemory[]
  community: CommunityContext
  userProfile: {
    name: string
    email: string
    role: string
    level: number
    xp: number
  }
}

// ─── Memory Service ─────────────────────────────────────────────────────────────

export class MemoryService {
  // Level 1: Conversation Memory
  async getConversationContext(conversationId: string): Promise<ConversationContext> {
    const messages = await db.aIMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        role: true,
        content: true,
        createdAt: true,
      },
    })

    return {
      conversationId,
      recentMessages: messages.map((m: any) => ({
        role: m.role,
        content: m.content,
        timestamp: m.createdAt.toISOString(),
      })),
    }
  }

  // Level 2: Session Memory
  async getSessionContext(userId: string): Promise<SessionContext> {
    // Recent AI conversations
    const recentConversations = await db.aIConversation.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      take: 5,
      select: {
        id: true,
        title: true,
        updatedAt: true,
      },
    })

    // Active tasks
    const activeTasks = await db.task.findMany({
      where: { 
        goal: { userId },
        completedAt: null,
      },
      orderBy: { dueDate: 'asc' },
      take: 5,
      select: {
        id: true,
        title: true,
        priority: true,
      },
    })

    // Active goals
    const activeGoals = await db.goal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        title: true,
        progress: true,
      },
    })

    // Recent activity (posts, comments, etc.)
    const recentPosts = await db.post.findMany({
      where: { authorId: userId },
      orderBy: { createdAt: 'desc' },
      take: 3,
      select: {
        id: true,
        title: true,
        createdAt: true,
      },
    })

    const recentActivity = recentPosts.map(p => ({
      type: 'post',
      description: p.title || 'Created a post',
      timestamp: p.createdAt.toISOString(),
    }))

    return {
      recentConversations: recentConversations.map((c: any) => ({
        id: c.id,
        title: c.title || 'Untitled',
        timestamp: c.updatedAt.toISOString(),
      })),
      activeTasks: activeTasks.map((t: any) => ({
        id: t.id,
        title: t.title,
        priority: t.priority,
      })),
      activeGoals: activeGoals.map((g: any) => ({
        id: g.id,
        title: g.title,
        progress: g.progress,
      })),
      recentActivity,
    }
  }

  // Level 3: Long-term Memory
  async getUserMemory(userId: string, category?: string): Promise<UserMemory[]> {
    const where: any = { userId }
    if (category) where.category = category

    const memories = await db.userMemory.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
    })

    return memories.map((m: any) => ({
      id: m.id,
      key: m.key,
      value: m.value,
      category: m.category,
      confidence: m.confidence,
      source: m.source,
      expiresAt: m.expiresAt || undefined,
    }))
  }

  async updateUserMemory(
    userId: string,
    key: string,
    value: string,
    category: string,
    source: string = 'ai_inferred',
    confidence: number = 1.0
  ): Promise<void> {
    await db.userMemory.upsert({
      where: {
        userId_key: { userId, key },
      },
      create: {
        userId,
        key,
        value,
        category,
        source,
        confidence,
      },
      update: {
        value,
        confidence,
        updatedAt: new Date(),
      },
    })
  }

  // Level 4: Global Knowledge
  async getCommunityContext(userId: string): Promise<CommunityContext> {
    // Recent posts in user's communities
    const recentPosts = await db.post.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        title: true,
        category: true,
        createdAt: true,
      },
    })

    // Active communities (spaces)
    const activeCommunities = await db.space.findMany({
      take: 5,
      select: {
        id: true,
        name: true,
        _count: {
          select: { members: true },
        },
      },
    })

    // Unread messages count
    const unreadMessages = await db.chatMessage.count({
      where: {
        conversation: {
          participants: {
            some: { userId },
          },
        },
        senderId: { not: userId },
      },
    })

    // Pending connections
    const pendingConnections = await db.connectionRequest.count({
      where: {
        receiverId: userId,
        status: 'pending',
      },
    })

    return {
      recentPosts: recentPosts.map(p => ({
        id: p.id,
        title: p.title || 'Untitled',
        category: p.category,
        timestamp: p.createdAt.toISOString(),
      })),
      activeCommunities: activeCommunities.map(c => ({
        id: c.id,
        name: c.name,
        memberCount: c._count.members,
      })),
      unreadMessages,
      pendingConnections,
    }
  }

  async searchGlobalKnowledge(query: string): Promise<any[]> {
    // Search posts, comments, and other content
    const posts = await db.post.findMany({
      where: {
        OR: [
          { title: { contains: query } },
          { content: { contains: query } },
        ],
      },
      take: 10,
      select: {
        id: true,
        title: true,
        content: true,
        category: true,
        authorId: true,
      },
    })

    // Fetch author names separately
    const authorIds = [...new Set(posts.map(p => p.authorId))]
    const authors = await db.user.findMany({
      where: { id: { in: authorIds } },
      select: { id: true, name: true },
    })
    const authorMap = new Map(authors.map(a => [a.id, a.name]))

    return posts.map(p => ({
      type: 'post',
      id: p.id,
      title: p.title,
      content: p.content,
      category: p.category,
      author: authorMap.get(p.authorId) || 'Unknown',
    }))
  }

  // Build Full Context
  async buildFullContext(userId: string, conversationId?: string): Promise<AIContext> {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        email: true,
        role: true,
        level: true,
        xp: true,
      },
    })

    if (!user) {
      throw new Error('User not found')
    }

    const [conversation, session, userMemory, community] = await Promise.all([
      conversationId ? this.getConversationContext(conversationId) : Promise.resolve({ recentMessages: [] }),
      this.getSessionContext(userId),
      this.getUserMemory(userId),
      this.getCommunityContext(userId),
    ])

    return {
      conversation,
      session,
      userMemory,
      community,
      userProfile: {
        name: user.name || 'User',
        email: user.email,
        role: user.role,
        level: user.level,
        xp: user.xp,
      },
    }
  }
}

export const memoryService = new MemoryService()
