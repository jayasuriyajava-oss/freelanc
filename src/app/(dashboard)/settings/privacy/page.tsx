'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardBody, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import { FADE_IN_UP } from '@/constants/motion'
import { cn } from '@/lib/utils'

function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (c: boolean) => void; label: string; description: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-[var(--border)] last:border-0 last:pb-0">
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium text-[var(--foreground)]">{label}</span>
        <span className="text-xs text-[var(--muted-foreground)]">{description}</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
          checked ? "bg-[var(--primary)]" : "bg-[var(--muted)]"
        )}
      >
        <span className={cn("pointer-events-none block h-4 w-4 rounded-full bg-white shadow-lg ring-0 transition-transform", checked ? "translate-x-4" : "translate-x-0")} />
      </button>
    </div>
  )
}

export default function PrivacySettingsPage() {
  const { toast } = useToast()
  const [isSaving, setIsSaving] = React.useState(false)

  const [settings, setSettings] = React.useState({
    publicProfile: false,
    showActivity: false,
    allowDataSharing: true,
  })

  const update = (key: keyof typeof settings) => (val: boolean) => setSettings(p => ({ ...p, [key]: val }))

  const handleSave = async () => {
    setIsSaving(true)
    await new Promise(r => setTimeout(r, 600))
    toast({ title: 'Privacy settings saved', variant: 'success' })
    setIsSaving(false)
  }

  return (
    <motion.div variants={FADE_IN_UP} className="max-w-2xl flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Privacy &amp; Visibility</CardTitle>
          <p className="text-sm text-[var(--muted-foreground)]">Control who can see your profile and activity.</p>
        </CardHeader>
        <CardBody className="pt-0 flex flex-col">
          <Toggle checked={settings.publicProfile} onChange={update('publicProfile')} label="Public Profile" description="Allow anyone to view your profile and achievements." />
          <Toggle checked={settings.showActivity} onChange={update('showActivity')} label="Activity Feed" description="Share your completed tasks and goals on the community feed." />
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Data &amp; Personalization</CardTitle>
          <p className="text-sm text-[var(--muted-foreground)]">Manage how we use your data to improve your experience.</p>
        </CardHeader>
        <CardBody className="pt-0 flex flex-col">
          <Toggle checked={settings.allowDataSharing} onChange={update('allowDataSharing')} label="Analytics Data" description="Allow us to collect anonymous usage data to improve LifeQuest AI." />
        </CardBody>
        <CardFooter className="bg-[var(--muted)]/30 border-t border-[var(--border)] px-6 py-4 flex justify-between items-center">
          <Button variant="ghost" className="text-[var(--destructive)] hover:text-[var(--destructive)] hover:bg-[var(--destructive)]/10">
            Export My Data
          </Button>
          <Button onClick={handleSave} isLoading={isSaving} leadingIcon={<Save className="size-4" />}>
            Save privacy settings
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  )
}
