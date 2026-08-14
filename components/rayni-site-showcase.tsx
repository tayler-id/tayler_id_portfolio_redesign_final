'use client'

/**
 * The rayni.ai marketing site, which Tayler designed and built. It runs live in
 * the frames rather than as a screenshot. Rayni's own brand lives inside the
 * frames; that is product imagery, not this site's chrome, so its serif and its
 * green stay where they belong.
 */

import { BrowserFrame, DeviceFrame, DeviceCaption } from './device-frame'

const URL = 'https://www.rayni.ai/'

export function RayniSiteShowcase() {
  return (
    <div className="space-y-12">
      <figure>
        <BrowserFrame
          liveUrl={URL}
          url="www.rayni.ai"
          alt="The Rayni marketing site, which I designed and built, running live"
          className="scroll-zoom measure-media w-full"
        />
        <DeviceCaption href={URL} linkLabel="Open rayni.ai">
          The marketing site, live and scrollable here. I designed and built it:
          the positioning, the type, the layout, the product shots, and the
          front end. The screen inside its hero is the real answer surface,
          mid-run, showing its work as it searches the documents.
        </DeviceCaption>
      </figure>

      <div className="grid gap-12 sm:grid-cols-[minmax(0,13rem)_1fr] sm:gap-14">
        <figure>
          <DeviceFrame
            device="iphone"
            url={URL}
            alt="The Rayni marketing site on a phone in portrait, live"
            className="scroll-right mx-auto w-full max-w-[13rem] sm:mx-0"
          />
          <DeviceCaption href={URL} linkLabel="Open rayni.ai">
            Same site, phone width. Also live.
          </DeviceCaption>
        </figure>

        <dl className="scroll-rows self-start divide-y divide-border border-t border-border">
          {[
            [
              'What I did',
              'Designed and built the marketing site, and designed the product it sells',
            ],
            [
              'Who it is for',
              'Lab technicians and field service engineers who have to operate an instrument correctly the first time',
            ],
            [
              'The design problem',
              'Not retrieval. Designing for a system that is confidently wrong sometimes, so every claim has to be checkable',
            ],
            [
              'Trust surface',
              'Split-screen verification, streaming responses, and citations that deep-link to exact coordinates in the source PDF',
            ],
            [
              'The honest answer',
              'Below an 85% confidence floor the product asks for the missing document instead of guessing',
            ],
            [
              'Design system',
              '50+ components in Storybook, carrying hierarchy through colour layering and elevation instead of border lines',
            ],
          ].map(([term, def]) => (
            <div key={term} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr] sm:gap-5">
              <dt className="label">{term}</dt>
              <dd className="text-base text-foreground/80">{def}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
