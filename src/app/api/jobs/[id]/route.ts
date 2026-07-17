import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserId } from '@/lib/auth-server'

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const currentUserId = await getCurrentUserId()
    const { id } = await params

    const job = await db.jobPost.findUnique({
      where: { id },
      include: {
        company: true,
        _count: { select: { applications: true } },
        ...(currentUserId ? { applications: { where: { userId: currentUserId }, select: { id: true, status: true } } } : {}),
      },
    })

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 })
    }

    const formattedJob = {
      ...job,
      skills: JSON.parse(job.skills as string || '[]'),
      hasApplied: currentUserId ? (job as any).applications?.length > 0 : false,
      applicationStatus: currentUserId && (job as any).applications?.length > 0 ? (job as any).applications[0].status : null,
      applications: undefined,
      createdAt: job.createdAt.toISOString(),
      updatedAt: job.updatedAt.toISOString(),
    }

    return NextResponse.json({ job: formattedJob })
  } catch (error) {
    console.error('[GET /api/jobs/[id]]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
