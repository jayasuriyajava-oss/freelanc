'use server'

import { db } from '@/lib/db'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createOrGetConversation(targetUserId: string): Promise<string> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  if (user.id === targetUserId) throw new Error('Cannot message yourself')

  // Check if conversation already exists
  const existing = await db.chatParticipant.findFirst({
    where: {
      userId: user.id,
      conversation: {
        participants: {
          some: { userId: targetUserId }
        }
      }
    }
  })

  if (existing) return existing.conversationId

  // Create new conversation
  const conv = await db.chatConversation.create({
    data: {
      participants: {
        create: [
          { userId: user.id },
          { userId: targetUserId }
        ]
      }
    }
  })

  return conv.id
}

export async function sendMessage(conversationId: string, content: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // Verify user is participant
  const participant = await db.chatParticipant.findUnique({
    where: {
      conversationId_userId: {
        conversationId,
        userId: user.id
      }
    }
  })
  if (!participant) throw new Error('Not a participant')

  const message = await db.chatMessage.create({
    data: {
      conversationId,
      senderId: user.id,
      content
    },
    include: {
      sender: {
        select: { id: true, name: true, avatarUrl: true }
      }
    }
  })

  // Update conversation timestamp
  await db.chatConversation.update({
    where: { id: conversationId },
    data: { lastMessageAt: new Date() }
  })

  return message
}
