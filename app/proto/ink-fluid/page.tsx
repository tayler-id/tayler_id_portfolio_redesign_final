'use client'

/**
 * PROTOTYPE — ink as actual fluid.  Route: /proto/ink-fluid
 *
 * Jos Stam's stable-fluids solver (the method behind 29a.ch/sandbox/2012/fluidcanvas),
 * which is a different thing from everything I tried before it.
 *
 * Previously I was authoring shapes — discs, blobs, particles — and trying to
 * make them LOOK like ink. This simulates the actual physics instead: a velocity
 * field and a dye field on a grid, stepped by
 *
 *     diffuse  ->  project  ->  advect  ->  project
 *
 * The swirls, tendrils and filaments are emergent. Nothing is keyframed, so the
 * shapes are never repeatable and never read as authored — which is the whole
 * problem with the earlier attempts.
 *
 * Scroll injects dye and velocity at the impact point. The solver does the rest,
 * and it keeps evolving whether or not you scroll, because a fluid at rest is
 * still diffusing.
 *
 * Rendered by writing density straight to ImageData at grid resolution and
 * letting drawImage upscale it — the interpolation does the soft edge for free.
 */

import React from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const PAPER = '#F7F7F3'
const SANS = `'Guggenheim Sans', system-ui, sans-serif`

// Grid is deliberately coarse. Stam's solver is O(N^2) per Gauss-Seidel sweep and
// the upscale hides the resolution, so more cells buys nothing visible.
const NX = 128
const NY = 72
const SIZE = (NX + 2) * (NY + 2)
const IX = (i: number, j: number) => i + (NX + 2) * j

const DIFF = 0.00002   // dye spread
const VISC = 0.000015  // how syrupy the water is
const ITER = 12

function setBnd(b: number, x: Float32Array) {
  for (let i = 1; i <= NX; i++) {
    x[IX(i, 0)] = b === 2 ? -x[IX(i, 1)] : x[IX(i, 1)]
    x[IX(i, NY + 1)] = b === 2 ? -x[IX(i, NY)] : x[IX(i, NY)]
  }
  for (let j = 1; j <= NY; j++) {
    x[IX(0, j)] = b === 1 ? -x[IX(1, j)] : x[IX(1, j)]
    x[IX(NX + 1, j)] = b === 1 ? -x[IX(NX, j)] : x[IX(NX, j)]
  }
  x[IX(0, 0)] = 0.5 * (x[IX(1, 0)] + x[IX(0, 1)])
  x[IX(0, NY + 1)] = 0.5 * (x[IX(1, NY + 1)] + x[IX(0, NY)])
  x[IX(NX + 1, 0)] = 0.5 * (x[IX(NX, 0)] + x[IX(NX + 1, 1)])
  x[IX(NX + 1, NY + 1)] = 0.5 * (x[IX(NX, NY + 1)] + x[IX(NX + 1, NY)])
}

function linSolve(b: number, x: Float32Array, x0: Float32Array, a: number, c: number) {
  const invC = 1 / c
  for (let k = 0; k < ITER; k++) {
    for (let j = 1; j <= NY; j++) {
      for (let i = 1; i <= NX; i++) {
        x[IX(i, j)] =
          (x0[IX(i, j)] +
            a * (x[IX(i - 1, j)] + x[IX(i + 1, j)] + x[IX(i, j - 1)] + x[IX(i, j + 1)])) * invC
      }
    }
    setBnd(b, x)
  }
}

function diffuse(b: number, x: Float32Array, x0: Float32Array, d: number, dt: number) {
  const a = dt * d * NX * NY
  linSolve(b, x, x0, a, 1 + 4 * a)
}

function advect(b: number, d: Float32Array, d0: Float32Array, u: Float32Array, v: Float32Array, dt: number) {
  const dtx = dt * NX, dty = dt * NY
  for (let j = 1; j <= NY; j++) {
    for (let i = 1; i <= NX; i++) {
      let x = i - dtx * u[IX(i, j)]
      let y = j - dty * v[IX(i, j)]
      if (x < 0.5) x = 0.5
      if (x > NX + 0.5) x = NX + 0.5
      if (y < 0.5) y = 0.5
      if (y > NY + 0.5) y = NY + 0.5
      const i0 = Math.floor(x), i1 = i0 + 1
      const j0 = Math.floor(y), j1 = j0 + 1
      const s1 = x - i0, s0 = 1 - s1
      const t1 = y - j0, t0 = 1 - t1
      d[IX(i, j)] =
        s0 * (t0 * d0[IX(i0, j0)] + t1 * d0[IX(i0, j1)]) +
        s1 * (t0 * d0[IX(i1, j0)] + t1 * d0[IX(i1, j1)])
    }
  }
  setBnd(b, d)
}

