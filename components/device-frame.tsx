'use client'

/**
 * Device frames, drawn in CSS rather than dropped in as PNG mockups, so they
 * stay crisp at any size, scale with the layout, and weigh nothing.
 *
 * Two content modes:
 *   - `src`  renders a real screen capture (for products that refuse to be
 *            framed, PadLab sends `frame-ancestors 'none'`).
 *   - `url`  renders the live site in an iframe at its true logical viewport
 *            and scales it down to fit the glass, so the embedded site lays
 *            itself out as a phone or a tablet rather than as a squeezed
 *            desktop. Live embeds are click-to-start: two WebGL canvases
 *            booting on page load is not a thing to do to a visitor.
 */

import React from 'react'
import Image from 'next/image'

type DeviceKind = 'iphone' | 'ipad'

// Logical viewport in CSS px, and the physical outer proportions of the body.
const SPEC = {
  iphone: {
    // iPhone 15 Pro: 393 x 852pt screen
    viewport: { w: 393, h: 852 },
    bezel: 11, // px of body around the glass, at logical scale
    outerRadius: 54,
    screenRadius: 44,
  },
  ipad: {
    // iPad Pro 11", landscape: 1194 x 834pt screen
    viewport: { w: 1194, h: 834 },
    bezel: 26,
    outerRadius: 40,
    screenRadius: 18,
  },
} as const

interface DeviceFrameProps {
  device: DeviceKind
  /** Static screen capture. Must match the device's screen aspect ratio. */
  src?: string
  /** Live site to embed and scale. */
  url?: string
  alt: string
  /** Shown over the glass before a live embed is started. */
  posterSrc?: string
  className?: string
  priority?: boolean
  /** Draw the Dynamic Island. Only correct when the screen content leaves
      room for it, which captures and embeds generally do not. */
  showIsland?: boolean
}

export function DeviceFrame({
  device,
  src,
  url,
  alt,
  posterSrc,
  className,
  priority = false,
  showIsland = false,
}: DeviceFrameProps) {
  const spec = SPEC[device]
  const { w: vw, h: vh } = spec.viewport
  const outerW = vw + spec.bezel * 2
  const outerH = vh + spec.bezel * 2

  const hostRef = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(0)

  // Scale the logical viewport to whatever width the frame ended up at.
  React.useEffect(() => {
    const el = hostRef.current
    if (!el) return
    const measure = () => setScale(el.clientWidth / vw)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [vw])

  return (
    <div className={className}>
      <div
        // The body of the device. Graphite, never an accent colour.
        className="relative w-full bg-[hsl(26_10%_16%)] shadow-[0_1px_0_hsl(38_46%_97%/0.35)_inset,0_18px_40px_-24px_hsl(26_18%_9%/0.45)]"
        style={{
          aspectRatio: `${outerW} / ${outerH}`,
          borderRadius: `${(spec.outerRadius / outerW) * 100}%  / ${
            (spec.outerRadius / outerH) * 100
          }%`,
          padding: `${(spec.bezel / outerW) * 100}%`,
        }}
      >
        {/* The glass */}
        <div
          ref={hostRef}
          className="relative h-full w-full overflow-hidden bg-black"
          style={{
            borderRadius: `${(spec.screenRadius / vw) * 100}% / ${
              (spec.screenRadius / vh) * 100
            }%`,
          }}
        >
          {/* A live url means a live embed, immediately interactive. No click
              gate: the point of putting a real product in a frame is that you
              can touch it. `loading="lazy"` keeps it from booting a WebGL
              context and an audio graph until it is actually near the
              viewport. A still is only used when the product refuses to be
              framed at all. */}
          {url ? (
            <iframe
              src={url}
              title={alt}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups"
              className="absolute left-0 top-0 border-0"
              style={{
                width: vw,
                height: vh,
                transform: `scale(${scale || 0.0001})`,
                transformOrigin: 'top left',
              }}
            />
          ) : (
            (src || posterSrc) && (
              <Image
                src={(src || posterSrc) as string}
                alt={alt}
                fill
                sizes="(min-width: 1024px) 40rem, 90vw"
                priority={priority}
                className="object-cover object-top"
              />
            )
          )}
        </div>

        {/* Dynamic Island, drawn rather than photographed. Off by default:
            neither a PWA manifest capture nor an embedded site reserves space
            for it, so drawing one sits on top of real UI. The silhouette,
            corner radius and side hardware already read as a phone. */}
        {device === 'iphone' && showIsland && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 bg-black"
            style={{
              top: `${((spec.bezel + 11) / outerH) * 100}%`,
              width: `${(122 / outerW) * 100}%`,
              height: `${(36 / outerH) * 100}%`,
              borderRadius: '999px',
            }}
          />
        )}

        {/* Side hardware */}
        {device === 'iphone' && (
          <>
            <div
              aria-hidden="true"
              className="absolute -left-[0.9%] w-[0.9%] bg-[hsl(26_8%_28%)]"
              style={{ top: '17%', height: '5%', borderRadius: '2px 0 0 2px' }}
            />
            <div
              aria-hidden="true"
              className="absolute -left-[0.9%] w-[0.9%] bg-[hsl(26_8%_28%)]"
              style={{ top: '25%', height: '9%', borderRadius: '2px 0 0 2px' }}
            />
            <div
              aria-hidden="true"
              className="absolute -right-[0.9%] w-[0.9%] bg-[hsl(26_8%_28%)]"
              style={{ top: '23%', height: '12%', borderRadius: '0 2px 2px 0' }}
            />
          </>
        )}

        {device === 'ipad' && (
          <div
            aria-hidden="true"
            className="absolute -top-[0.7%] h-[0.7%] bg-[hsl(26_8%_28%)]"
            style={{ left: '18%', width: '7%', borderRadius: '2px 2px 0 0' }}
          />
        )}
      </div>
    </div>
  )
}

