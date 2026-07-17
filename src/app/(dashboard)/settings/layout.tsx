'use client'

import * as React from 'react'
import { SettingsLayout } from '@/components/layout/settings-layout'
import { SETTINGS_NAV_ITEMS } from '@/constants/layout'

export default function SettingsRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // SETTINGS_NAV_ITEMS is defined as a readonly array in constants, so we cast it for the prop.
  const items = [...SETTINGS_NAV_ITEMS]

  return (
    <SettingsLayout
      title="Settings"
      description="Manage your account settings and preferences."
      navItems={items}
    >
      {children}
    </SettingsLayout>
  )
}
