import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserId } from '@/lib/auth-server'

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get('q')?.trim()
    if (!q || q.length < 2) {
      return NextResponse.json({ results: [] })
    }

    const userId = await getCurrentUserId()

    // Search users
    const users = await db.user.findMany({
      where: {
        OR: [
          { name: { contains: q } },
          { username: { contains: q } },
          { headline: { contains: q } },
        ]
      },
      take: 5,
      select: { id: true, name: true, username: true, avatarUrl: true, headline: true }
    })

    // Search posts
    const posts = await db.post.findMany({
      where: {
        OR: [
          { title: { contains: q } },
          { content: { contains: q } },
        ]
      },
      take: 5,
      select: { id: true, title: true, content: true, author: { select: { name: true } } }
    })

    // Search jobs
    const jobs = await db.jobPost.findMany({
      where: {
        isActive: true,
        OR: [
          { title: { contains: q } },
          { description: { contains: q } },
        ]
      },
      take: 5,
      include: { company: { select: { name: true } } }
    })

    const results = [
      ...users.map(u => ({
        id: u.id,
        type: 'user' as const,
        title: u.name || 'Unknown',
        subtitle: u.username ? `@${u.username}` : u.headline || undefined,
        href: `/profile/${u.id}`,
        avatarUrl: u.avatarUrl
      })),
      ...posts.map(p => ({
        id: p.id,
        type: 'post' as const,
        title: p.title || p.content.slice(0, 60) + '...',
        subtitle: `by ${p.author.name}`,
        href: `/community/${p.id}`,
      })),
      ...jobs.map(j => ({
        id: j.id,
        type: 'job' as const,
        title: j.title,
        subtitle: j.company.name,
        href: `/jobs`,
      })),
    ]

    return NextResponse.json({ results })
  } catch (error) {
    console.error('[GET /api/search]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
