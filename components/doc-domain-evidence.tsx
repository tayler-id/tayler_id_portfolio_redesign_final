'use client'

import React from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { useMotionPreference } from '@/hooks/use-reduced-motion'
import { ImageLightbox, type LightboxItem } from './image-lightbox'

type Theme = 'dark' | 'light'

interface ModeShot {
  id: string
  label: string
  caption: string
  dark?: string
  light?: string
}

const shots: ModeShot[] = [
  {
    id: 'empty',
    label: 'Empty',
    caption:
      'Cold-start chat against a fresh corpus. The agent does nothing speculative. No canned suggestions, no inferred intent. Until a user asks, there is nothing to ground.',
    dark: '/assets/doc-domain/chat-empty.png',
  },
  {
    id: 'bluf',
    label: 'BLUF',
    caption:
      'Bottom-Line-Up-Front response format: verdict first, then evidence, then fix, then safety warnings. Same shape every answer so the reader can scan once and decide whether to keep reading or act.',
    dark: '/assets/doc-domain/bluf-response.png',
  },
  {
    id: 'citations',
    label: 'Citations',
    caption:
      'Every claim carries a citation chip mapped to its source span. Expand the chip and the inline references resolve to the original document, page, and section. No hallucinated authority.',
    dark: '/assets/doc-domain/bluf-citations-expanded.png',
  },
  {
    id: 'gap',
    label: 'Gap',
    caption:
      'Reasoning surfaces every step: Analyzing Query → Broad Search → Analyzing Results. When confidence drops below 85% the agent stops, names the gap explicitly ("Information not found"), and refuses to guess. The verdict is "I cannot find this information in the provided manuals," not a hallucinated answer.',
    dark: '/assets/doc-domain/gap-detection.png',
  },
  {
    id: 'items-empty',
    label: 'Items, empty',
    caption:
      'The item list before anything is ingested. The empty state names what to do next rather than showing a decorative illustration.',
    dark: '/assets/doc-domain/items-empty.png',
    light: '/assets/doc-domain/items-empty-light.png',
  },
  {
    id: 'item-details',
    label: 'Item details',
    caption:
      'One item in full: its documents, its extracted metadata, and the trail of what the agent has read about it.',
    dark: '/assets/doc-domain/item-details.png',
    light: '/assets/doc-domain/item-details-light.png',
  },
  {
    id: 'verify',
    label: 'Verify',
    caption:
      'Click any citation and the answer splits into source view. The PDF renders with bounding boxes drawn on the exact span the model quoted. Verification by direct comparison, not by trust.',
    dark: '/assets/doc-domain/split-view-bounding-box.png',
    light: '/assets/doc-domain/split-view-bounding-box-light.png',
  },
  {
    id: 'upload',
    label: 'Upload',
    caption:
      'Gap-detection drives upload. When confidence drops below 85%, the agent surfaces an upload prompt instead of guessing. AI limits become collaborative moments where the user fills the missing context.',
    dark: '/assets/doc-domain/add-documents-modal.png',
    light: '/assets/doc-domain/add-documents-modal-light.png',
  },
  {
    id: 'dashboard',
    label: 'Dashboard',
    caption:
      'Items dashboard groups every domain entity (instruments, contracts, claims, whatever the deployment is) with their indexed corpus. Same shell across domains; the agent is reused, not rebuilt.',
    dark: '/assets/doc-domain/items-dashboard.png',
    light: '/assets/doc-domain/items-dashboard-light.png',
  },
  {
    id: 'combinations',
    label: 'Combos',
    caption:
      'Stitch multiple items into one queryable workflow. The agent reasons across the joined corpus and returns one BLUF answer with citations spanning every source in the combination.',
    dark: '/assets/doc-domain/combinations.png',
  },
  {
    id: 'admin',
    label: 'Admin',
    caption:
      'RBAC-scoped admin view. Roles, access, and audit trail (the same primitives that ship in Rayni) surfaced here as the framework default, since high-stakes deployments need them on day one.',
    dark: '/assets/doc-domain/admin-users.png',
  },
]

