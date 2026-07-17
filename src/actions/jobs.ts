'use server'

import { db } from '@/lib/db'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createJobPost(data: any) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // We need a company for the job post. Let's create or find one.
  let company = await db.company.findFirst({
    where: { name: data.companyName, ownerId: user.id }
  })

  if (!company) {
    company = await db.company.create({
      data: {
        name: data.companyName,
        logoUrl: data.companyLogo,
        ownerId: user.id,
      }
    })
  } else if (data.companyLogo && company.logoUrl !== data.companyLogo) {
    // Update logo if it changed
    company = await db.company.update({
      where: { id: company.id },
      data: { logoUrl: data.companyLogo }
    })
  }

  const job = await db.jobPost.create({
    data: {
      title: data.title,
      description: data.description,
      jobType: data.employmentType,
      experienceLevel: data.experienceLevel,
      salaryMin: data.salaryMin ? parseInt(data.salaryMin) : null,
      salaryMax: data.salaryMax ? parseInt(data.salaryMax) : null,
      currency: data.currency || 'USD',
      location: data.location,
      isRemote: data.workplaceType === 'remote',
      skills: JSON.stringify(data.skills), // Schema currently has skills as String default("[]")
      companyId: company.id,
      isActive: data.status === 'published'
    }
  })

  revalidatePath('/jobs')
  return job
}
