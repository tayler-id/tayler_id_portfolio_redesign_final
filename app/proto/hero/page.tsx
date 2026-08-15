'use client'

/**
 * PROTOTYPE — Round 3 motion proof.  Route: /proto/hero
 *
 * Shares nothing with the old site. Scenes are proven here, then promoted.
 *
 * Scene 1  hero typography
 * Scene 3  type-to-color — WORK becomes the magenta ground
 * Scene 4  Versatile chapter — 3 projects advancing right-to-left in one pin
 *
 * TYPE: Guggenheim Sans throughout — the family already in the project.
 */

import React from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Guggenheim Sans — the family already in the project. Display uses its italic.
const DISPLAY = `'Guggenheim Sans', system-ui, sans-serif`
const DISPLAY_STYLE = 'italic' as const
const SANS = `'Guggenheim Sans', system-ui, sans-serif`

const PAPER = '#F7F7F3'
const INK = '#090909'
const MAGENTA = '#FF2DAA'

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

const EMPHASIS = new Set(['system.', 'ship'])

const FROM: Record<Entrance, gsap.TweenVars> = {
  rise: { yPercent: 118, opacity: 0 },
  lateral: { x: '14vw', opacity: 0 },
  settle: { opacity: 0, scale: 0.95 },
}

const VERSATILE = [
  {
    n: '01',
    title: 'Versatile Apply',
    problem:
      'One consumer application has to reach 35+ lenders without 35 forms, 35 redirects and 35 compliance gauntlets.',
    stat: '+157%',
    statLabel: 'near-prime approvals at high-adoption merchants',
    img: '/assets/versatile/apply/retail-mobile/mobile-synchrony-decision.png',
  },
  {
    n: '02',
    title: 'Versatile Transact',
    problem:
      'Apply is the surface a consumer sees once. Transact is the surface the merchant lives in every day.',
    stat: '$43M+',
    statLabel: 'financing managed in a single 7-day window',
    img: '/assets/versatile/apply/retail-mobile/mobile-td-welcome.png',
  },
  {
    n: '03',
    title: 'OnboardIQ',
    problem:
      'Merchant onboarding ate a cross-functional team: five days of meetings per partner, configs drifting over Slack.',
    stat: '5 days → 2 hours',
    statLabel: '500 locations onboarded in one session',
    img: '/assets/versatile/apply/retail-mobile/mobile-synchrony-welcome.png',
  },
]

