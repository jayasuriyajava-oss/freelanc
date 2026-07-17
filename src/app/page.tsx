import { redirect } from 'next/navigation'
import { isDemoMode } from '@/lib/demo-config'

// In demo mode, redirect to community feed
// Otherwise redirect to dashboard
export default function Home() {
  if (isDemoMode()) {
    redirect('/community')
  }
  redirect('/dashboard')
}
