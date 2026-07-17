import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserId } from '@/lib/auth-server'
import { aiContextService } from '@/services/ai-context.service'
import { memoryService } from '@/services/memory.service'

type Params = { params: Promise<{ conversationId: string }> }

// POST /api/ai/conversations/[conversationId]/messages - Send message and get AI response
export async function POST(req: NextRequest, { params }: Params) {
  try {
    const userId = await getCurrentUserId()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { conversationId } = await params
    const { content } = await req.json()

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 })
    }

    // Verify conversation ownership
    const conversation = await db.aIConversation.findUnique({
      where: { id: conversationId },
    })

    if (!conversation || conversation.userId !== userId) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
    }

    // Store user message
    const userMessage = await db.aIMessage.create({
      data: {
        conversationId,
        role: 'user',
        content: content.trim(),
      },
    })

    // Build full context
    const context = await memoryService.buildFullContext(userId, conversationId)

    // Detect intent
    const intent = await aiContextService.detectIntent(content, context)

    // Generate AI response
    const aiResponse = await aiContextService.generateResponse(content, context, intent)

    // Store AI message with context
    const assistantMessage = await db.aIMessage.create({
      data: {
        conversationId,
        role: 'assistant',
        content: aiResponse,
        context: {
          intent: intent.type,
          confidence: intent.confidence,
          entities: intent.entities,
        },
        metadata: {
          userId,
          timestamp: new Date().toISOString(),
        },
      },
    })

    // Update memory asynchronously
    aiContextService.updateMemory(userId, conversationId, content, aiResponse, context, intent).catch(console.error)

    // Update conversation timestamp
    await db.aIConversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    })

    return NextResponse.json({
      userMessage: {
        id: userMessage.id,
        role: userMessage.role,
        content: userMessage.content,
        createdAt: userMessage.createdAt.toISOString(),
      },
      assistantMessage: {
        id: assistantMessage.id,
        role: assistantMessage.role,
        content: assistantMessage.content,
        context: assistantMessage.context,
        createdAt: assistantMessage.createdAt.toISOString(),
      },
      intent: {
        type: intent.type,
        confidence: intent.confidence,
        entities: intent.entities,
      },
    })
  } catch (error) {
    console.error('[POST /api/ai/conversations/[conversationId]/messages]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
