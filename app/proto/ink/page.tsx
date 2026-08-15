'use client'

/**
 * PROTOTYPE — ink transition.  Route: /proto/ink
 *
 * One mechanism does two jobs. A mass grows under a fractal-noise displacement
 * filter, so its edge is lobed and irregular rather than a circle. That same mass
 * is used as a mask twice:
 *
 *   1. it paints the next ground colour  — the ink IS the new background
 *   2. it reveals the next scene's type  — the type exists only where ink is
 *
 * So the type does not fade in after the colour arrives. It is uncovered BY the
 * ink as the ink spreads. Nothing appears; things get revealed.
 *
 * PULL AND STRETCH: three lobes grow at different rates from different anchors,
 * and the displacement amount rises while the mass is moving and eases off as it
 * settles. Deterministic on scroll position, so scrubbing backward runs it in
 * reverse exactly — the brief requires reversible motion.
 *
 * Everything lives inside one SVG so the mask behaves the same across browsers;
 * CSS mask on HTML elements is still uneven in Safari.
 */

import React from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const WHITE = '#F7F7F3'
const BLACK = '#090909'
const SANS = `'Guggenheim Sans', system-ui, sans-serif`

type FlipProps = {
  id: string
  ground: string
  ink: string
  seed: number
  eyebrow: string
  head: string
  sub: string
}

export default function InkPrototype() {
  const root = React.useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      gsap.utils.toArray<HTMLElement>('[data-ink-scene]').forEach((scene) => {
        const lobes = scene.querySelectorAll<SVGCircleElement>('[data-lobe]')
        const disp = scene.querySelector<SVGFEDisplacementMapElement>('[data-disp]')!
        const turb = scene.querySelector<SVGFETurbulenceElement>('[data-turb]')!

        const tl = gsap.timeline({
          scrollTrigger: { trigger: scene, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
        })

        // The lobes grow at different rates and from different anchors, which is
        // what stops the mass reading as a circle. Radii are in viewport units so
        // the final state always covers, whatever the aspect ratio.
        lobes.forEach((lobe, i) => {
          tl.fromTo(
            lobe,
            { attr: { r: 0 } },
            { attr: { r: 78 + i * 16 }, ease: i === 0 ? 'power2.in' : 'power1.inOut', duration: 0.82 },
            i * 0.05,
          )
        })

        // Displacement rises while the mass is travelling and relaxes as it lands.
        // High displacement mid-move is the stretch; easing it off is the settle.
        tl.fromTo(
          disp,
          { attr: { scale: 3 } },
          { attr: { scale: 14 }, ease: 'none', duration: 0.5 },
          0,
        )
        tl.to(disp, { attr: { scale: 6 }, ease: 'power2.out', duration: 0.34 }, 0.56)

        // Drifting the noise field as it grows keeps the edge from looking stamped.
        tl.fromTo(
          turb,
          { attr: { baseFrequency: 0.05 } },
          { attr: { baseFrequency: 0.115 }, ease: 'none', duration: 0.9 },
          0,
        )
      })

      if (document.fonts?.ready) document.fonts.ready.then(() => ScrollTrigger.refresh())
    },
    { scope: root },
  )

  return (
    <div ref={root} style={{ fontFamily: SANS }}>
      <Badge />

      {/* opening ground */}
      <section style={{ height: '100vh', background: WHITE, color: BLACK, display: 'grid', placeItems: 'center' }}>
        <div style={{ textAlign: 'center', padding: '0 8vw' }}>
          <p style={{ font: `500 11px/1 ${SANS}`, letterSpacing: '.2em', textTransform: 'uppercase', opacity: 0.45, margin: '0 0 20px' }}>
            Ink test
          </p>
          <h1 style={{ fontStyle: 'italic', fontWeight: 400, fontSize: 'clamp(40px,7vw,120px)', lineHeight: 0.95, letterSpacing: '-0.03em', margin: 0 }}>
            Scroll.
          </h1>
        </div>
      </section>

      <InkFlip
        id="ink1"
        ground={WHITE}
        ink={BLACK}
        seed={7}
        eyebrow="01 — Versatile"
        head="I design the system."
        sub="Financing software used at scale."
      />

      <InkFlip
        id="ink2"
        ground={BLACK}
        ink={WHITE}
        seed={23}
        eyebrow="02 — Evidence"
        head="Then I ship it."
        sub="Answers you can check against the page they came from."
      />
    </div>
  )
}