export function DocDomainEvidence() {
  const motionPref = useMotionPreference()
  const noAnimation = motionPref !== 'regular'
  // Default to a view that has both a dark and a light capture, so the colour
  // toggle is visible and functional on load rather than hidden until you
  // happen to pick the right tab.
  const [activeId, setActiveId] = React.useState(
    (shots.find((s) => s.dark && s.light) ?? shots[0]).id
  )
  const [theme, setTheme] = React.useState<Theme>('dark')
  const [lightboxOpen, setLightboxOpen] = React.useState(false)
  const active = shots.find((s) => s.id === activeId) ?? shots[0]
  const activeIndex = shots.findIndex((s) => s.id === active.id)
  const hasDark = Boolean(active.dark)
  const hasLight = Boolean(active.light)
  const effectiveTheme: Theme =
    theme === 'dark' && hasDark ? 'dark' : hasLight ? 'light' : 'dark'
  const src = (effectiveTheme === 'dark' ? active.dark : active.light) as string

  const lightboxItems: LightboxItem[] = shots.map((s) => ({
    src: (s.dark ?? s.light) as string,
    label: s.label,
    caption: s.caption,
  }))

  return (
    <figure
      className="space-y-5"
      aria-labelledby="doc-domain-evidence-caption"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-border/60 pb-3">
        <div
          role="tablist"
          aria-label="Document Domain Agents states"
          className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.9375rem]"
        >
          {shots.map((shot) => {
            const isActive = shot.id === activeId
            return (
              <button
                key={shot.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`doc-domain-mode-panel-${shot.id}`}
                id={`doc-domain-mode-tab-${shot.id}`}
                onClick={() => setActiveId(shot.id)}
                className={`whitespace-nowrap transition-colors py-1 border-b-2 ${
                  isActive
                    ? 'text-primary border-primary'
                    : 'text-muted-foreground border-transparent hover:text-foreground'
                }`}
              >
                {shot.label}
              </button>
            )
          })}
        </div>

        {hasDark && hasLight && (
          <div role="group" aria-label="Colour mode" className="flex items-center gap-4">
            {(['dark', 'light'] as Theme[]).map((t) => {
              const pressed = effectiveTheme === t
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => setTheme(t)}
                  className={
                    pressed
                      ? 'border-b border-foreground pb-0.5 text-base font-medium text-foreground'
                      : 'border-b border-transparent pb-0.5 text-base text-muted-foreground hover:text-foreground transition-colors'
                  }
                >
                  {t === 'dark' ? 'Dark' : 'Light'}
                </button>
              )
            })}
          </div>
        )}
      </div>

      <button
        type="button"
        id={`doc-domain-mode-panel-${active.id}`}
        role="tabpanel"
        aria-labelledby={`doc-domain-mode-tab-${active.id}`}
        aria-label={`Open enlarged view of ${active.label}`}
        onClick={() => setLightboxOpen(true)}
        className="in-monitor scroll-tilt relative block w-full text-left cursor-zoom-in"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-black">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${active.id}-${effectiveTheme}`}
              initial={noAnimation ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={noAnimation ? { opacity: 1 } : { opacity: 0 }}
              transition={noAnimation ? { duration: 0 } : { duration: 0.25, ease: 'easeOut' }}
              className="absolute inset-0"
            >
              <Image
                src={src}
                alt={`Document Domain Agents · ${active.label} (${effectiveTheme})`}
                fill
                sizes="(min-width: 1024px) 768px, 100vw"
                className="object-cover object-center"
                priority={active.id === shots[0].id && effectiveTheme === 'dark'}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </button>

      <figcaption
        id="doc-domain-evidence-caption"
        className="text-sm text-muted-foreground leading-relaxed max-w-2xl"
      >
        <span className=" text-foreground mr-2">
          {active.label}.
        </span>
        {active.caption}
      </figcaption>

      <ImageLightbox
        items={lightboxItems}
        index={activeIndex}
        open={lightboxOpen}
        onIndexChange={(i) => setActiveId(shots[i].id)}
        onOpenChange={setLightboxOpen}
      />
    </figure>
  )
}
