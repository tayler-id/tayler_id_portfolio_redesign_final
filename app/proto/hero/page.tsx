'use client'

/**
 * PROTOTYPE — Round 3 motion proof.  Route: /proto/hero
 *
 * THE SYSTEM
 * The page alternates black and white grounds. The transition word is always
 * reversed out of its ground — white type on black, black type on white. Scroll
 * scales that word until its own fill owns the viewport, and that fill IS the next
 * ground. Then the content slides in on top of it, reversed again.
 *
 *   black ground, white word  ->  white fills  ->  content slides in black-on-white
 *   white ground, black word  ->  black fills  ->  content slides in white-on-black
 *
 * The flip happens in place inside one pinned scene. The visitor never scrolls down
 * to find the next section — the section arrives.
 *
 * Colour (magenta / cyan / hot green) is never a ground. It is a hint: a line, a
 * figure, a marker. Grounds are black and white only.
 */

import React from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ApplyDemo } from '@/components/demos/apply/apply-demo'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const SANS = `'Guggenheim Sans', system-ui, sans-serif`
const WHITE = '#F7F7F3'
const BLACK = '#090909'
const MAGENTA = '#FF2DAA'
const CYAN = '#00D5F5'

/**
 * Find the most solid ink point of a word so a scale can be driven THROUGH a
 * stroke rather than through a counter. Scaling from a counter fills the viewport
 * with the ground colour instead of the letter's colour, which breaks the whole
 * mechanic. Measured, never guessed.
 */
