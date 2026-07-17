import { redirect } from 'next/navigation'

// Hackathon demo: redirect root directly to dashboard (no login required)
export default function Home() {
  redirect('/dashboard')
}
