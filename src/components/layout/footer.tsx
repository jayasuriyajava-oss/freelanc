import * as React from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

interface FooterLink {
  label: string
  href: string
  isExternal?: boolean
}

interface FooterSection {
  title: string
  links: FooterLink[]
}

export interface FooterProps extends React.HTMLAttributes<HTMLElement> {
  sections?: FooterSection[]
  copyright?: string
  logo?: React.ReactNode
  appName?: string
  compact?: boolean
}

// ─── Component ───────────────────────────────────────────────────────────────

export function Footer({
  className,
  sections = [],
  copyright,
  logo,
  appName = 'LifeQuest AI',
  compact = false,
  ...props
}: FooterProps) {
  const year = new Date().getFullYear()

  if (compact) {
    return (
      <footer
        role="contentinfo"
        className={cn(
          'flex items-center justify-between px-6 py-4',
          'border-t border-[var(--border)] bg-[var(--background)]',
          'text-xs text-[var(--muted-foreground)]',
          className
        )}
        {...props}
      >
        <p>{copyright ?? `© ${year} ${appName}. All rights reserved.`}</p>
        <nav aria-label="Footer navigation">
          <ul className="flex items-center gap-4" role="list">
            <li>
              <Link
                href="/privacy"
                className="hover:text-[var(--foreground)] transition-colors duration-[var(--duration-fast)] focus-visible:outline-2 focus-visible:outline-[var(--ring)] rounded-[var(--radius-sm)]"
              >
                Privacy
              </Link>
            </li>
            <li>
              <Link
                href="/terms"
                className="hover:text-[var(--foreground)] transition-colors duration-[var(--duration-fast)] focus-visible:outline-2 focus-visible:outline-[var(--ring)] rounded-[var(--radius-sm)]"
              >
                Terms
              </Link>
            </li>
          </ul>
        </nav>
      </footer>
    )
  }

  return (
    <footer
      role="contentinfo"
      className={cn(
        'border-t border-[var(--border)] bg-[var(--card)]',
        'px-6 py-10',
        className
      )}
      {...props}
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-10">
        {/* Top: logo + sections */}
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-4">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-1 flex flex-col gap-3">
            <div>{logo}</div>
            <p className="text-sm font-semibold text-[var(--foreground)]">{appName}</p>
            <p className="text-sm text-[var(--muted-foreground)] leading-relaxed max-w-xs">
              Your AI-powered life management platform.
            </p>
          </div>

          {/* Sections */}
          {sections.map((section) => (
            <div key={section.title} className="flex flex-col gap-3">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--muted-foreground)]">
                {section.title}
              </h3>
              <ul role="list" className="flex flex-col gap-2">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      target={link.isExternal ? '_blank' : undefined}
                      rel={link.isExternal ? 'noopener noreferrer' : undefined}
                      className={cn(
                        'text-sm text-[var(--muted-foreground)]',
                        'hover:text-[var(--foreground)]',
                        'transition-colors duration-[var(--duration-fast)]',
                        'focus-visible:outline-2 focus-visible:outline-[var(--ring)] rounded-[var(--radius-sm)]'
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom: copyright */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-6 border-t border-[var(--border)]">
          <p className="text-xs text-[var(--muted-foreground)]">
            {copyright ?? `© ${year} ${appName}. All rights reserved.`}
          </p>
          <nav aria-label="Legal links">
            <ul className="flex items-center gap-4" role="list">
              {[
                { label: 'Privacy Policy', href: '/privacy' },
                { label: 'Terms of Service', href: '/terms' },
                { label: 'Cookie Policy', href: '/cookies' },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      'text-xs text-[var(--muted-foreground)]',
                      'hover:text-[var(--foreground)]',
                      'transition-colors duration-[var(--duration-fast)]',
                      'focus-visible:outline-2 focus-visible:outline-[var(--ring)] rounded-[var(--radius-sm)]'
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  )
}
