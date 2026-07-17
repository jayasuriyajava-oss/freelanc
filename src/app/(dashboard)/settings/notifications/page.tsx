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

export default function NotificationsSettingsPage() {
  const { toast } = useToast()
  const [isSaving, setIsSaving] = React.useState(false)

  const [settings, setSettings] = React.useState({
    emailDaily: true,
    emailWeekly: true,
    pushReminders: true,
    pushSocial: false,
    inAppMilestones: true,
  })

  const update = (key: keyof typeof settings) => (val: boolean) => setSettings(p => ({ ...p, [key]: val }))

  const handleSave = async () => {
    setIsSaving(true)
    await new Promise(r => setTimeout(r, 600))
    toast({ title: 'Notification preferences saved', variant: 'success' })
    setIsSaving(false)
  }

  return (
    <motion.div variants={FADE_IN_UP} className="max-w-2xl flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Email Notifications</CardTitle>
          <p className="text-sm text-[var(--muted-foreground)]">Control what emails you receive from us.</p>
        </CardHeader>
        <CardBody className="pt-0 flex flex-col">
          <Toggle checked={settings.emailDaily} onChange={update('emailDaily')} label="Daily Summary" description="Receive a daily summary of your tasks and progress." />
          <Toggle checked={settings.emailWeekly} onChange={update('emailWeekly')} label="Weekly Report" description="Get a weekly analytics report on your productivity." />
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Push Notifications</CardTitle>
          <p className="text-sm text-[var(--muted-foreground)]">Manage notifications sent to your device.</p>
        </CardHeader>
        <CardBody className="pt-0 flex flex-col">
          <Toggle checked={settings.pushReminders} onChange={update('pushReminders')} label="Task Reminders" description="Get notified before a task is due." />
          <Toggle checked={settings.pushSocial} onChange={update('pushSocial')} label="Social Activity" description="When someone interacts with your shared goals." />
          <Toggle checked={settings.inAppMilestones} onChange={update('inAppMilestones')} label="Milestones & XP" description="Receive celebratory alerts when you level up." />
        </CardBody>
        <CardFooter className="bg-[var(--muted)]/30 border-t border-[var(--border)] px-6 py-4 flex justify-end">
          <Button onClick={handleSave} isLoading={isSaving} leadingIcon={<Save className="size-4" />}>
            Save preferences
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  )
}
