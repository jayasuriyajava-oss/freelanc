import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserId } from '@/lib/auth-server'

type Params = { params: Promise<{ id: string }> }

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const currentUserId = await getCurrentUserId()
    if (!currentUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const { coverLetter, resumeUrl } = await req.json()

    const job = await db.jobPost.findUnique({ where: { id } })
    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 })
    }

    const existingApplication = await db.jobApplication.findFirst({
      where: { jobId: id, userId: currentUserId }
    })

    if (existingApplication) {
      return NextResponse.json({ error: 'Already applied' }, { status: 400 })
    }

    const application = await db.jobApplication.create({
      data: {
        jobId: id,
        userId: currentUserId,
        coverLetter: coverLetter || null,
        resumeUrl: resumeUrl || null,
        status: 'applied'
      }
    })

    return NextResponse.json({ success: true, applicationId: application.id })
  } catch (error) {
    console.error('[POST /api/jobs/[id]/apply]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
