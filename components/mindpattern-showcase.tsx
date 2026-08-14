'use client'

import { DeviceFrame, DeviceCaption } from './device-frame'

const URL = 'https://mindpattern.ai/'

export function MindPatternShowcase() {
  return (
    <div className="space-y-10">
      <figure>
        <DeviceFrame
          device="ipad"
          src="/assets/mindpattern/ipad.webp"
          url={URL}
          alt="MindPattern's public reading surface on a tablet, showing the live wire of indexed findings"
          className="scroll-zoom w-full max-w-3xl"
        />
        <DeviceCaption href={URL} linkLabel="Open mindpattern.ai">
          The public reading surface, live. What it is showing was gathered,
          researched and written by the pipeline this morning.
        </DeviceCaption>
      </figure>

      <dl className="scroll-rows max-w-2xl divide-y divide-border border-t border-border">
        {[
          [
            'The pipeline',
            'A twelve-phase Python run: collect across eight sources, dispatch thirteen research agents in parallel, synthesise, publish, post.',
          ],
          [
            'The harness',
            'A second loop that finds bugs in the first one, writes the fix test-first, reviews its own pull request, and merges it.',
          ],
          [
            'The surface',
            'Next.js. A tool call returns React components rendered inside the conversation: finding cards, source tables, health dashboards. Not text describing data.',
          ],
          [
            'The dressing',
            'An intelligence-dossier aesthetic: monospace throughout, manila palette, stamped badges, grid-paper texture.',
          ],
        ].map(([term, def]) => (
          <div key={term} className="grid gap-2 py-3.5 sm:grid-cols-[8rem_1fr] sm:gap-6">
            <dt className="label pt-0.5">{term}</dt>
            <dd className="text-sm sm:text-base leading-relaxed text-foreground/80">
              {def}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
