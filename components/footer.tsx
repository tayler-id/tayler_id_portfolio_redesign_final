'use client'

import React from 'react'

// Text links in the mono voice. No circular icon buttons, no gradient wash,
// no floating particles.
const links = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/tayler-ramsay/' },
  { label: 'GitHub', href: 'https://github.com/tayler-id?tab=repositories' },
  { label: 'X', href: 'https://x.com/tayler_ramsay' },
  { label: 'Email', href: 'mailto:ramsay.tayler@gmail.com' },
]

export function Footer() {
  const year = 2026

  return (
    <footer className="relative border-t border-border py-12">
      <div className="shell relative z-10">
        <div className="grid gap-8 lg:grid-cols-[7rem_1fr_auto] lg:gap-12">
          <div className="label">tayler.id</div>

          <div className="max-w-md">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Designed and built by Tayler Ramsay. Type is Helvetica Neue and
              JetBrains Mono. No template, and every number on this site is one
              I can show you the source of.
            </p>
          </div>

          <nav aria-label="Elsewhere">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 lg:justify-end">
              {links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target={link.href.startsWith('http') ? '_blank' : undefined}
                    rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="label border-b border-transparent pb-0.5 hover:border-foreground hover:text-foreground transition-colors focus-ring"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-wrap items-baseline justify-between gap-4 border-t border-border pt-5">
          <span className="label">
            &copy; {year} Tayler Ramsay
          </span>
          <span className="label">
            York County, Pennsylvania / Remote
          </span>
        </div>
      </div>
    </footer>
  )
}
