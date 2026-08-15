'use client'

/**
 * PROTOTYPE — ink with real physics.  Route: /proto/ink-physics
 *
 * The previous ink was keyframed: every mark's position and size came from a
 * scrubbed tween, so masses passed through each other with no reaction and the
 * whole field froze the moment you stopped scrolling.
 *
 * This runs an actual simulation. Matter.js owns position and velocity; every
 * mark is a circular body with mass, restitution and friction, so when two
 * masses meet the engine resolves the collision and BOTH react — they push
 * apart, transfer momentum, and settle. That is the counter-reaction that
 * cannot be faked with tweens.
 *
 * Rendering is unchanged in principle: body positions feed circles into the same
 * blur-plus-threshold metaball filter, so the physics field reads as one liquid
 * mass rather than a bag of balls.
 *
 * Scroll does not position anything. It sets FORCES:
 *   - how many drops have been released
 *   - an outward impulse from the impact
 *   - a swell factor on every radius
 * so the sim keeps running at rest — the ink is alive whether or not you scroll.
 *
 * TRADE-OFF, stated plainly: a live sim is not frame-identical when scrubbed
 * backward. The brief asks for reversible scrubbing. Scrolling back does reverse
 * the forces and the field retreats, but it will not retrace the exact path it
 * took outward. That is the cost of real collision response.
 */

import React from 'react'
import Matter from 'matter-js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const WHITE = '#F7F7F3'
const BLACK = '#090909'
const SANS = `'Guggenheim Sans', system-ui, sans-serif`

/** World is 100x100 to match the viewBox, so no coordinate conversion anywhere. */
const W = 100

type Mark = { body: Matter.Body; base: number; born: number }

type SceneDef = {
  ground: string
  type: string
  seed: number
  impact: { x: number; y: number }
  eyebrow: string
  head: string
  sub: string
}

const SCENES: SceneDef[] = [
  {
    ground: WHITE, type: BLACK, seed: 0, impact: { x: 50, y: 50 },
    eyebrow: 'Tayler Ramsay',
    head: 'I design the system.',
    sub: 'Product design · front-end · applied AI',
  },
  {
    ground: BLACK, type: WHITE, seed: 7, impact: { x: 44, y: 54 },
    eyebrow: '01 — Versatile',
    head: 'Then I ship it.',
    sub: 'Financing software used at scale. 6M applications a year.',
  },
  {
    ground: WHITE, type: BLACK, seed: 23, impact: { x: 58, y: 46 },
    eyebrow: '02 — Evidence',
    head: 'Answers you can check.',
    sub: 'Every claim sits beside the page it came from.',
  },
]

function rng(seed: number) {
  let h = (seed * 2654435761) >>> 0
  return () => ((h = (h * 1103515245 + 12345) >>> 0) / 4294967296)
}

