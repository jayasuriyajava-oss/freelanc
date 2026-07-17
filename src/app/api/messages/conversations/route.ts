import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserId } from '@/lib/auth-server'

// ─── GET /api/messages/conversations ──────────────────────────────────────────

export async function GET(_req: NextRequest) {
  try {
    const currentUserId = await getCurrentUserId()
    if (!currentUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const participants = await db.chatParticipant.findMany({
      where: { userId: currentUserId },
      include: {
        conversation: {
          include: {
            participants: {
              include: {
                user: {
                  select: { id: true, name: true, username: true, avatarUrl: true, headline: true },
                },
              },
            },
            messages: {
              orderBy: { createdAt: 'desc' },
              take: 1,
              include: {
                sender: {
                  select: { id: true, name: true }
                },
              },
            },
          },
        },
      },
      orderBy: {
        conversation: { updatedAt: 'desc' },
      },
    })

    const conversations = participants.map(p => {
      const conv = p.conversation
      const otherParticipant = conv.participants.find(cp => cp.userId !== currentUserId)
      const lastMessage = conv.messages[0]

      return {
        id: conv.id,
        participants: conv.participants.map((cp: any) => ({
          id: cp.user.id,
          name: cp.user.name || '',
          username: cp.user.username,
          avatarUrl: cp.user.avatarUrl,
          headline: cp.user.headline,
        })),
        lastMessage: lastMessage ? {
          id: lastMessage.id,
          content: lastMessage.content,
          fileUrl: lastMessage.fileUrl,
          fileType: lastMessage.fileType,
          isRead: lastMessage.isRead,
          senderId: lastMessage.senderId,
          sender: {
            id: lastMessage.senderId,
            name: lastMessage.sender.name || '',
          },
          createdAt: lastMessage.createdAt.toISOString(),
        } : null,
        lastMessageAt: conv.updatedAt.toISOString(),
        unreadCount: (p.lastReadAt && conv.updatedAt > p.lastReadAt) ? 1 : (!p.lastReadAt && lastMessage ? 1 : 0),
        createdAt: conv.createdAt.toISOString(),
      }
    })

    return NextResponse.json({ conversations })
  } catch (error) {
    console.error('[GET /api/messages/conversations]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// ─── POST /api/messages/conversations ─────────────────────────────────────────
// Create or get existing conversation with a user

export async function POST(req: NextRequest) {
  try {
    const currentUserId = await getCurrentUserId()
    if (!currentUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { targetUserId } = await req.json()
    if (!targetUserId || targetUserId === currentUserId) {
      return NextResponse.json({ error: 'Invalid target user' }, { status: 400 })
    }

    // Check if conversation already exists between these two users
    // This is a simplified check assuming 1-on-1 chats only for now.
    const existingParticipant = await db.chatParticipant.findFirst({
      where: {
        userId: currentUserId,
        conversation: {
          participants: {
            some: { userId: targetUserId }
          }
        }
      },
      include: {
        conversation: true
      }
    })

    if (existingParticipant) {
      return NextResponse.json({ conversationId: existingParticipant.conversationId })
    }

    // Create new conversation
    const newConv = await db.chatConversation.create({
      data: {
        participants: {
          create: [
            { userId: currentUserId },
            { userId: targetUserId }
          ]
        }
      }
    })

    return NextResponse.json({ conversationId: newConv.id })
  } catch (error) {
    console.error('[POST /api/messages/conversations]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
