'use client'

/**
 * PadLab cannot be embedded, it sends `Content-Security-Policy:
 * frame-ancestors 'none'`, which is the correct call for an app holding a
 * user's recordings. So this is real device-sized captures in a drawn iPhone,
 * with a switcher so a visitor can walk the actual screens.
 */

import React from 'react'
import { DeviceFrame, DeviceCaption } from './device-frame'

const screens = [
  {
    id: 'board',
    label: 'Board',
    src: '/assets/padlab/screenshot-board.webp',
    alt: 'PadLab board: a 4x4 pad grid mid-performance with one pad lit and playing',
    note:
      'The pad grid, mid-performance. Grid size, bank switching, stereo meters and a panic stop all sit above the pads, because during a take you need them without hunting.',
  },
  {
    id: 'voice',
    label: 'Voice Lab',
    src: '/assets/padlab/screenshot-voice-lab.webp',
    alt: 'PadLab Voice Lab: microphone permission explanation above record controls and a level meter',
    note:
      'The microphone request explains itself before the browser prompt appears: what is recorded, where it is written, and when the microphone is released. Consent is a design surface, not a dialog.',
  },
  {
    id: 'sequencer',
    label: 'Beats',
    src: '/assets/padlab/screenshot-sequencer.webp',
    alt: 'PadLab step sequencer: a pattern grid with per-step velocity',
    note:
      'The step sequencer. Velocity per step, quantised triggering, and a transport that stays reachable with one thumb.',
  },
  {
    id: 'native',
    label: 'Native iOS',
    src: '/assets/padlab/native-projects.webp',
    alt: 'PadLab native iOS build: the projects list',
    note:
      'The native Swift build, same product model. Boards live on the device; a backup file moves them between the two implementations.',
  },
]

export function PadLabShowcase() {
  const [active, setActive] = React.useState(0)
  const current = screens[active]

  return (
    <div className="grid gap-10 sm:grid-cols-[minmax(0,15rem)_1fr] sm:gap-12 lg:gap-16">
      <figure className="order-2 sm:order-1">
        <DeviceFrame
          device="iphone"
          src={current.src}
          alt={current.alt}
          className="scroll-left mx-auto w-full max-w-[15rem] sm:mx-0"
        />
        <DeviceCaption href="https://padlab-a69.pages.dev" linkLabel="Open PadLab">
          PadLab / {current.label}. Installable to the Home Screen.
        </DeviceCaption>
      </figure>

      <div className="order-1 space-y-6 sm:order-2">
        {/* Screen switcher. Selection is a brighter surface and heavier type,
            never an outline. */}
        <div
          role="tablist"
          aria-label="PadLab screens"
          className="flex flex-wrap border-b border-border"
        >
          {screens.map((screen, index) => {
            const selected = index === active
            return (
              <button
                key={screen.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActive(index)}
                className={[
                  'label -mb-px px-3 py-2.5 transition-colors focus-ring',
                  selected
                    ? 'bg-card font-bold text-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                ].join(' ')}
              >
                {screen.label}
              </button>
            )
          })}
        </div>

        <p
          aria-live="polite"
          className="max-w-lg text-sm sm:text-base leading-relaxed text-foreground/80"
        >
          {current.note}
        </p>

        <dl className="scroll-rows max-w-lg divide-y divide-border border-t border-border">
          {[
            ['Web build', 'TypeScript, no framework, no runtime dependencies'],
            ['iOS build', 'Swift + SwiftUI, UIKit where touch latency demanded it'],
            ['Storage', 'IndexedDB for structure, OPFS for audio; nothing uploaded'],
            ['Measured', '18.4 ms median trigger latency, p95 18.5 ms'],
          ].map(([term, def]) => (
            <div key={term} className="grid grid-cols-[7rem_1fr] gap-4 py-2.5">
              <dt className="label pt-0.5">{term}</dt>
              <dd className="text-sm text-foreground/80">{def}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