export default function InkPhysics() {
  const root = React.useRef<HTMLDivElement>(null)
  const flips = SCENES.length - 1

  useGSAP(
    () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const cleanups: Array<() => void> = []

      gsap.utils.toArray<SVGSVGElement>('[data-layer]').forEach((layer, li) => {
        const scene = SCENES[li + 1]
        const r = rng(scene.seed)

        const engine = Matter.Engine.create({
          gravity: { x: 0, y: 0, scale: 0 }, // ink in water: no down
          positionIterations: 8,
          velocityIterations: 8,
        })

        // Walls keep the field on screen so nothing drifts away forever.
        const wall = (x: number, y: number, w: number, h: number) =>
          Matter.Bodies.rectangle(x, y, w, h, { isStatic: true, restitution: 0.4 })
        Matter.Composite.add(engine.world, [
          wall(W / 2, -22, W * 3, 40),
          wall(W / 2, W + 22, W * 3, 40),
          wall(-32, W / 2, 40, W * 3),
          wall(W + 32, W / 2, 40, W * 3),
        ])

        // Three heavy pools plus a spray of light drops. Mass matters: a big pool
        // barely moves when a speck hits it, but the speck ricochets — which is
        // exactly the asymmetry that reads as real.
        const marks: Mark[] = []
        const add = (x: number, y: number, rad: number, born: number, heavy: boolean) => {
          const body = Matter.Bodies.circle(x, y, rad, {
            restitution: heavy ? 0.22 : 0.6,
            frictionAir: heavy ? 0.045 : 0.022,
            density: heavy ? 0.008 : 0.0011,
            slop: 0.02,
          })
          Matter.Composite.add(engine.world, body)
          Matter.Body.setStatic(body, true) // held until its birth moment
          marks.push({ body, base: rad, born })
        }

        add(scene.impact.x, scene.impact.y, 7.5, 0, true)
        add(scene.impact.x + 14, scene.impact.y - 11, 5.4, 0.14, true)
        add(scene.impact.x - 13, scene.impact.y - 14, 4.2, 0.26, true)

        for (let i = 0; i < 40; i++) {
          const a = r() * Math.PI * 2
          const d = 5 + r() * 7
          const big = r() > 0.85
          add(
            scene.impact.x + Math.cos(a) * d,
            scene.impact.y + Math.sin(a) * d,
            big ? 3.4 + r() * 2.6 : 1.1 + r() * 1.9,
            r() * 0.72,
            false,
          )
        }

        const nodes = layer.querySelectorAll<SVGCircleElement>('[data-body]')
        const state = { p: 0 }

        // --- the sim runs forever on its own clock, scroll or no scroll ---
        let raf = 0
        let last = performance.now()
        const tick = (now: number) => {
          const dt = Math.min(34, now - last)
          last = now
          Matter.Engine.update(engine, dt)

          // curl-ish agitation — the field never settles
          const tsec = now / 1000
          marks.forEach((m, idx) => {
            if (m.body.isStatic) return
            const px = m.body.position.x * 0.055
            const py = m.body.position.y * 0.055
            const fx = Math.sin(py + tsec * 0.42 + idx * 0.7) * Math.cos(px * 0.7 - tsec * 0.31)
            const fy = Math.cos(px + tsec * 0.37 + idx * 0.4) * Math.sin(py * 0.7 + tsec * 0.29)
            const amp = 0.0000085 * m.body.mass
            Matter.Body.applyForce(m.body, m.body.position, { x: fx * amp, y: fy * amp })
          })

          const swell = 1 + Math.pow(Math.max(0, state.p - 0.12) / 0.88, 2.1) * 13
          marks.forEach((m, i) => {
            const alive = state.p >= m.born
            if (alive && m.body.isStatic) {
              Matter.Body.setStatic(m.body, false)
              // launched outward from the impact — this is the spill
              const dx = m.body.position.x - scene.impact.x
              const dy = m.body.position.y - scene.impact.y
              const len = Math.hypot(dx, dy) || 1
              const power = m.base < 2 ? 0.00055 : 0.00012
              Matter.Body.applyForce(m.body, m.body.position, {
                x: (dx / len) * power * m.body.mass * 60,
                y: (dy / len) * power * m.body.mass * 60,
              })
            }
            const node = nodes[i]
            if (!node) return
            const rad = alive ? m.base * swell : 0
            node.setAttribute('cx', m.body.position.x.toFixed(2))
            node.setAttribute('cy', m.body.position.y.toFixed(2))
            node.setAttribute('r', rad.toFixed(2))
            // the engine's own radius has to track the drawn one or collisions
            // stop matching what is on screen
            const want = Math.max(0.2, rad)
            const have = m.body.circleRadius ?? 1
            if (Math.abs(want - have) > 0.05) {
              Matter.Body.scale(m.body, want / have, want / have)
              ;(m.body as any).circleRadius = want
            }
          })
          raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
        cleanups.push(() => cancelAnimationFrame(raf))

        if (reduced) {
          state.p = 1
          return
        }

        // --- scroll sets forces, never positions ---
        const slot = 1 / flips
        gsap.to(state, {
          p: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#stage',
            start: `top+=${li * slot * 100}% top`,
            end: `top+=${(li + 1) * slot * 100}% top`,
            scrub: 0.6,
          },
        })
      })

      return () => cleanups.forEach((c) => c())
    },
    { scope: root },
  )

  return (
    <div ref={root} style={{ fontFamily: SANS, background: SCENES[0].ground }}>
      <div style={{
        position: 'fixed', top: 12, right: 16, zIndex: 50,
        font: `500 10px/1 ui-monospace, monospace`, letterSpacing: '.14em',
        textTransform: 'uppercase', opacity: 0.45, mixBlendMode: 'difference', color: '#fff',
      }}>
        Physics ink
      </div>

      <section id="stage" style={{ height: `${flips * 240 + 100}vh` }}>
        <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}>
          <Layer scene={SCENES[0]} />
          {SCENES.slice(1).map((s, i) => <Layer key={i} scene={s} maskId={`px-${i}`} />)}
        </div>
      </section>
    </div>
  )
}

function Layer({ scene, maskId }: { scene: SceneDef; maskId?: string }) {
  const fid = maskId ? `${maskId}-f` : undefined
  const masked = Boolean(maskId)

  return (
    <svg
      {...(masked ? { 'data-layer': '' } : {})}
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      {masked && (
        <defs>
          {/* metaball: blur to merge, threshold to snap the edge hard, displace
              for an inked boundary, round and re-crisp */}
          <filter id={fid} x="-70%" y="-70%" width="240%" height="240%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2.1" result="m" />
            <feColorMatrix in="m" type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11" result="h" />
            <feTurbulence type="turbulence" baseFrequency="0.022" numOctaves={2} seed={scene.seed} result="n" />
            <feDisplacementMap in="h" in2="n" scale="4.5"
              xChannelSelector="R" yChannelSelector="G" result="p" />
            <feGaussianBlur in="p" stdDeviation="0.55" result="rr" />
            <feColorMatrix in="rr" type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
          </filter>

          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
            <g filter={`url(#${fid})`}>
              {Array.from({ length: 43 }).map((_, k) => (
                <circle key={k} data-body cx="50" cy="50" r="0" fill="#fff" />
              ))}
            </g>
          </mask>
        </defs>
      )}

      <g mask={masked ? `url(#${maskId})` : undefined}>
        <rect x="0" y="0" width="100" height="100" fill={scene.ground} />
        <text x="8" y="45" fill={scene.type}
          style={{ font: `500 2.1px ${SANS}`, letterSpacing: '0.42px', textTransform: 'uppercase', opacity: 0.55 }}>
          {scene.eyebrow}
        </text>
        <text x="8" y="57" fill={scene.type}
          style={{ fontFamily: SANS, fontStyle: 'italic', fontWeight: 500, fontSize: '8.4px', letterSpacing: '-0.28px' }}>
          {scene.head}
        </text>
        <text x="8" y="64" fill={scene.type} style={{ font: `400 2.6px ${SANS}`, opacity: 0.7 }}>
          {scene.sub}
        </text>
      </g>
    </svg>
  )
}