/**
 * A browser window, for products that live on the desktop web rather than on a
 * device. Square corners like the rest of the site, one hairline, and neutral
 * grey window dots: coloured traffic lights would put saturated colour on
 * chrome, which this system does not do.
 */
export function BrowserFrame({
  src,
  alt,
  url,
  liveUrl,
  className,
}: {
  src?: string
  alt: string
  /** Shown in the address bar. Display text only. */
  url: string
  /** When set, the window embeds the real site instead of a capture. */
  liveUrl?: string
  className?: string
}) {
  return (
    <div className={className}>
      <div className="w-full border border-border bg-card">
        {/* Window chrome */}
        <div className="flex items-center gap-3 border-b border-border px-3 py-2">
          <div className="flex shrink-0 gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[hsl(0_0%_82%)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[hsl(0_0%_82%)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[hsl(0_0%_82%)]" />
          </div>
          <div className="min-w-0 flex-1 truncate bg-background px-2 py-1 text-center text-xs text-muted-foreground">
            {url}
          </div>
          <div className="w-10 shrink-0" aria-hidden="true" />
        </div>

        {/* Viewport. Live when a url is given, otherwise the capture,
            anchored to the top the way a page loads. */}
        <div className="relative aspect-[1440/900] w-full overflow-hidden bg-white">
          {liveUrl ? (
            <BrowserViewport url={liveUrl} title={alt} />
          ) : (
            src && (
              <Image
                src={src}
                alt={alt}
                fill
                sizes="(min-width: 1024px) 48rem, 100vw"
                className="object-cover object-top"
              />
            )
          )}
        </div>
      </div>
    </div>
  )
}

/** Scales a 1440x900 logical desktop viewport down into the window. */
function BrowserViewport({ url, title }: { url: string; title: string }) {
  const host = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(0)

  React.useEffect(() => {
    const el = host.current
    if (!el) return
    const measure = () => setScale(el.clientWidth / 1440)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div ref={host} className="absolute inset-0 overflow-hidden">
      <iframe
        src={url}
        title={title}
        loading="lazy"
        sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups"
        className="absolute left-0 top-0 border-0"
        style={{
          width: 1440,
          height: 900,
          transform: `scale(${scale || 0.0001})`,
          transformOrigin: 'top left',
        }}
      />
    </div>
  )
}

/**
 * A caption in the site's mono voice, plus the link out. Kept next to the
 * frame rather than inside it, so the glass only ever shows the product.
 */
export function DeviceCaption({
  children,
  href,
  linkLabel = 'Open full screen',
}: {
  children: React.ReactNode
  href?: string
  linkLabel?: string
}) {
  return (
    <figcaption className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
      <span className="label leading-relaxed">
        {children}
      </span>
      {href && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="group label border-b border-border pb-0.5 text-foreground hover:border-foreground transition-colors focus-ring"
        >
          {linkLabel}{' '}
          <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-0.5">
            ↗
          </span>
        </a>
      )}
    </figcaption>
  )
}