function inkOrigin(word: string, weight: number, italic: boolean): string {
  if (typeof document === 'undefined') return '50% 50%'
  const W = 260
  const H = 90
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')
  if (!ctx) return '50% 50%'
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#000'
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${H * 0.8}px "Guggenheim Sans"`
  const m = ctx.measureText(word)
  const scale = Math.min(1, (W * 0.98) / m.width)
  ctx.save()
  ctx.scale(scale, 1)
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(word, 0, H * 0.82)
  ctx.restore()
  const d = ctx.getImageData(0, 0, W, H).data
  let best: { x: number; y: number } | null = null
  let bestScore = -1
  const R = 5
  for (let y = R; y < H - R; y += 2) {
    for (let x = R; x < W - R; x += 2) {
      if (d[(y * W + x) * 4] > 40) continue
      let s = 0
      for (let dy = -R; dy <= R; dy += 2)
        for (let dx = -R; dx <= R; dx += 2) if (d[((y + dy) * W + (x + dx)) * 4] < 40) s++
      if (s > bestScore) {
        bestScore = s
        best = { x, y }
      }
    }
  }
  return best ? `${((best.x / W) * 100).toFixed(1)}% ${((best.y / H) * 100).toFixed(1)}%` : '50% 50%'
}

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

export default function Prototype() {
  const root = React.useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      /* ---------- Scene 1 — hero, black on white ---------- */
      const words = gsap.utils.toArray<HTMLElement>('[data-word]')
      const hero = gsap.timeline({
        scrollTrigger: { trigger: '#s1', start: 'top top', end: 'bottom bottom', scrub: 0.5 },
      })
      words.forEach((el, i) => {
        const kind = (el.dataset.entrance ?? 'settle') as Entrance
        const at = (i / words.length) * 0.34
        hero.from(el, { ...FROM[kind], duration: 0.16, ease: 'expo.out' }, at)
        if (EMPHASIS.has(el.dataset.word ?? '')) {
          hero.fromTo(el, { fontWeight: 400 }, { fontWeight: 600, duration: 0.16, ease: 'expo.out' }, at)
        }
      })
      hero.from('[data-eyebrow]', { y: 10, duration: 0.12, ease: 'expo.out' }, 0)
      hero.from('[data-lede]', { opacity: 0, y: 20, duration: 0.12, ease: 'expo.out' }, 0.3)
      hero.to({}, { duration: 0.34 }, 0.4)
      hero.from('[data-cue]', { opacity: 0, duration: 0.1 }, 0.8)

      /* ---------- The flips ---------- */
      gsap.utils.toArray<HTMLElement>('[data-flip]').forEach((section) => {
        const word = section.querySelector<HTMLElement>('[data-flipword]')!
        const ground = section.querySelector<HTMLElement>('[data-ground]')!
        const content = section.querySelector<HTMLElement>('[data-slide]')!
        const to = section.dataset.to === 'black' ? BLACK : WHITE

        // measure this word's own densest stroke
        const cs = getComputedStyle(word)
        word.style.transformOrigin = inkOrigin(
          word.textContent ?? '',
          Number(cs.fontWeight) || 500,
          cs.fontStyle === 'italic',
        )

        const tl = gsap.timeline({
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.5 },
        })
        // the word arrives and is read
        tl.from(word, { yPercent: 110, opacity: 0, duration: 0.14, ease: 'expo.out' }, 0)
        tl.to({}, { duration: 0.12 }, 0.14)
        // it scales until its own fill owns the viewport
        tl.to(word, { scale: 110, ease: 'power2.in', duration: 0.34 }, 0.28)
        // the ground becomes the word's colour underneath it — by now the letter
        // already covers the screen, so this is a swap nobody can see, not a fade
        tl.set(ground, { background: to }, 0.6)
        tl.set(word, { opacity: 0 }, 0.62)
        // and the content SLIDES IN on the new ground. The visitor has not moved
        // to a new section; the section arrived.
        tl.from(content, { yPercent: 12, opacity: 0, duration: 0.16, ease: 'expo.out' }, 0.62)
        tl.from(
          content.querySelectorAll('[data-slide-item]'),
          { yPercent: 30, opacity: 0, duration: 0.14, stagger: 0.04, ease: 'expo.out' },
          0.66,
        )
        tl.to({}, { duration: 0.2 }, 0.84)
      })

      if (document.fonts?.ready) document.fonts.ready.then(() => ScrollTrigger.refresh())
    },
    { scope: root },
  )

  return (
    <div ref={root} style={{ fontFamily: SANS }}>
      <Badge />

      {/* ============ SCENE 1 — white ground, black type ============ */}
      <section id="s1" style={{ height: '240vh', background: WHITE, color: BLACK }}>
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
          <div style={{ width: '100%', padding: '0 clamp(24px,5vw,96px)' }}>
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
                fontStyle: 'italic',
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

            <p data-lede style={{ font: `400 clamp(15px,1.15vw,19px)/1.55 ${SANS}`, maxWidth: '34rem', margin: 0, opacity: 0.78 }}>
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
                opacity: 0.4,
                marginTop: 'clamp(28px,4vw,60px)',
              }}
            >
              Scroll ↓
            </p>
          </div>
        </div>
      </section>

      {/* ============ FLIP 1 — WORK, black on white, flips TO BLACK ============ */}
      <Flip
        id="f1"
        to="black"
        from={WHITE}
        word="WORK"
        wordColor={BLACK}
        contentColor={WHITE}
        accent={MAGENTA}
      >
        <ProjectScene />
      </Flip>

      {/* ============ FLIP 2 — EVIDENCE, white on black, flips TO WHITE ============ */}
      <Flip
        id="f2"
        to="white"
        from={BLACK}
        word="EVIDENCE"
        wordColor={WHITE}
        contentColor={BLACK}
        accent={CYAN}
      >
        <ChapterScene accent={CYAN} />
      </Flip>
    </div>
  )
}

function Flip({
  id,
  to,
  from,
  word,
  wordColor,
  contentColor,
  children,
}: {
  id: string
  to: 'black' | 'white'
  from: string
  word: string
  wordColor: string
  contentColor: string
  accent: string
  children: React.ReactNode
}) {
  return (
    <section id={id} data-flip data-to={to} style={{ height: '300vh' }}>
      <div
        data-ground
        style={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          background: from,
          color: contentColor,
          overflow: 'hidden',
          containerType: 'inline-size',
          display: 'grid',
        }}
      >
        <span
          data-flipword
          style={{
            gridArea: '1 / 1',
            alignSelf: 'center',
            justifySelf: 'center',
            fontStyle: 'italic',
            fontWeight: 500,
            fontSize: 'min(20vw, 19cqw)',
            lineHeight: 1,
            letterSpacing: '-0.045em',
            color: wordColor,
            willChange: 'transform',
          }}
        >
          {word}
        </span>

        <div data-slide style={{ gridArea: '1 / 1', display: 'grid', alignItems: 'center', minWidth: 0 }}>
          {children}
        </div>
      </div>
    </section>
  )
}

function ProjectScene() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0,0.86fr) minmax(0,1.14fr)',
        alignItems: 'center',
        gap: 'clamp(24px,4vw,72px)',
        padding: '0 clamp(24px,5vw,96px)',
        width: '100%',
      }}
    >
      <div>
        <p data-slide-item style={{ font: `600 clamp(10px,.72vw,12px)/1 ${SANS}`, letterSpacing: '.22em', margin: '0 0 16px', opacity: 0.5 }}>
          01 — VERSATILE
        </p>
        <h2
          data-slide-item
          style={{
            fontStyle: 'italic',
            fontWeight: 500,
            fontSize: 'min(clamp(32px,4.2vw,80px), 4.4cqw)',
            lineHeight: 0.98,
            letterSpacing: '-0.035em',
            margin: '0 0 16px',
          }}
        >
          Versatile Apply
        </h2>
        <div data-slide-item style={{ height: 2, width: 72, background: MAGENTA, margin: '0 0 20px' }} />
        <p data-slide-item style={{ font: `400 clamp(13px,.98vw,17px)/1.5 ${SANS}`, maxWidth: '28rem', margin: '0 0 24px', opacity: 0.78 }}>
          One consumer application has to reach 35+ lenders without 35 forms, 35
          redirects and 35 different compliance gauntlets.
        </p>
        <p data-slide-item style={{ fontStyle: 'italic', fontWeight: 700, fontSize: 'clamp(28px,3vw,54px)', lineHeight: 1, letterSpacing: '-0.03em', color: MAGENTA, margin: '0 0 6px' }}>
          +157%
        </p>
        <p data-slide-item style={{ font: `400 clamp(11px,.82vw,13px)/1.4 ${SANS}`, opacity: 0.55, margin: 0, maxWidth: '20rem' }}>
          near-prime approvals at Versatile merchants with high platform adoption
        </p>
      </div>

      <div data-slide-item style={{ display: 'grid', placeItems: 'center', minWidth: 0 }}>
        <div style={{ width: '100%', maxWidth: 'min(100%, 56cqw)' }}>
          <ApplyDemo lockMerchant="city-furniture" defaultViewport="tablet" hideLenderSwitcher hideViewportSwitcher />
        </div>
      </div>
    </div>
  )
}

function ChapterScene({ accent }: { accent: string }) {
  return (
    <div style={{ padding: '0 clamp(24px,5vw,96px)', width: '100%' }}>
      <p data-slide-item style={{ font: `600 clamp(10px,.72vw,12px)/1 ${SANS}`, letterSpacing: '.22em', margin: '0 0 18px', opacity: 0.5 }}>
        CHAPTER TWO
      </p>
      <h2
        data-slide-item
        style={{
          fontStyle: 'italic',
          fontWeight: 500,
          fontSize: 'min(clamp(40px,6vw,120px), 6cqw)',
          lineHeight: 0.96,
          letterSpacing: '-0.035em',
          margin: '0 0 20px',
          maxWidth: '18ch',
        }}
      >
        Answers you can check against the page they came from.
      </h2>
      <div data-slide-item style={{ height: 2, width: 96, background: accent, margin: '0 0 22px' }} />
      <p data-slide-item style={{ font: `400 clamp(13px,1vw,18px)/1.5 ${SANS}`, maxWidth: '34rem', margin: 0, opacity: 0.75 }}>
        Rayni and Document Domain Agents. An 85% confidence floor — below it the
        system asks for the missing document instead of guessing.
      </p>
    </div>
  )
}

function Line({ words }: { words: Array<[string, Entrance]> }) {
  return (
    <span style={{ display: 'flex', flexWrap: 'nowrap', alignItems: 'flex-end', whiteSpace: 'nowrap' }}>
      {words.map(([word, kind], i) => (
        <span key={i} style={{ display: 'block', overflow: 'hidden', marginRight: i === words.length - 1 ? 0 : '0.2em' }}>
          <span data-word={word} data-entrance={kind} style={{ display: 'inline-block', willChange: 'transform' }}>
            {word}
          </span>
        </span>
      ))}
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
