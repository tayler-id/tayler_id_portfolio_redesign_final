'use client'

/**
 * PROTOTYPE — Round 3 motion proof, Scene 1.
 *
 * This is not the site. It shares nothing with components/hero-section.tsx and
 * renders none of the old chrome. The brief gates the full build behind an
 * approved motion proof (line 47), so the direction gets proven here first and
 * the real implementation happens after, once.
 *
 * Route: /proto/hero
 *
 * TYPEFACE IS NOT SETTLED (answer key U1). The display voice is Romie, Ogg or
 * IvyPresto — all paid, none licensed. Everything below runs on a placeholder.
 * Swap PROTO_DISPLAY to change it; nothing else needs to move.
 */

import React from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Placeholder faces, pending U1. Zodiak is used on exactly one word.
const PROTO_DISPLAY = 'Gambetta'
const ACCENT_FACE = 'Zodiak'

type Entrance = 'rise' | 'lateral' | 'settle'

const LINE_ONE: Array<[string, Entrance]> = [
  ['I', 'settle'],
  ['design', 'lateral'],
  ['the', 'settle'],
  ['system.', 'rise'],
]
const LINE_TWO: Array<[string, Entrance]> = [
  ['Then', 'lateral'],
  ['I', 'settle'],
  ['ship', 'rise'],
  ['it.', 'settle'],
]

const ACCENT = new Set(['design'])
const EMPHASIS = new Set(['system.', 'ship'])

const FROM: Record<Entrance, gsap.TweenVars> = {
  rise: { yPercent: 118, skewY: 5, opacity: 0 },
  lateral: { x: '14vw', skewX: 4, opacity: 0 },
  settle: { opacity: 0, scale: 0.95 },
}

export default function HeroPrototype() {
  const root = React.useRef<HTMLDivElement>(null)
  const runway = React.useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      const words = gsap.utils.toArray<HTMLElement>('[data-word]')
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: runway.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
        },
      })

      // ENTER 0-18% / BUILD 18-40%
      words.forEach((el, i) => {
        const kind = (el.dataset.entrance ?? 'settle') as Entrance
        const at = (i / words.length) * 0.34
        tl.from(el, { ...FROM[kind], duration: 0.16, ease: 'expo.out' }, at)
        if (EMPHASIS.has(el.dataset.word ?? '')) {
          tl.fromTo(
            el,
            { fontVariationSettings: '"wght" 380' },
            { fontVariationSettings: '"wght" 520', duration: 0.16, ease: 'expo.out' },
            at,
          )
        }
      })

      tl.from('[data-eyebrow]', { y: 10, duration: 0.12, ease: 'expo.out' }, 0)
      tl.from('[data-lede]', { opacity: 0, y: 20, duration: 0.12, ease: 'expo.out' }, 0.3)
      // HOLD 40-72% — nothing moves.
      tl.to({}, { duration: 0.32 }, 0.4)
      tl.from('[data-tail]', { opacity: 0, y: 24, duration: 0.14, ease: 'expo.out' }, 0.74)
    },
    { scope: root },
  )

  return (
    <div ref={root} style={{ background: '#F7F7F3', color: '#090909' }}>
      <div
        style={{
          position: 'fixed',
          top: 12,
          right: 16,
          zIndex: 50,
          font: '500 10px/1 ui-monospace, monospace',
          letterSpacing: '.14em',
          textTransform: 'uppercase',
          opacity: 0.45,
        }}
      >
        Prototype · Scene 1 · type unset
      </div>

      <div ref={runway} style={{ height: '240vh' }}>
        <div
          style={{
            position: 'sticky',
            top: 0,
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            overflow: 'hidden',
            containerType: 'inline-size',
          }}
        >
          <div style={{ width: '100%', padding: '0 clamp(24px, 5vw, 96px)' }}>
            <p
              data-eyebrow
              style={{
                font: `500 clamp(10px,0.78vw,13px)/1.75 'Guggenheim Sans', system-ui, sans-serif`,
                letterSpacing: '.19em',
                textTransform: 'uppercase',
                opacity: 0.55,
                margin: '0 0 clamp(20px,2.4vw,34px)',
              }}
            >
              Tayler Ramsay
              <br />
              Product Design · Front-End · Applied AI
            </p>

            <h1
              style={{
                fontFamily: `'${PROTO_DISPLAY}', Georgia, serif`,
                fontStyle: 'italic',
                fontSize: 'min(clamp(72px, 10vw, 250px), 9.4cqw)',
                lineHeight: 0.88,
                letterSpacing: '-0.025em',
                margin: '0 0 clamp(24px,3vw,44px)',
                fontWeight: 400,
              }}
            >
              <Line words={LINE_ONE} />
              <Line words={LINE_TWO} />
            </h1>

            <div
              style={{
                display: 'flex',
                gap: 'clamp(24px,4vw,64px)',
                alignItems: 'flex-end',
                flexWrap: 'wrap',
              }}
            >
              <p
                data-lede
                style={{
                  font: `400 clamp(15px,1.15vw,19px)/1.55 'Guggenheim Sans', system-ui, sans-serif`,
                  maxWidth: '34rem',
                  margin: 0,
                  opacity: 0.82,
                }}
              >
                I work on complex products where the workflow, interface, and
                production code have to agree. At Synchrony, that means financing
                software used at scale. Outside work, I build AI products and the
                systems behind them.
              </p>

              <div
                data-tail
                style={{
                  font: `500 clamp(11px,0.82vw,13px)/1 'Guggenheim Sans', system-ui, sans-serif`,
                  letterSpacing: '.14em',
                  textTransform: 'uppercase',
                  opacity: 0.6,
                }}
              >
                Scroll ↓
              </div>
            </div>
          </div>
        </div>
      </div>

      <section
        style={{
          height: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#090909',
          color: '#F7F7F3',
          font: `400 14px/1.6 'Guggenheim Sans', system-ui, sans-serif`,
        }}
      >
        <p style={{ opacity: 0.5, letterSpacing: '.14em', textTransform: 'uppercase', fontSize: 11 }}>
          Scene 2 — particle logo — blocked on the logo SVG
        </p>
      </section>
    </div>
  )
}

function Line({ words }: { words: Array<[string, Entrance]> }) {
  return (
    <span style={{ display: 'flex', flexWrap: 'nowrap', alignItems: 'flex-end', whiteSpace: 'nowrap' }}>
      {words.map(([word, kind], i) => (
        <span
          key={i}
          style={{
            display: 'block',
            overflow: 'hidden',
            marginRight: i === words.length - 1 ? 0 : '0.18em',
          }}
        >
          <span
            data-word={word}
            data-entrance={kind}
            style={{
              display: 'inline-block',
              willChange: 'transform',
              fontVariationSettings: '"wght" 380',
              // The one word that carries the accent face.
              fontFamily: ACCENT.has(word)
                ? `'${ACCENT_FACE}', Georgia, serif`
                : undefined,
            }}
          >
            {word}
          </span>
        </span>
      ))}
    </span>
  )
}
