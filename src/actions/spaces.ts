'use server'

import { db } from '@/lib/db'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function requestSpace(data: {
  name: string
  category: string
  description: string
  purpose: string
  visibility: 'public' | 'private'
  approvalRequired: boolean
  rules: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const space = await db.space.create({
    data: {
      name: data.name,
      category: data.category,
      description: data.description,
      purpose: data.purpose,
      visibility: data.visibility,
      approvalRequired: data.approvalRequired,
      rules: JSON.stringify(data.rules ? data.rules.split('\n').filter(Boolean) : []),
      status: 'pending',
      ownerId: user.id,
    }
  })

  // Add the owner as a member automatically
  await db.spaceMember.create({
    data: {
      spaceId: space.id,
      userId: user.id,
      role: 'owner'
    }
  })

  revalidatePath('/communities')
  return space
}

export async function joinSpace(spaceId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const space = await db.space.findUnique({ where: { id: spaceId } })
  if (!space) throw new Error('Space not found')

  if (space.approvalRequired) {
    // Create join request
    await db.spaceRequest.upsert({
      where: { spaceId_userId: { spaceId, userId: user.id } },
      update: { status: 'pending' },
      create: { spaceId, userId: user.id }
    })
  } else {
    // Join directly
    await db.spaceMember.upsert({
      where: { spaceId_userId: { spaceId, userId: user.id } },
      update: {},
      create: { spaceId, userId: user.id, role: 'member' }
    })
  }

  revalidatePath('/communities')
}
