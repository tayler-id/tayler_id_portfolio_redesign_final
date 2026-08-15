'use client'

/**
 * PROTOTYPE — ink, done properly.  Route: /proto/ink-canvas
 *
 * WHY THIS IS A REWRITE, NOT A TUNE
 *
 * 1. SVG filters were the jitter. feGaussianBlur + feDisplacementMap re-rasterise
 *    the whole filter region every frame. Over a full viewport that is a CPU
 *    raster per tick, which is why it stuttered and why it never felt smooth.
 *    The standard technique is canvas with `filter: blur() contrast()` — same
 *    threshold maths, composited on the GPU.
 *
 * 2. Rigid-body collision was fighting the look. Matter.js enforces that solid
 *    circles CANNOT overlap; ink has to interpenetrate to fuse. So bodies bumped
 *    and separated instead of merging. Physics here is velocity + attraction +
 *    curl, with no collision solver, so masses pass through and the metaball
 *    threshold fuses them.
 *
 * 3. Masking is now compositing. `globalCompositeOperation = 'source-in'` draws
 *    the next scene only where ink has reached, in one pass. No SVG mask, and no
 *    chance of the fill and the reveal desyncing.
 *
 * The sim runs on its own clock, so the ink is alive whether or not you scroll.
 */

import React from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const WHITE = '#F7F7F3'
const BLACK = '#090909'
const SANS = `'Guggenheim Sans', system-ui, sans-serif`

type Scene = {
  ground: string
  ink: string
  type: string
  seed: number
  eyebrow: string
  head: string
  sub: string
}

const SCENES: Scene[] = [
  {
    ground: WHITE, ink: BLACK, type: WHITE, seed: 7,
    eyebrow: '01 — Versatile',
    head: 'Then I ship it.',
    sub: 'Financing software used at scale. 6M applications a year.',
  },
  {
    ground: BLACK, ink: WHITE, type: BLACK, seed: 23,
    eyebrow: '02 — Evidence',
    head: 'Answers you can check.',
    sub: 'Every claim sits beside the page it came from.',
  },
]

function rng(seed: number) {
  let h = (seed * 2654435761) >>> 0
  return () => ((h = (h * 1103515245 + 12345) >>> 0) / 4294967296)
}

type P = {
  x: number; y: number; vx: number; vy: number
  r: number; base: number; born: number
  hx: number; hy: number   // home the mass drifts around
}

