'use client'

/**
 * Real device-viewport captures, taken at exactly 1194x834 and 393x852 with a
 * headless browser rather than cropped from a desktop screenshot, so the phone
 * frame shows the layout a phone actually gets.
 *
 * The tablet frame shows the capture first and swaps in the live game on
 * demand, so the section always looks right and never boots a WebGL context
 * and an audio graph just because someone scrolled past.
 */

import { DeviceFrame, DeviceCaption } from './device-frame'

const URL = 'https://breakpoint.tayler.id/'

export function BreakpointShowcase() {
  return (
    <div className="space-y-12">
      <figure>
        <DeviceFrame
          device="ipad"
          src="/assets/breakpoint/ipad.webp"
          url={URL}
          alt="Breakpoint title screen on a tablet in landscape, showing the ink-and-paint court"
          className="scroll-zoom w-full max-w-3xl"
        />
        <DeviceCaption href={URL} linkLabel="Play it">
          Tablet, landscape. Mouse or trackpad moves the paddle, space smashes,
          P pauses.
        </DeviceCaption>
      </figure>

      <div className="grid gap-12 sm:grid-cols-[minmax(0,13rem)_1fr] sm:gap-14">
        <figure>
          <DeviceFrame
            device="iphone"
            src="/assets/breakpoint/phone.webp"
            url={URL}
            alt="Breakpoint on a phone in portrait, the court running the full height of the screen"
            className="scroll-left mx-auto w-full max-w-[13rem] sm:mx-0"
          />
          <DeviceCaption href={URL} linkLabel="Play it">
            Phone, portrait. The court reflows to the taller screen.
          </DeviceCaption>
        </figure>

        <dl className="scroll-rows self-start divide-y divide-border border-t border-border">
          {[
            ['Renderer', 'Three.js, the only runtime dependency in the project'],
            ['Audio', 'Synthesised at runtime; no sample files anywhere'],
            ['Levels', 'A seeded procedural generator, so a pattern has a name'],
            ['Art', 'Hand-made ink murals; splatter stains where it lands'],
            [
              'Architecture',
              'The game knows nothing about the DOM and reports through one event contract',
            ],
          ].map(([term, def]) => (
            <div key={term} className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr] sm:gap-5">
              <dt className="label">{term}</dt>
              <dd className="text-base text-foreground/80">{def}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
