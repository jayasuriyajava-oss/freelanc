'use server'

import { db } from '@/lib/db'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function sendConnectionRequest(receiverId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // Prevent sending to self
  if (user.id === receiverId) throw new Error('Cannot connect with yourself')

  // Check if connection already exists
  const existingConnection = await db.connection.findFirst({
    where: {
      OR: [
        { userId: user.id, connectedId: receiverId },
        { userId: receiverId, connectedId: user.id },
      ]
    }
  })
  if (existingConnection) throw new Error('Already connected')

  // Create request
  const request = await db.connectionRequest.upsert({
    where: {
      senderId_receiverId: {
        senderId: user.id,
        receiverId
      }
    },
    update: {
      status: 'pending'
    },
    create: {
      senderId: user.id,
      receiverId
    }
  })

  // Create notification
  await db.notification.create({
    data: {
      type: 'connection_request',
      title: 'New Connection Request',
      body: `You have a new connection request`,
      userId: receiverId,
      link: '/profile/connections'
    }
  })

  revalidatePath('/profile')
  return request
}

export async function acceptConnectionRequest(requestId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const request = await db.connectionRequest.findUnique({ where: { id: requestId } })
  if (!request || request.receiverId !== user.id) throw new Error('Request not found')

  // Update request status
  await db.connectionRequest.update({
    where: { id: requestId },
    data: { status: 'accepted' }
  })

  // Create mutual connections (skip if already exist)
  await db.connection.createMany({
    data: [
      { userId: request.senderId, connectedId: request.receiverId },
      { userId: request.receiverId, connectedId: request.senderId }
    ],
  }).catch(() => {
    // Ignore duplicate connection errors
  })

  // Notify sender
  await db.notification.create({
    data: {
      type: 'connection_accepted',
      title: 'Connection Accepted',
      body: `Your connection request was accepted`,
      userId: request.senderId,
    }
  })

  revalidatePath('/profile')
}

export async function rejectConnectionRequest(requestId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const request = await db.connectionRequest.findUnique({ where: { id: requestId } })
  if (!request || request.receiverId !== user.id) throw new Error('Request not found')

  await db.connectionRequest.update({
    where: { id: requestId },
    data: { status: 'rejected' }
  })

  revalidatePath('/profile')
}

export async function removeConnection(connectedId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  await db.connection.deleteMany({
    where: {
      OR: [
        { userId: user.id, connectedId },
        { userId: connectedId, connectedId: user.id },
      ]
    }
  })

  // Also remove any pending or accepted requests between them
  await db.connectionRequest.deleteMany({
    where: {
      OR: [
        { senderId: user.id, receiverId: connectedId },
        { senderId: connectedId, receiverId: user.id }
      ]
    }
  })

  revalidatePath('/profile')
}
