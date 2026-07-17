import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserId } from '@/lib/auth-server'

type Params = { params: Promise<{ id: string }> }

// ─── GET /api/messages/conversations/[id]/messages ────────────────────────────

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const currentUserId = await getCurrentUserId()
    if (!currentUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const { searchParams } = new URL(req.url)
    const cursor = searchParams.get('cursor')
    const limit = 50

    // Ensure user is participant
    const participant = await db.chatParticipant.findFirst({
      where: { conversationId: id, userId: currentUserId }
    })

    if (!participant) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Reset unread count by updating lastReadAt
    await db.chatParticipant.update({
      where: { id: participant.id },
      data: { lastReadAt: new Date() }
    })

    const messages = await db.chatMessage.findMany({
      where: { conversationId: id },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      include: {
        sender: {
          select: { id: true, name: true, username: true, avatarUrl: true, headline: true }
        }
      }
    })

    let nextCursor: string | null = null
    if (messages.length > limit) {
      const nextItem = messages.pop()
      nextCursor = nextItem!.id
    }

    const formatted = messages.map(m => ({
      id: m.id,
      content: m.content,
      fileUrl: m.fileUrl,
      fileType: m.fileType,
      isRead: m.isRead,
      senderId: m.senderId,
      sender: {
        id: m.senderId,
        name: m.sender.name || '',
        username: m.sender.username,
        avatarUrl: m.sender.avatarUrl,
        headline: m.sender.headline,
      },
      conversationId: m.conversationId,
      createdAt: m.createdAt.toISOString(),
    })).reverse() // Return in chronological order for UI

    return NextResponse.json({ messages: formatted, nextCursor })
  } catch (error) {
    console.error('[GET /api/messages/conversations/[id]/messages]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// ─── POST /api/messages/conversations/[id]/messages ───────────────────────────

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const currentUserId = await getCurrentUserId()
    if (!currentUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const { content, fileUrl, fileType } = await req.json()

    if (!content && !fileUrl) {
      return NextResponse.json({ error: 'Message content is required' }, { status: 400 })
    }

    const senderParticipant = await db.chatParticipant.findFirst({
      where: { conversationId: id, userId: currentUserId }
    })

    if (!senderParticipant) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const newMessage = await db.chatMessage.create({
      data: {
        content: content || '',
        fileUrl,
        fileType,
        senderId: currentUserId,
        conversationId: id,
      },
      include: {
        sender: {
          select: { id: true, name: true, username: true, avatarUrl: true, headline: true }
        }
      }
    })

    // Update conversation timestamp and reset lastReadAt for other participants to simulate unread
    await db.$transaction([
      db.chatConversation.update({
        where: { id },
        data: { updatedAt: new Date() }
      }),
      // We don't have unreadCount, we just let their lastReadAt be older than the new message
    ])

    const formatted = {
      id: newMessage.id,
      content: newMessage.content,
      fileUrl: newMessage.fileUrl,
      fileType: newMessage.fileType,
      isRead: newMessage.isRead,
      senderId: newMessage.senderId,
      sender: {
        id: newMessage.senderId,
        name: newMessage.sender.name || '',
        username: newMessage.sender.username,
        avatarUrl: newMessage.sender.avatarUrl,
        headline: newMessage.sender.headline,
      },
      conversationId: newMessage.conversationId,
      createdAt: newMessage.createdAt.toISOString(),
    }

    return NextResponse.json({ message: formatted })
  } catch (error) {
    console.error('[POST /api/messages/conversations/[id]/messages]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