/** Mass conservation — this is the step that makes it swirl instead of smear. */
function project(u: Float32Array, v: Float32Array, p: Float32Array, div: Float32Array) {
  const h = 1 / NX
  for (let j = 1; j <= NY; j++) {
    for (let i = 1; i <= NX; i++) {
      div[IX(i, j)] = -0.5 * h * (u[IX(i + 1, j)] - u[IX(i - 1, j)] + v[IX(i, j + 1)] - v[IX(i, j - 1)])
      p[IX(i, j)] = 0
    }
  }
  setBnd(0, div); setBnd(0, p)
  linSolve(0, p, div, 1, 4)
  for (let j = 1; j <= NY; j++) {
    for (let i = 1; i <= NX; i++) {
      u[IX(i, j)] -= 0.5 * (p[IX(i + 1, j)] - p[IX(i - 1, j)]) / h
      v[IX(i, j)] -= 0.5 * (p[IX(i, j + 1)] - p[IX(i, j - 1)]) / h
    }
  }
  setBnd(1, u); setBnd(2, v)
}

export default function InkFluid() {
  const root = React.useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const view = root.current!.querySelector<HTMLCanvasElement>('[data-view]')!
      const vctx = view.getContext('2d')!
      const grid = document.createElement('canvas')
      grid.width = NX + 2
      grid.height = NY + 2
      const gctx = grid.getContext('2d')!
      const img = gctx.createImageData(NX + 2, NY + 2)
      const scene = document.createElement('canvas')
      const sctx = scene.getContext('2d')!

      const u = new Float32Array(SIZE), v = new Float32Array(SIZE)
      const u0 = new Float32Array(SIZE), v0 = new Float32Array(SIZE)
      const dens = new Float32Array(SIZE), dens0 = new Float32Array(SIZE)
      const p = new Float32Array(SIZE), div = new Float32Array(SIZE)

      const resize = () => {
        const d = Math.min(2, window.devicePixelRatio || 1)
        view.width = Math.round(view.clientWidth * d)
        view.height = Math.round(view.clientHeight * d)
        scene.width = view.width
        scene.height = view.height
      }
      resize()
      window.addEventListener('resize', resize)

      const state = { p: 0 }
      let prev = 0
      let raf = 0
      let t = 0

      const step = () => {
        const dt = 0.11
        t += dt
        const sp = state.p

        // Scroll injects dye and momentum. Emission is strongest as the flip
        // starts and tails off, which is what a drop hitting water does.
        const added = Math.max(0, sp - prev)
        prev = sp
        const ci = Math.round(NX * 0.44), cj = Math.round(NY * 0.52)
        const rate = sp < 0.015 ? 0 : added * 1400 + (sp < 1 ? 1.6 : 0)
        if (rate > 0) {
          for (let dj = -4; dj <= 4; dj++) {
            for (let di = -5; di <= 5; di++) {
              const i = ci + di, j = cj + dj
              if (i < 1 || i > NX || j < 1 || j > NY) continue
              const fall = Math.exp(-(di * di * 0.07 + dj * dj * 0.12))
              dens[IX(i, j)] += rate * fall * 1.4
              const r = Math.hypot(di, dj) || 1
              // radial push plus a swirl term — the swirl is what makes it curl
              // into filaments instead of expanding as a disc
              u[IX(i, j)] += ((di / r) * 0.9 - (dj / r) * 0.55) * rate * 0.02
              v[IX(i, j)] += ((dj / r) * 0.9 + (di / r) * 0.55) * rate * 0.02
            }
          }
        }

        // A standing outward pressure across the whole field, growing with the
        // flip. Injection alone only ever fed the centre; this is what carries the
        // dye out to the frame edges.
        if (sp > 0.03) {
          const spread = Math.pow(sp, 1.3) * 0.5
          for (let j = 1; j <= NY; j += 2) {
            for (let i = 1; i <= NX; i += 2) {
              const dx = i - ci, dy = j - cj
              const r = Math.hypot(dx, dy) || 1
              u[IX(i, j)] += (dx / r) * spread * 0.055
              v[IX(i, j)] += (dy / r) * spread * 0.055
            }
          }
        }

        // ambient convection: the field is never at rest, so it keeps moving
        // even when the scroll does not
        for (let j = 1; j <= NY; j += 3) {
          for (let i = 1; i <= NX; i += 3) {
            u[IX(i, j)] += Math.sin(j * 0.14 + t * 0.15) * 0.0016
            v[IX(i, j)] += Math.cos(i * 0.12 - t * 0.13) * 0.0016
          }
        }

        // velocity
        u0.set(u); v0.set(v)
        diffuse(1, u, u0, VISC, dt)
        diffuse(2, v, v0, VISC, dt)
        project(u, v, p, div)
        u0.set(u); v0.set(v)
        advect(1, u, u0, u0, v0, dt)
        advect(2, v, v0, u0, v0, dt)
        project(u, v, p, div)

        // dye
        dens0.set(dens)
        diffuse(0, dens, dens0, DIFF, dt)
        dens0.set(dens)
        advect(0, dens, dens0, u, v, dt)

        // slow fade so density cannot run away to saturation everywhere
        for (let k = 0; k < SIZE; k++) dens[k] *= 0.9994
      }

      const render = () => {
        const d = img.data
        for (let k = 0, q = 0; k < SIZE; k++, q += 4) {
          // a soft threshold: dense core goes solid, the tail stays wispy, which
          // is exactly how ink reads in water
          // narrow smoothstep around the ink threshold: everything below 0.36
          // is nothing, everything above 0.46 is solid, and the band between is
          // one cell wide so the upscale cannot smear it into fog
          const a = dens[k]
          const s = a <= 0.36 ? 0 : a >= 0.46 ? 1 : (() => { const x = (a - 0.36) / 0.1; return x * x * (3 - 2 * x) })()
          d[q] = 10; d[q + 1] = 10; d[q + 2] = 10
          d[q + 3] = Math.round(s * 255)
        }
        gctx.putImageData(img, 0, 0)

        // scene B is composited first, then cut to the ink
        const w = view.width, h = view.height
        sctx.setTransform(1, 0, 0, 1, 0, 0)
        sctx.globalCompositeOperation = 'source-over'
        sctx.clearRect(0, 0, w, h)
        sctx.fillStyle = '#0A0A0A'
        sctx.fillRect(0, 0, w, h)

        const sc = w / 1440
        const pad = Math.max(28 * sc, w * 0.055)
        sctx.fillStyle = '#F7F7F3'
        sctx.textBaseline = 'alphabetic'
        sctx.globalAlpha = 0.6
        sctx.font = `500 ${Math.round(13 * sc)}px ${SANS}`
        sctx.fillText('01 — VERSATILE', pad, h * 0.41)
        sctx.globalAlpha = 1
        sctx.font = `italic 500 ${Math.round(84 * sc)}px ${SANS}`
        sctx.fillText('Then I ship it.', pad, h * 0.55)
        sctx.globalAlpha = 0.75
        sctx.font = `400 ${Math.round(19 * sc)}px ${SANS}`
        sctx.fillText('Financing software used at scale. 6M applications a year.', pad, h * 0.63)
        sctx.globalAlpha = 1

        // keep only what the ink has reached
        sctx.globalCompositeOperation = 'destination-in'
        sctx.imageSmoothingEnabled = true
        sctx.imageSmoothingQuality = 'high'
        sctx.drawImage(grid, 1, 1, NX, NY, 0, 0, w, h)

        vctx.setTransform(1, 0, 0, 1, 0, 0)
        vctx.clearRect(0, 0, w, h)
        vctx.drawImage(scene, 0, 0)
      }

      const loop = () => {
        step()
        render()
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)

      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.to(state, {
          p: 1, ease: 'none',
          scrollTrigger: { trigger: '#stage', start: 'top top', end: 'bottom bottom', scrub: 0.4 },
        })
      } else {
        state.p = 1
      }

      return () => {
        cancelAnimationFrame(raf)
        window.removeEventListener('resize', resize)
      }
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
        Ink · fluid
      </div>

      <section id="stage" style={{ height: '320vh' }}>
        <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', background: PAPER }}>
          <canvas data-view style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 2 }} />

          {/* difference blending inverts the type against paper or ink, so it is
              always legible and needs no mask */}
          <div style={{
            position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none',
            color: '#0A0A0A',
            padding: '0 clamp(24px,5.5vw,96px)',
            display: 'flex', flexDirection: 'column', justifyContent: 'center',
          }}>
            <p style={{
              font: `500 clamp(10px,.78vw,13px)/1 ${SANS}`, letterSpacing: '.2em',
              textTransform: 'uppercase', opacity: 0.75, margin: '0 0 clamp(14px,1.6vw,22px)',
            }}>
              Tayler Ramsay
            </p>
            <h1 style={{
              fontStyle: 'italic', fontWeight: 500, fontSize: 'clamp(38px,5.8vw,116px)',
              lineHeight: 0.98, letterSpacing: '-0.03em', margin: '0 0 clamp(12px,1.4vw,20px)',
            }}>
              I design the system.
            </h1>
            <p style={{ font: `400 clamp(12px,1.25vw,20px)/1.4 ${SANS}`, opacity: 0.85, margin: 0 }}>
              Product design · front-end · applied AI
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