export default function Prototype() {
  const root = React.useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      /* ---------- Scene 1 — hero ---------- */
      const words = gsap.utils.toArray<HTMLElement>('[data-word]')
      const hero = gsap.timeline({
        scrollTrigger: { trigger: '#s1', start: 'top top', end: 'bottom bottom', scrub: 0.5 },
      })
      words.forEach((el, i) => {
        const kind = (el.dataset.entrance ?? 'settle') as Entrance
        const at = (i / words.length) * 0.34
        hero.from(el, { ...FROM[kind], duration: 0.16, ease: 'expo.out' }, at)
        if (EMPHASIS.has(el.dataset.word ?? '')) {
          hero.fromTo(
            el,
            { fontWeight: 400 },
            { fontWeight: 600, duration: 0.16, ease: 'expo.out' },
            at,
          )
        }
      })
      hero.from('[data-eyebrow]', { y: 10, duration: 0.12, ease: 'expo.out' }, 0)
      hero.from('[data-lede]', { opacity: 0, y: 20, duration: 0.12, ease: 'expo.out' }, 0.3)
      hero.to({}, { duration: 0.32 }, 0.4) // HOLD — nothing moves
      hero.from('[data-cue]', { opacity: 0, duration: 0.1 }, 0.78)

      /* ---------- Scene 3 — WORK becomes the magenta ground ---------- */
      const t2c = gsap.timeline({
        scrollTrigger: { trigger: '#s3', start: 'top top', end: 'bottom bottom', scrub: 0.5 },
      })
      // The word rises, then scales through the viewport. The magenta field is the
      // letter's own fill growing — not a panel fading in underneath it.
      // 1. the word rises in ink and is read
      t2c.from('[data-work]', { yPercent: 120, opacity: 0, duration: 0.18, ease: 'expo.out' }, 0)
      t2c.to({}, { duration: 0.14 }, 0.18)
      // 2. it takes the chapter's colour
      t2c.to('[data-work]', { color: MAGENTA, duration: 0.12, ease: 'none' }, 0.3)
      // 3. the camera moves INTO a stroke. The origin sits on the thick downstroke
      //    of the K, so what fills the viewport is the letterform's own fill —
      //    there is no background swap and no panel underneath.
      t2c.to(
        '[data-work]',
        { scale: 90, transformOrigin: '15.8% 29.3%', ease: 'power2.in', duration: 0.52 },
        0.34,
      )
      // Safety net: by 0.9 the letterform already fills the viewport in magenta,
      // so painting the ground behind it cannot read as a panel appearing — it just
      // guarantees no paper shows through if a counter crosses the viewport centre.
      t2c.set('#s3-ground', { background: MAGENTA }, 0.9)
      // 4. only once magenta owns the viewport does the chapter resolve on it
      t2c.to('[data-chapter]', { opacity: 1, y: 0, duration: 0.12, ease: 'expo.out' }, 0.84)

      /* ---------- Scene 4 — Versatile chapter, one pin, lateral advance ---------- */
      const cards = gsap.utils.toArray<HTMLElement>('[data-project]')
      const chapter = gsap.timeline({
        scrollTrigger: { trigger: '#s4', start: 'top top', end: 'bottom bottom', scrub: 0.5 },
      })
      cards.forEach((card, i) => {
        const slot = 1 / cards.length
        const at = i * slot
        // Right-to-left is the brief's assigned direction for advancing projects.
        if (i > 0) chapter.from(card, { xPercent: 60, opacity: 0, duration: slot * 0.3, ease: 'expo.out' }, at)
        // readable hold
        chapter.to({}, { duration: slot * 0.45 }, at + slot * 0.3)
        if (i < cards.length - 1)
          chapter.to(card, { xPercent: -55, opacity: 0, duration: slot * 0.25, ease: 'power2.in' }, at + slot * 0.75)
      })
      if (document.fonts?.ready) {
        document.fonts.ready.then(() => ScrollTrigger.refresh())
      }
    },
    { scope: root },
  )

  return (
    <div ref={root} style={{ background: PAPER, color: INK, fontFamily: SANS }}>
      <Badge />

      {/* ================= SCENE 1 ================= */}
      <section id="s1" style={{ height: '240vh' }}>
        <Pinned>
          <p
            data-eyebrow
            style={{
              font: `500 clamp(10px,.78vw,13px)/1.75 ${SANS}`,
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
              fontFamily: DISPLAY,
              fontStyle: DISPLAY_STYLE,
              fontWeight: 400,
              fontSize: 'min(clamp(64px, 9.4vw, 230px), 9cqw)',
              lineHeight: 0.9,
              letterSpacing: '-0.028em',
              margin: '0 0 clamp(24px,3vw,44px)',
            }}
          >
            <Line words={LINE_ONE} />
            <Line words={LINE_TWO} />
          </h1>

          <p
            data-lede
            style={{
              font: `400 clamp(15px,1.15vw,19px)/1.55 ${SANS}`,
              maxWidth: '34rem',
              margin: 0,
              opacity: 0.8,
            }}
          >
            I work on complex products where the workflow, interface, and production
            code have to agree. At Synchrony, that means financing software used at
            scale. Outside work, I build AI products and the systems behind them.
          </p>

          <p
            data-cue
            style={{
              font: `500 11px/1 ${SANS}`,
              letterSpacing: '.16em',
              textTransform: 'uppercase',
              opacity: 0.45,
              marginTop: 'clamp(28px,4vw,60px)',
            }}
          >
            Scroll ↓
          </p>
        </Pinned>
      </section>

      {/* ================= SCENE 3 ================= */}
      <section id="s3" style={{ height: '280vh' }}>
        <div
          id="s3-ground"
          style={{
            position: 'sticky',
            top: 0,
            height: '100vh',
            background: PAPER,
            display: 'grid',
            placeItems: 'center',
            overflow: 'hidden',
            containerType: 'inline-size',
          }}
        >
          <span
            data-work
            style={{
              fontFamily: DISPLAY,
              fontStyle: DISPLAY_STYLE,
              fontWeight: 500,
              fontSize: 'min(24vw, 22cqw)',
              letterSpacing: '-0.05em',
              lineHeight: 1,
              color: INK,
              willChange: 'transform',
              gridArea: '1 / 1',
            }}
          >
            WORK
          </span>

          <div
            data-chapter
            style={{
              gridArea: '1 / 1',
              textAlign: 'center',
              color: PAPER,
              zIndex: 2,
              opacity: 0,
              transform: 'translateY(30px)',
            }}
          >
            <p
              style={{
                font: `600 clamp(11px,.9vw,14px)/1 ${SANS}`,
                letterSpacing: '.2em',
                textTransform: 'uppercase',
                margin: '0 0 14px',
                opacity: 0.7,
              }}
            >
              Chapter one
            </p>
            <p style={{ fontFamily: DISPLAY, fontStyle: DISPLAY_STYLE, fontWeight: 400, fontSize: 'clamp(28px,4vw,72px)', lineHeight: 1.05, letterSpacing: '-0.03em', margin: 0 }}>
              Versatile
            </p>
          </div>
        </div>
      </section>

      {/* ================= SCENE 4 ================= */}
      <section id="s4" style={{ height: `${VERSATILE.length * 150}vh`, background: MAGENTA }}>
        <div
          style={{
            position: 'sticky',
            top: 0,
            height: '100vh',
            overflow: 'hidden',
            containerType: 'inline-size',
          }}
        >
          {VERSATILE.map((p) => (
            <article
              key={p.n}
              data-project
              style={{
                position: 'absolute',
                inset: 0,
                display: 'grid',
                gridTemplateColumns: 'minmax(0,1.15fr) minmax(0,.85fr)',
                alignItems: 'center',
                gap: 'clamp(24px,5vw,90px)',
                padding: '0 clamp(24px,5vw,96px)',
                color: INK,
              }}
            >
              <div>
                <p
                  style={{
                    font: `600 clamp(10px,.78vw,13px)/1 ${SANS}`,
                    letterSpacing: '.2em',
                    opacity: 0.65,
                    margin: '0 0 20px',
                  }}
                >
                  {p.n} — VERSATILE
                </p>
                <h2
                  style={{
                    fontFamily: DISPLAY, fontStyle: DISPLAY_STYLE, fontWeight: 400, fontSize: 'min(clamp(40px,5.6vw,110px), 5.4cqw)', lineHeight: 0.98,
                    letterSpacing: '-0.035em',
                    margin: '0 0 22px',
                  }}
                >
                  {p.title}
                </h2>
                <p style={{ font: `400 clamp(15px,1.1vw,19px)/1.5 ${SANS}`, maxWidth: '32rem', margin: '0 0 30px' }}>
                  {p.problem}
                </p>
                <p style={{ font: `700 clamp(30px,3.4vw,60px)/1 ${SANS}`, letterSpacing: '-0.03em', margin: '0 0 8px' }}>
                  {p.stat}
                </p>
                <p style={{ font: `400 clamp(12px,.9vw,15px)/1.4 ${SANS}`, opacity: 0.72, margin: 0, maxWidth: '24rem' }}>
                  {p.statLabel}
                </p>
              </div>

              <div style={{ display: 'grid', placeItems: 'center' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.img}
                  alt={`${p.title} interface`}
                  style={{
                    maxHeight: '72vh',
                    maxWidth: '100%',
                    objectFit: 'contain',
                    boxShadow: '0 30px 80px -30px rgba(9,9,9,.45)',
                  }}
                />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        style={{
          height: '60vh',
          display: 'grid',
          placeItems: 'center',
          background: INK,
          color: PAPER,
        }}
      >
        <p style={{ font: `500 11px/1 ${SANS}`, letterSpacing: '.18em', textTransform: 'uppercase', opacity: 0.5 }}>
          Scene 2 — particle logo — blocked on the logo SVG
        </p>
      </section>
    </div>
  )
}

function Pinned({ children }: { children: React.ReactNode }) {
  return (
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
      <div style={{ width: '100%', padding: '0 clamp(24px,5vw,96px)' }}>{children}</div>
    </div>
  )
}

function Line({ words }: { words: Array<[string, Entrance]> }) {
  return (
    <span style={{ display: 'flex', flexWrap: 'nowrap', alignItems: 'flex-end', whiteSpace: 'nowrap' }}>
      {words.map(([word, kind], i) => {
        return (
          <span
            key={i}
            style={{
              display: 'block',
              overflow: 'hidden',
              marginRight: i === words.length - 1 ? 0 : '0.2em',
            }}
          >
            <span
              data-word={word}
              data-entrance={kind}
              style={{ display: 'inline-block', willChange: 'transform' }}
            >
              {word}
            </span>
          </span>
        )
      })}
    </span>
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
        opacity: 0.4,
        mixBlendMode: 'difference',
        color: '#fff',
      }}
    >
      Prototype
    </div>
  )
}
