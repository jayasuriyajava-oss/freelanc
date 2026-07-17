'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Moon, Sun, Monitor } from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card'
import { useTheme } from '@/providers/theme-provider'
import { cn } from '@/lib/utils'
import { FADE_IN_UP } from '@/constants/motion'

export default function AppearanceSettingsPage() {
  const { theme, setTheme } = useTheme()

  const THEMES = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ] as const

  return (
    <motion.div variants={FADE_IN_UP} className="max-w-2xl flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Appearance</CardTitle>
          <p className="text-sm text-[var(--muted-foreground)]">Customize the look and feel of LifeQuest AI.</p>
        </CardHeader>
        <CardBody className="pt-0">
          <div className="flex flex-col gap-3">
            <span className="text-sm font-medium">Theme Preferences</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {THEMES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTheme(t.value)}
                  className={cn(
                    "flex flex-col items-center gap-3 p-4 rounded-[var(--radius-xl)] border-2 transition-all duration-200",
                    theme === t.value 
                      ? "border-[var(--primary)] bg-[var(--primary)]/5" 
                      : "border-[var(--border)] hover:border-[var(--primary)]/50 hover:bg-[var(--accent)]"
                  )}
                >
                  <div className={cn(
                    "size-12 rounded-full flex items-center justify-center",
                    theme === t.value ? "bg-[var(--primary)] text-white" : "bg-[var(--muted)] text-[var(--foreground)]"
                  )}>
                    <t.icon className="size-6" />
                  </div>
                  <span className="font-medium text-sm">{t.label}</span>
                </button>
              ))}
            </div>
          </div>
        </CardBody>
      </Card>
    </motion.div>
  )
}
