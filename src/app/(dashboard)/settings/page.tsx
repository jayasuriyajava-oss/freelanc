'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { FADE_IN_UP, STAGGER_CHILDREN } from '@/constants/motion'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/providers/auth-provider'

export default function SettingsPage() {
  const { user } = useAuth()

  return (
    <motion.div
      variants={STAGGER_CHILDREN}
      initial="initial"
      animate="animate"
      className="flex flex-col gap-6 max-w-4xl mx-auto w-full"
    >
      <motion.div variants={FADE_IN_UP}>
        <h1 className="text-3xl font-bold text-[var(--foreground)] tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your account preferences and application settings.</p>
      </motion.div>

      <motion.div variants={FADE_IN_UP}>
        <Card className="bg-[var(--card)]/60 backdrop-blur-md">
          <CardHeader>
            <CardTitle>Profile Details</CardTitle>
          </CardHeader>
          <CardBody className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-[var(--foreground)]">Name</label>
                <input 
                  type="text" 
                  defaultValue={user?.name || ''} 
                  className="px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md outline-none focus:border-[var(--primary)] text-sm" 
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-[var(--foreground)]">Email Address</label>
                <input 
                  type="email" 
                  defaultValue={user?.email || ''} 
                  disabled
                  className="px-3 py-2 bg-[var(--muted)]/50 border border-[var(--border)] rounded-md outline-none text-sm text-[var(--muted-foreground)] cursor-not-allowed" 
                />
              </div>
            </div>
            
            <div className="pt-4 flex justify-end">
              <Button>Save Changes</Button>
            </div>
          </CardBody>
        </Card>
      </motion.div>

      <motion.div variants={FADE_IN_UP}>
        <Card className="bg-[var(--card)]/60 backdrop-blur-md">
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardBody className="flex flex-col gap-4">
            <div className="flex items-center justify-between py-2 border-b border-[var(--border)]/50">
              <div>
                <p className="font-medium text-sm">Email Notifications</p>
                <p className="text-xs text-[var(--muted-foreground)]">Receive daily summaries and updates.</p>
              </div>
              <input type="checkbox" className="accent-[var(--primary)] size-4" defaultChecked />
            </div>
            <div className="flex items-center justify-between py-2 border-b border-[var(--border)]/50">
              <div>
                <p className="font-medium text-sm">Task Reminders</p>
                <p className="text-xs text-[var(--muted-foreground)]">Push notifications for upcoming deadlines.</p>
              </div>
              <input type="checkbox" className="accent-[var(--primary)] size-4" defaultChecked />
            </div>
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="font-medium text-sm">AI Coach Suggestions</p>
                <p className="text-xs text-[var(--muted-foreground)]">Proactive advice from your AI assistant.</p>
              </div>
              <input type="checkbox" className="accent-[var(--primary)] size-4" defaultChecked />
            </div>
          </CardBody>
        </Card>
      </motion.div>

      <motion.div variants={FADE_IN_UP}>
        <Card className="bg-[var(--card)]/60 backdrop-blur-md border-purple-500/20">
          <CardHeader>
            <CardTitle>Data Management</CardTitle>
          </CardHeader>
          <CardBody className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[var(--muted)]/30 rounded-[var(--radius-lg)] border border-[var(--border)]">
              <div>
                <p className="font-medium text-sm text-[var(--foreground)]">Export Data</p>
                <p className="text-xs text-[var(--muted-foreground)] mt-1">Download all your life data (goals, tasks, habits, journal) as a JSON file.</p>
              </div>
              <a href="/api/export" download>
                <Button variant="outline" size="sm">Download JSON</Button>
              </a>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[var(--muted)]/30 rounded-[var(--radius-lg)] border border-[var(--border)]">
              <div>
                <p className="font-medium text-sm text-[var(--foreground)]">Import Data</p>
                <p className="text-xs text-[var(--muted-foreground)] mt-1">Restore your data from a previous JSON export.</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => alert('Import coming soon!')}>Upload JSON</Button>
            </div>
          </CardBody>
        </Card>
      </motion.div>
    </motion.div>
  )
}