function InkFlip({ id, ground, ink, seed, eyebrow, head, sub }: FlipProps) {
  const maskId = `${id}-mask`
  const filterId = `${id}-filter`
  const typeColor = ground // type is the colour of the ground it came from

  return (
    <section data-ink-scene id={id} style={{ height: '300vh', background: ground }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid slice"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        >
          <defs>
            {/* INK IN WATER, SHARP.
                Order matters. Blur first so the lobes merge into one organic mass,
                then CRUSH the alpha ramp with a colour matrix so that soft gradient
                snaps to a hard edge — this is what stops it reading as cloud. Only
                then displace, so the turbulence bites into an already-crisp boundary
                and produces filaments rather than haze. */}
            <filter id={filterId} x="-80%" y="-80%" width="260%" height="260%" colorInterpolationFilters="sRGB">
              <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="merged" />
              <feColorMatrix
                in="merged"
                type="matrix"
                values="1 0 0 0 0
                        0 1 0 0 0
                        0 0 1 0 0
                        0 0 0 26 -11"
                result="hard"
              />
              <feTurbulence
                data-turb
                type="turbulence"
                baseFrequency="0.05"
                numOctaves={6}
                seed={seed}
                result="noise"
              />
              <feDisplacementMap
                data-disp
                in="hard"
                in2="noise"
                scale="4"
                xChannelSelector="R"
                yChannelSelector="G"
                result="pushed"
              />
              {/* a second, tighter threshold cleans the edge the displacement chewed */}
              <feColorMatrix
                in="pushed"
                type="matrix"
                values="1 0 0 0 0
                        0 1 0 0 0
                        0 0 1 0 0
                        0 0 0 18 -7"
              />
            </filter>

            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
              <g filter={`url(#${filterId})`}>
                <circle data-lobe cx="38" cy="62" r="0" fill="#fff" />
                <circle data-lobe cx="61" cy="44" r="0" fill="#fff" />
                <circle data-lobe cx="47" cy="78" r="0" fill="#fff" />
              </g>
            </mask>
          </defs>

          {/* 1. the ink IS the next ground */}
          <rect x="0" y="0" width="100" height="100" fill={ink} mask={`url(#${maskId})`} />

          {/* 2. the same ink reveals the type. It is not fading in — it is being
                 uncovered, so it only exists where ink has already reached. */}
          <g mask={`url(#${maskId})`}>
            <text
              x="8"
              y="46"
              fill={typeColor}
              style={{
                font: `500 2.4px ${SANS}`,
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
                opacity: 0.6,
              }}
            >
              {eyebrow}
            </text>
            <text
              x="8"
              y="58"
              fill={typeColor}
              style={{
                fontFamily: `'Guggenheim Sans', system-ui, sans-serif`,
                fontStyle: 'italic',
                fontWeight: 500,
                fontSize: '9px',
                letterSpacing: '-0.3px',
              }}
            >
              {head}
            </text>
            <text
              x="8"
              y="66"
              fill={typeColor}
              style={{ font: `400 3px ${SANS}`, opacity: 0.75 }}
            >
              {sub}
            </text>
          </g>
        </svg>
      </div>
    </section>
  )
}

function Badge() {
  return (
    <div
      style={{
        position: 'fixed',
        top: 12,
        right: 16,
        zIndex: 50,
        font: `500 10px/1 ui-monospace, monospace`,
        letterSpacing: '.14em',
        textTransform: 'uppercase',
        opacity: 0.45,
        mixBlendMode: 'difference',
        color: '#fff',
      }}
    >
      Ink prototype
    </div>
  )
}
