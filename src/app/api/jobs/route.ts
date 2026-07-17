import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserId } from '@/lib/auth-server'

// ─── GET /api/jobs ────────────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  try {
    const currentUserId = await getCurrentUserId()
    const { searchParams } = new URL(req.url)
    
    const search = searchParams.get('search')
    const type = searchParams.get('type')
    const level = searchParams.get('level')
    const isRemote = searchParams.get('isRemote')
    const cursor = searchParams.get('cursor')
    const limit = 20

    let whereClause: any = { isActive: true }

    if (search) {
      whereClause.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { company: { name: { contains: search } } },
      ]
    }
    
    if (type) whereClause.jobType = type
    if (level) whereClause.experienceLevel = level
    if (isRemote !== null) whereClause.isRemote = isRemote === 'true'

    const jobs = await db.jobPost.findMany({
      where: whereClause,
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      include: {
        company: true,
        _count: { select: { applications: true } },
        ...(currentUserId ? { applications: { where: { userId: currentUserId }, select: { id: true } } } : {}),
      },
    })

    let nextCursor: string | null = null
    if (jobs.length > limit) {
      const nextItem = jobs.pop()
      nextCursor = nextItem!.id
    }

    const formattedJobs = jobs.map((job) => ({
      ...job,
      skills: JSON.parse(job.skills as string || '[]'),
      hasApplied: currentUserId ? (job as any).applications?.length > 0 : false,
      applications: undefined,
      createdAt: job.createdAt.toISOString(),
      updatedAt: job.updatedAt.toISOString(),
    }))

    return NextResponse.json({ jobs: formattedJobs, nextCursor })
  } catch (error) {
    console.error('[GET /api/jobs]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