export default function InkCanvas() {
  const root = React.useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const stops: Array<() => void> = []

      gsap.utils.toArray<HTMLCanvasElement>('[data-ink]').forEach((canvas, li) => {
        const scene = SCENES[li]
        const rand = rng(scene.seed)
        const ctx = canvas.getContext('2d')!
        const field = document.createElement('canvas')
        let W = 0, H = 0, dpr = 1

        const resize = () => {
          dpr = Math.min(2, window.devicePixelRatio || 1)
          W = canvas.clientWidth
          H = canvas.clientHeight
          canvas.width = Math.round(W * dpr)
          canvas.height = Math.round(H * dpr)
        }
        resize()
        window.addEventListener('resize', resize)
        stops.push(() => window.removeEventListener('resize', resize))

        // impact point, in fractions so it survives resize
        const ix = 0.42 + rand() * 0.16
        const iy = 0.5 + (rand() - 0.5) * 0.2

        // Three pools and a spray. Radii are fractions of the short side so the
        // field scales with the viewport instead of being tuned to one size.
        const parts: P[] = []
        const push = (fx: number, fy: number, fr: number, born: number) =>
          parts.push({ x: fx, y: fy, vx: 0, vy: 0, r: fr, base: fr, born, hx: fx, hy: fy })

        // A splatter is MANY marks, not a few big ones. Inflating a handful of
        // discs gives you a circle no matter how you tune it — the outline has to
        // be built from lots of small bumps or it can never be irregular.
        const N = 150
        for (let i = 0; i < N; i++) {
          const a = rand() * Math.PI * 2
          // lobed cluster: the radius of the cloud itself varies with angle, so
          // the mass is asymmetric from the first frame
          const lobe = 0.55 + 0.45 * Math.abs(Math.sin(a * 2.3 + scene.seed))
          const d = Math.pow(rand(), 0.62) * 0.3 * lobe
          const core = d < 0.09
          push(
            ix + Math.cos(a) * d * 0.66,
            iy + Math.sin(a) * d,
            core ? 0.028 + rand() * 0.018 : 0.012 + rand() * 0.02,
            core ? rand() * 0.12 : 0.05 + Math.pow(rand(), 1.4) * 0.62,
          )
        }
        const state = { p: 0 }
        let raf = 0
        let t0 = performance.now()

        const draw = (now: number) => {
          const dt = Math.min(0.034, (now - t0) / 1000)
          t0 = now
          const S = Math.min(W, H)
          const p = state.p

          // ---- simulation: velocity, attraction, curl. No collision solver, so
          // masses interpenetrate and the threshold fuses them. ----
          for (let i = 0; i < parts.length; i++) {
            const a = parts[i]
            if (p < a.born) continue

            // curl field — the reason it never settles
            const cx = a.x * 7.5, cy = a.y * 7.5, ts = now / 1000
            a.vx += Math.sin(cy + ts * 0.5) * Math.cos(cx * 0.8 - ts * 0.33) * 0.055 * dt
            a.vy += Math.cos(cx + ts * 0.44) * Math.sin(cy * 0.8 + ts * 0.31) * 0.055 * dt

            // outward spill from the impact, strongest just after birth
            const dx = a.x - ix, dy = a.y - iy
            const len = Math.hypot(dx, dy) || 1e-4
            const age = Math.min(1, Math.max(0, (p - a.born) / 0.22))
            a.vx += (dx / len) * (1 - age) * 0.5 * dt
            a.vy += (dy / len) * (1 - age) * 0.5 * dt

            // cohesion — neighbours pull on each other, which is what makes
            // separate drops reach for one another before they fuse
            for (let j = i + 1; j < parts.length; j++) {
              const b = parts[j]
              if (p < b.born) continue
              const ox = b.x - a.x, oy = b.y - a.y
              const d2 = ox * ox + oy * oy
              if (d2 > 0.012 || d2 < 1e-6) continue
              const d = Math.sqrt(d2)
              const pull = (0.11 - d) * 0.09 * dt
              const ux = ox / d, uy = oy / d
              const wa = b.base / (a.base + b.base), wb = 1 - wa
              a.vx += ux * pull * wa; a.vy += uy * pull * wa
              b.vx -= ux * pull * wb; b.vy -= uy * pull * wb
            }

            // The home each mark is tethered to MOVES outward as the flip runs.
            // This is what makes the mass grow: the cloud disperses while every
            // mark keeps roughly its own size, so the boundary stays lumpy.
            const spread = 1 + Math.pow(p, 1.3) * 7.2
            const thx = ix + (a.hx - ix) * spread
            const thy = iy + (a.hy - iy) * spread
            a.vx += (thx - a.x) * 0.55 * dt
            a.vy += (thy - a.y) * 0.55 * dt

            a.vx *= 0.965; a.vy *= 0.965
            a.x += a.vx * dt; a.y += a.vy * dt
          }

          // ---- render ----
          // The metaball threshold WITHOUT per-pixel JS and without SVG filters.
          // CSS contrast() only touches RGB, so it cannot sharpen an alpha edge —
          // that was the bug. Compositing a layer against ITSELF does operate on
          // alpha:
          //     destination-in with self  ->  a becomes a*a   (kills the low tail)
          //     source-over with self     ->  a becomes 1-(1-a)^2  (saturates mids)
          // Alternating them a few times is a steep sigmoid, i.e. a hard edge, and
          // every step is a GPU blit.
          const fc = field.getContext('2d')!
          if (field.width !== canvas.width || field.height !== canvas.height) {
            field.width = canvas.width
            field.height = canvas.height
          }
          fc.setTransform(dpr, 0, 0, dpr, 0, 0)
          fc.globalCompositeOperation = 'source-over'
          fc.clearRect(0, 0, W, H)

          fc.filter = `blur(${(S * 0.0125 * Math.min(3.2, 1 + (swell - 1) * 0.26)).toFixed(1)}px)`
          fc.fillStyle = '#fff'
          // radius barely changes; the field covers by pushing marks apart
          const swell = 1 + Math.pow(Math.max(0, p - 0.42) / 0.58, 1.8) * 9.5
          for (const a of parts) {
            if (p < a.born) continue
            const rad = a.base * S * swell
            if (rad < 0.4) continue
            fc.beginPath()
            fc.arc(a.x * W, a.y * H, rad, 0, Math.PI * 2)
            fc.fill()
          }
          fc.filter = 'none'

          // squeeze the low tail, then saturate what survives
          fc.setTransform(1, 0, 0, 1, 0, 0)
          // a -> a^8 : everything below ~0.6 collapses toward nothing
          fc.globalCompositeOperation = 'destination-in'
          fc.drawImage(field, 0, 0)
          fc.drawImage(field, 0, 0)
          fc.drawImage(field, 0, 0)
          // then saturate what survived, so the survivors go hard to 1
          fc.globalCompositeOperation = 'source-over'
          fc.drawImage(field, 0, 0)
          fc.drawImage(field, 0, 0)
          fc.drawImage(field, 0, 0)
          fc.drawImage(field, 0, 0)
          fc.drawImage(field, 0, 0)

          // ---- the scene, cut to the ink ----
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
          ctx.globalCompositeOperation = 'source-over'
          ctx.clearRect(0, 0, W, H)

          ctx.fillStyle = scene.ink
          ctx.fillRect(0, 0, W, H)

          const pad = Math.max(24, W * 0.055)
          ctx.fillStyle = scene.type
          ctx.textBaseline = 'alphabetic'
          ctx.font = `500 ${Math.max(10, W * 0.0088).toFixed(0)}px ${SANS}`
          ctx.globalAlpha = 0.55
          ctx.fillText(scene.eyebrow.toUpperCase(), pad, H * 0.4)
          ctx.globalAlpha = 1
          ctx.font = `italic 500 ${(W * 0.058).toFixed(0)}px ${SANS}`
          ctx.fillText(scene.head, pad, H * 0.57)
          ctx.font = `400 ${Math.max(12, W * 0.0125).toFixed(0)}px ${SANS}`
          ctx.globalAlpha = 0.72
          ctx.fillText(scene.sub, pad, H * 0.66)
          ctx.globalAlpha = 1

          // keep only what the ink covers — a real alpha mask
          ctx.setTransform(1, 0, 0, 1, 0, 0)
          ctx.globalCompositeOperation = 'destination-in'
          ctx.drawImage(field, 0, 0)
          ctx.globalCompositeOperation = 'source-over'

          raf = requestAnimationFrame(draw)
        }
        raf = requestAnimationFrame(draw)
        stops.push(() => cancelAnimationFrame(raf))

        if (reduced) { state.p = 1; return }

        gsap.to(state, {
          p: 1, ease: 'none',
          scrollTrigger: {
            trigger: '#stage',
            start: `top+=${li * 45}% top`,
            end: `top+=${(li + 1) * 45}% top`,
            scrub: 0.5,
          },
        })
      })

      return () => stops.forEach((s) => s())
    },
    { scope: root },
  )

  return (
    <div ref={root} style={{ fontFamily: SANS }}>
      <div style={{
        position: 'fixed', top: 12, right: 16, zIndex: 60,
        font: `500 10px/1 ui-monospace, monospace`, letterSpacing: '.14em',
        textTransform: 'uppercase', opacity: 0.5, mixBlendMode: 'difference', color: '#fff',
      }}>
        Ink · canvas
      </div>

      <section id="stage" style={{ height: '340vh' }}>
        <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', background: WHITE }}>
          {/* base scene, plain DOM — never moves */}
          <div style={{
            position: 'absolute', inset: 0, color: BLACK,
            padding: '0 clamp(24px,5.5vw,96px)', display: 'flex', flexDirection: 'column',
            justifyContent: 'center',
          }}>
            <p style={{
              font: `500 clamp(10px,.78vw,13px)/1 ${SANS}`, letterSpacing: '.2em',
              textTransform: 'uppercase', opacity: 0.55, margin: '0 0 clamp(14px,1.6vw,22px)',
            }}>
              Tayler Ramsay
            </p>
            <h1 style={{
              fontStyle: 'italic', fontWeight: 500, fontSize: 'clamp(38px,5.8vw,116px)',
              lineHeight: 0.98, letterSpacing: '-0.03em', margin: '0 0 clamp(12px,1.4vw,20px)',
            }}>
              I design the system.
            </h1>
            <p style={{ font: `400 clamp(12px,1.25vw,20px)/1.4 ${SANS}`, opacity: 0.72, margin: 0 }}>
              Product design · front-end · applied AI
            </p>
          </div>

          {SCENES.map((_, i) => (
            <canvas key={i} data-ink
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} />
          ))}
        </div>
      </section>
    </div>
  )
}
