'use client'

/**
 * PROTOTYPE — ink, WebGL.  Route: /proto/ink-gl
 *
 * GPU Navier-Stokes with ping-pong framebuffers. Passes per frame:
 *
 *   curl                   w = dv/dx - du/dy
 *   vorticity confinement  push energy back into the curl — this is what makes
 *                          the boundary grow tendrils instead of a round edge
 *   divergence
 *   pressure (Jacobi)      solve grad^2 p = div
 *   subtract gradient      u -= grad p — incompressibility, i.e. curl not smear
 *   advect velocity
 *   advect dye
 *   splat                  scroll injects dye + momentum at staggered points
 *   display                threshold AND composite, in one pass
 *
 * The display pass is why this works where the CPU attempts did not:
 *
 *     float m = smoothstep(TH - E, TH + E, dye);
 *     colour  = mix(sceneA, sceneB, m);
 *
 *   - evaluated per SCREEN PIXEL, so no grid staircase and no upscale blur
 *   - edge width is E in density units: hard boundary, one pixel of AA
 *   - the scenes are sampled inside the same pass, so type never passes through
 *     a filter and stays pixel-sharp
 *   - zero CPU work per frame, so there is nowhere for jitter to come from
 *
 * Scroll never sets a position. It sets how much ink has been RELEASED. Each of
 * the nine masses has its own release point and its own size, so they open at
 * different moments across the viewport, then bleed into one another. Scrolling
 * back raises dissipation instead of rewinding, so the ink retreats.
 */

import React from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const SANS = `'Guggenheim Sans', system-ui, sans-serif`
const SIM_LONG = 256          // velocity / pressure — coarse is fine
const DYE_LONG = 1024         // dye — this is what you see
const PRESSURE_ITERS = 26
const CURL_STRENGTH = 46

const VERT = `#version 300 es
in vec2 aPos; out vec2 vUv;
void main(){ vUv = aPos*0.5+0.5; gl_Position = vec4(aPos,0.,1.); }`

const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 vUv; out vec4 frag;`

const F_ADVECT = `${HEAD}
uniform sampler2D uVel, uSrc;
uniform vec2 uTexel; uniform float uDt, uDissipation, uMax;
void main(){
  vec2 vel = texture(uVel, vUv).xy;
  vec2 coord = vUv - uDt * vel * uTexel;
  // the ceiling is what makes the scroll reversible: the dye splat is additive,
  // so without it density climbs into the hundreds and no amount of dissipation
  // can bring it back under the threshold when you scroll up
  frag = min(texture(uSrc, coord) / (1.0 + uDissipation * uDt), vec4(uMax));
}`

const F_CURL = `${HEAD}
uniform sampler2D uVel; uniform vec2 uTexel;
void main(){
  float l = texture(uVel, vUv - vec2(uTexel.x,0.)).y;
  float r = texture(uVel, vUv + vec2(uTexel.x,0.)).y;
  float b = texture(uVel, vUv - vec2(0.,uTexel.y)).x;
  float t = texture(uVel, vUv + vec2(0.,uTexel.y)).x;
  frag = vec4(0.5*((r-l)-(t-b)), 0.,0.,1.);
}`

const F_VORTICITY = `${HEAD}
uniform sampler2D uVel, uCurl; uniform vec2 uTexel;
uniform float uCurlStrength, uDt;
void main(){
  float l = texture(uCurl, vUv - vec2(uTexel.x,0.)).x;
  float r = texture(uCurl, vUv + vec2(uTexel.x,0.)).x;
  float b = texture(uCurl, vUv - vec2(0.,uTexel.y)).x;
  float t = texture(uCurl, vUv + vec2(0.,uTexel.y)).x;
  float c = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(t)-abs(b), abs(r)-abs(l));
  force /= length(force) + 1e-4;
  force *= uCurlStrength * c;
  force.y *= -1.0;
  vec2 v = texture(uVel, vUv).xy + force * uDt;
  frag = vec4(clamp(v, -1200., 1200.), 0., 1.);
}`

const F_DIVERGENCE = `${HEAD}
uniform sampler2D uVel; uniform vec2 uTexel;
void main(){
  float l = texture(uVel, vUv - vec2(uTexel.x,0.)).x;
  float r = texture(uVel, vUv + vec2(uTexel.x,0.)).x;
  float b = texture(uVel, vUv - vec2(0.,uTexel.y)).y;
  float t = texture(uVel, vUv + vec2(0.,uTexel.y)).y;
  frag = vec4(0.5*(r-l+t-b), 0.,0.,1.);
}`

const F_PRESSURE = `${HEAD}
uniform sampler2D uPressure, uDivergence; uniform vec2 uTexel;
void main(){
  float l = texture(uPressure, vUv - vec2(uTexel.x,0.)).x;
  float r = texture(uPressure, vUv + vec2(uTexel.x,0.)).x;
  float b = texture(uPressure, vUv - vec2(0.,uTexel.y)).x;
  float t = texture(uPressure, vUv + vec2(0.,uTexel.y)).x;
  float d = texture(uDivergence, vUv).x;
  frag = vec4((l+r+b+t-d)*0.25, 0.,0.,1.);
}`

const F_GRADIENT = `${HEAD}
uniform sampler2D uPressure, uVel; uniform vec2 uTexel;
void main(){
  float l = texture(uPressure, vUv - vec2(uTexel.x,0.)).x;
  float r = texture(uPressure, vUv + vec2(uTexel.x,0.)).x;
  float b = texture(uPressure, vUv - vec2(0.,uTexel.y)).x;
  float t = texture(uPressure, vUv + vec2(0.,uTexel.y)).x;
  vec2 v = texture(uVel, vUv).xy - vec2(r-l, t-b);
  frag = vec4(v, 0.,1.);
}`

const F_SPLAT = `${HEAD}
uniform sampler2D uTarget; uniform vec2 uPoint; uniform vec3 uValue;
uniform float uRadius, uAspect;
void main(){
  vec2 d = vUv - uPoint; d.x *= uAspect;
  vec3 base = texture(uTarget, vUv).xyz;
  frag = vec4(base + uValue * exp(-dot(d,d)/uRadius), 1.);
}`

/** Ambient curl-noise stirring, so the field is never at equilibrium. */
const F_STIR = `${HEAD}
uniform sampler2D uVel; uniform float uTime, uAmp;
vec2 hash(vec2 p){ p = vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453)*2.-1.; }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  return mix(mix(dot(hash(i),f), dot(hash(i+vec2(1,0)),f-vec2(1,0)),u.x),
             mix(dot(hash(i+vec2(0,1)),f-vec2(0,1)), dot(hash(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);
}
void main(){
  float e = 0.015;
  float n0 = noise(vUv*2.6 + uTime*0.045);
  float nx = noise(vec2(vUv.x, vUv.y+e)*2.6 + uTime*0.045);
  float ny = noise(vec2(vUv.x+e, vUv.y)*2.6 + uTime*0.045);
  vec2 curl = vec2((nx-n0)/e, -(ny-n0)/e);
  frag = vec4(texture(uVel, vUv).xy + curl * uAmp, 0., 1.);
}`

const F_DISPLAY = `${HEAD}
uniform sampler2D uDye, uSceneA, uSceneB;
uniform float uThreshold, uEdge;
void main(){
  float d = texture(uDye, vUv).x;
  // per-PIXEL threshold: hard edge, one pixel of AA, no staircase, no blur,
  // and neither scene ever passes through a filter
  float m = smoothstep(uThreshold - uEdge, uThreshold + uEdge, d);
  vec3 a = texture(uSceneA, vUv).rgb;
  vec3 b = texture(uSceneB, vUv).rgb;
  frag = vec4(mix(a, b, m), 1.0);
}`

type FBO = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number }
type Pair = { read: FBO; write: FBO; swap: () => void }

/**
 * Many masses, not one origin, and deliberately unequal. `at` is where on the
 * scroll it opens, `span` how long it takes, `seed` its starting radius and
 * `grow` how far it swells — a satellite speck barely grows, a major pool
 * swallows a third of the viewport. Ordering `at` against size is what makes
 * the field read as a spill: big pools first, specks flicked out afterwards.
 * x/y are UV (0,0 = bottom-left).
 */
type Mass = { x: number; y: number; at: number; span: number; seed: number; grow: number; force: number }
const MASSES: Mass[] = [
  // major pools — these carry the reveal
  { x: 0.44, y: 0.51, at: 0.00, span: 0.62, seed: 0.00030, grow: 62, force: 760 },
  { x: 0.70, y: 0.66, at: 0.07, span: 0.60, seed: 0.00020, grow: 44, force: 640 },
  { x: 0.22, y: 0.36, at: 0.12, span: 0.64, seed: 0.00022, grow: 50, force: 600 },
  { x: 0.84, y: 0.24, at: 0.24, span: 0.56, seed: 0.00016, grow: 38, force: 700 },
  { x: 0.09, y: 0.76, at: 0.30, span: 0.58, seed: 0.00014, grow: 34, force: 680 },
  { x: 0.56, y: 0.13, at: 0.36, span: 0.54, seed: 0.00015, grow: 36, force: 660 },
  // mid drops
  { x: 0.33, y: 0.83, at: 0.18, span: 0.44, seed: 0.00009, grow: 17, force: 720 },
  { x: 0.92, y: 0.83, at: 0.26, span: 0.42, seed: 0.00008, grow: 15, force: 740 },
  { x: 0.63, y: 0.90, at: 0.41, span: 0.40, seed: 0.00007, grow: 13, force: 760 },
  { x: 0.15, y: 0.13, at: 0.45, span: 0.40, seed: 0.00008, grow: 14, force: 700 },
  // specks — flicked out ahead of the mass they came from
  { x: 0.79, y: 0.47, at: 0.09, span: 0.30, seed: 0.00003, grow: 5, force: 900 },
  { x: 0.30, y: 0.62, at: 0.14, span: 0.28, seed: 0.00002, grow: 4, force: 940 },
  { x: 0.50, y: 0.34, at: 0.21, span: 0.30, seed: 0.00003, grow: 5, force: 880 },
  { x: 0.96, y: 0.55, at: 0.33, span: 0.26, seed: 0.00002, grow: 4, force: 960 },
  { x: 0.05, y: 0.47, at: 0.39, span: 0.26, seed: 0.00002, grow: 4, force: 920 },
  { x: 0.68, y: 0.28, at: 0.48, span: 0.24, seed: 0.00002, grow: 3, force: 980 },
  { x: 0.40, y: 0.95, at: 0.53, span: 0.24, seed: 0.00002, grow: 3, force: 940 },
  { x: 0.87, y: 0.06, at: 0.57, span: 0.22, seed: 0.00002, grow: 3, force: 900 },
]

export default function InkGL() {
  const root = React.useRef<HTMLDivElement>(null)
  const [err, setErr] = React.useState<string | null>(null)

  useGSAP(
    () => {
      const canvas = root.current!.querySelector<HTMLCanvasElement>('canvas')!
      const gl = canvas.getContext('webgl2', { antialias: false, alpha: false })
      if (!gl) { setErr('WebGL2 unavailable in this browser'); return }
      if (!gl.getExtension('EXT_color_buffer_float')) {
        setErr('EXT_color_buffer_float unavailable — float framebuffers required'); return
      }
      gl.getExtension('OES_texture_float_linear')

      const compile = (type: number, src: string) => {
        const s = gl.createShader(type)!
        gl.shaderSource(s, src); gl.compileShader(s)
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader')
        return s
      }
      const program = (fs: string) => {
        const p = gl.createProgram()!
        gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT))
        gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs))
        gl.bindAttribLocation(p, 0, 'aPos')
        gl.linkProgram(p)
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link')
        const u: Record<string, WebGLUniformLocation | null> = {}
        const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS)
        for (let i = 0; i < n; i++) u[gl.getActiveUniform(p, i)!.name] = gl.getUniformLocation(p, gl.getActiveUniform(p, i)!.name)
        return { p, u }
      }

      let progs: Record<string, ReturnType<typeof program>>
      try {
        progs = {
          advect: program(F_ADVECT),
          curl: program(F_CURL),
          vorticity: program(F_VORTICITY),
          divergence: program(F_DIVERGENCE),
          pressure: program(F_PRESSURE),
          gradient: program(F_GRADIENT),
          splat: program(F_SPLAT),
          stir: program(F_STIR),
          display: program(F_DISPLAY),
        }
      } catch (e) { setErr(String(e)); return }

      const quad = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, quad)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
      gl.enableVertexAttribArray(0)
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

      const blit = (target: FBO | null) => {
        if (target) { gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo); gl.viewport(0, 0, target.w, target.h) }
        else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height) }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      }

      const makeFBO = (w: number, h: number, internal: number, format: number, type: number): FBO => {
        const tex = gl.createTexture()!
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, null)
        const fbo = gl.createFramebuffer()!
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
        gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT)
        return { tex, fbo, w, h }
      }
      const makePair = (w: number, h: number, i: number, f: number, t: number): Pair => {
        const a = makeFBO(w, h, i, f, t), b = makeFBO(w, h, i, f, t)
        const pair: Pair = { read: a, write: b, swap: () => { const x = pair.read; pair.read = pair.write; pair.write = x } }
        return pair
      }

      // Grids follow the viewport aspect, so a splat is round on screen and the
      // fluid does not stretch horizontally on a wide window.
      const aspect = Math.max(0.4, Math.min(2.6, canvas.clientWidth / Math.max(1, canvas.clientHeight)))
      const dims = (long: number) =>
        aspect >= 1 ? [long, Math.round(long / aspect)] : [Math.round(long * aspect), long]
      const [SW, SH] = dims(SIM_LONG)
      const [DW, DH] = dims(DYE_LONG)

      const T = gl.HALF_FLOAT
      const velocity = makePair(SW, SH, gl.RG16F, gl.RG, T)
      const dye = makePair(DW, DH, gl.R16F, gl.RED, T)
      const pressure = makePair(SW, SH, gl.R16F, gl.RED, T)
      const divergence = makeFBO(SW, SH, gl.R16F, gl.RED, T)
      const curl = makeFBO(SW, SH, gl.R16F, gl.RED, T)

      // --- scene textures: type drawn once to a 2D canvas, uploaded, never filtered ---
      const sceneTex = (
        ground: string, ink: string, eyebrow: string, head: string, sub: string,
        align: 'left' | 'right', baseline: number,
      ) => {
        const c = document.createElement('canvas')
        c.width = 2400; c.height = Math.round(2400 / aspect)
        const x = c.getContext('2d')!
        x.fillStyle = ground; x.fillRect(0, 0, c.width, c.height)
        const s = c.width / 2400
        // the two scenes sit in different corners, so a half-revealed frame reads
        // as two compositions crossing rather than one line of letter-salad
        const pad = align === 'left' ? c.width * 0.055 : c.width * 0.945
        x.textAlign = align
        x.fillStyle = ink; x.textBaseline = 'alphabetic'
        x.globalAlpha = 0.55
        x.font = `500 ${24 * s}px ${SANS}`
        x.letterSpacing = `${2.4 * s}px`
        x.fillText(eyebrow.toUpperCase(), pad, c.height * (baseline - 0.13))
        x.letterSpacing = '0px'
        x.globalAlpha = 1
        x.font = `italic 500 ${150 * s}px ${SANS}`
        x.fillText(head, pad, c.height * baseline)
        x.globalAlpha = 0.72
        x.font = `400 ${34 * s}px ${SANS}`
        x.fillText(sub, pad, c.height * (baseline + 0.09))
        const tex = gl.createTexture()!
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true) // GL UV origin is bottom-left
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
        return tex
      }
      const sceneA = sceneTex('#F7F7F3', '#0A0A0A', 'Tayler Ramsay',
        'I design the system.', 'Product design · front-end · applied AI', 'left', 0.53)
      const sceneB = sceneTex('#0A0A0A', '#F7F7F3', '01 — Versatile',
        'Then I ship it.', 'Financing software used at scale. 6M applications a year.', 'right', 0.80)

      const resize = () => {
        const d = Math.min(2, window.devicePixelRatio || 1)
        canvas.width = Math.round(canvas.clientWidth * d)
        canvas.height = Math.round(canvas.clientHeight * d)
      }
      resize()
      window.addEventListener('resize', resize)

      const bind = (t: WebGLTexture, unit: number) => {
        gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); return unit
      }
      const splat = (target: Pair, x: number, y: number, vx: number, vy: number, vz: number, radius: number) => {
        gl.useProgram(progs.splat.p)
        gl.uniform1i(progs.splat.u['uTarget'], bind(target.read.tex, 0))
        gl.uniform2f(progs.splat.u['uPoint'], x, y)
        gl.uniform3f(progs.splat.u['uValue'], vx, vy, vz)
        gl.uniform1f(progs.splat.u['uRadius'], radius)
        gl.uniform1f(progs.splat.u['uAspect'], 1)
        blit(target.write); target.swap()
      }

      const state = { p: 0 }
      const emitted = MASSES.map(() => 0)
      let prevP = 0, peakP = 0, raf = 0, time = 0

      const frame = () => {
        const dt = 0.016
        time += dt
        const p = state.p
        const dP = p - prevP
        prevP = p
        // How far the field is AHEAD of the scroll. Driving retreat off this gap
        // rather than off scroll velocity means the ink keeps pulling back after
        // you stop moving, instead of freezing wherever the last frame left it.
        if (p > peakP) peakP = p
        else peakP += (p - peakP) * 0.14
        const behind = Math.max(0, peakP - p)
        const simTexel: [number, number] = [1 / SW, 1 / SH]

        // --- release: scroll says how much ink is OUT, never where it is ---
        // Each mass is fed every frame at its current size, so the fluid has
        // something to keep deforming; the balance between that feed and the
        // dye dissipation is what sets the boundary. Scroll back and the feed
        // falls off, so dissipation wins and the ink retreats on its own.
        MASSES.forEach((m, i) => {
          const t01 = Math.min(1, Math.max(0, (p - m.at) / m.span))
          const eased = t01 * t01 * (3 - 2 * t01)
          const rate = Math.max(0, eased - emitted[i])   // how fast it is swelling now
          emitted[i] = eased
          if (eased <= 0.001) return

          const radius = m.seed * (1 + eased * eased * m.grow)
          splat(dye, m.x, m.y, 0.14 * eased, 0, 0, radius)

          // an outward kick on the leading edge of the swell, angle walked per
          // frame so the boundary never settles into a symmetric disc
          const a = i * 2.399 + time * (0.6 + (i % 5) * 0.13)
          const push = m.force * (0.004 + rate * 44) * (1 - eased * 0.5)
          splat(velocity, m.x, m.y, Math.cos(a) * push, Math.sin(a) * push, 0, radius * 1.8)
        })

        // the flood: past 0.84 a viewport-wide feed closes the last gaps. It is
        // still dye going through the same advection, so the closing boundary
        // stays a ragged ink edge rather than a rectangle wiping in.
        const close = Math.min(1, Math.max(0, (p - 0.84) / 0.16))
        if (close > 0) {
          splat(dye, 0.5, 0.5, 0.09 * close * close, 0, 0, 0.42)
          splat(velocity, 0.5, 0.5,
            Math.cos(time * 1.7) * 90 * close, Math.sin(time * 1.3) * 90 * close, 0, 0.30)
        }

        // ambient stirring — the field lives even when the scroll is parked
        gl.useProgram(progs.stir.p)
        gl.uniform1i(progs.stir.u['uVel'], bind(velocity.read.tex, 0))
        gl.uniform1f(progs.stir.u['uTime'], time)
        gl.uniform1f(progs.stir.u['uAmp'], 1.1)
        blit(velocity.write); velocity.swap()

        // curl + vorticity confinement — tendrils rather than a round boundary
        gl.useProgram(progs.curl.p)
        gl.uniform2f(progs.curl.u['uTexel'], simTexel[0], simTexel[1])
        gl.uniform1i(progs.curl.u['uVel'], bind(velocity.read.tex, 0))
        blit(curl)

        gl.useProgram(progs.vorticity.p)
        gl.uniform2f(progs.vorticity.u['uTexel'], simTexel[0], simTexel[1])
        gl.uniform1f(progs.vorticity.u['uCurlStrength'], CURL_STRENGTH)
        gl.uniform1f(progs.vorticity.u['uDt'], dt)
        gl.uniform1i(progs.vorticity.u['uVel'], bind(velocity.read.tex, 0))
        gl.uniform1i(progs.vorticity.u['uCurl'], bind(curl.tex, 1))
        blit(velocity.write); velocity.swap()

        gl.useProgram(progs.divergence.p)
        gl.uniform2f(progs.divergence.u['uTexel'], simTexel[0], simTexel[1])
        gl.uniform1i(progs.divergence.u['uVel'], bind(velocity.read.tex, 0))
        blit(divergence)

        gl.useProgram(progs.pressure.p)
        gl.uniform2f(progs.pressure.u['uTexel'], simTexel[0], simTexel[1])
        gl.uniform1i(progs.pressure.u['uDivergence'], bind(divergence.tex, 0))
        for (let i = 0; i < PRESSURE_ITERS; i++) {
          gl.uniform1i(progs.pressure.u['uPressure'], bind(pressure.read.tex, 1))
          blit(pressure.write); pressure.swap()
        }

        // incompressibility — this is the pass that makes it curl instead of smear
        gl.useProgram(progs.gradient.p)
        gl.uniform2f(progs.gradient.u['uTexel'], simTexel[0], simTexel[1])
        gl.uniform1i(progs.gradient.u['uPressure'], bind(pressure.read.tex, 0))
        gl.uniform1i(progs.gradient.u['uVel'], bind(velocity.read.tex, 1))
        blit(velocity.write); velocity.swap()

        gl.useProgram(progs.advect.p)
        gl.uniform1f(progs.advect.u['uDt'], dt)
        gl.uniform2f(progs.advect.u['uTexel'], simTexel[0], simTexel[1])
        gl.uniform1f(progs.advect.u['uDissipation'], 0.055)
        gl.uniform1f(progs.advect.u['uMax'], 1e6)
        gl.uniform1i(progs.advect.u['uVel'], bind(velocity.read.tex, 0))
        gl.uniform1i(progs.advect.u['uSrc'], bind(velocity.read.tex, 0))
        blit(velocity.write); velocity.swap()

        // dye dissipation is the reverse mechanism: scrolling back starves the ink
        const retreat = behind * 13 + (dP < 0 ? Math.min(5, -dP * 160) : 0)
        gl.uniform2f(progs.advect.u['uTexel'], 1 / DW, 1 / DH)
        gl.uniform1f(progs.advect.u['uDissipation'], 0.6 + retreat)
        gl.uniform1f(progs.advect.u['uMax'], 1.0)
        gl.uniform1i(progs.advect.u['uVel'], bind(velocity.read.tex, 0))
        gl.uniform1i(progs.advect.u['uSrc'], bind(dye.read.tex, 1))
        blit(dye.write); dye.swap()

        gl.useProgram(progs.display.p)
        gl.uniform1i(progs.display.u['uDye'], bind(dye.read.tex, 0))
        gl.uniform1i(progs.display.u['uSceneA'], bind(sceneA, 1))
        gl.uniform1i(progs.display.u['uSceneB'], bind(sceneB, 2))
        gl.uniform1f(progs.display.u['uThreshold'], 0.22 * (1 - close) + 0.05 * close)
        gl.uniform1f(progs.display.u['uEdge'], 0.0045 * (1 - close) + 0.0015 * close)
        blit(null)

        raf = requestAnimationFrame(frame)
      }
      raf = requestAnimationFrame(frame)

      gsap.to(state, {
        p: 1, ease: 'none',
        scrollTrigger: { trigger: '#stage', start: 'top top', end: 'bottom bottom', scrub: 0.5 },
      })

      return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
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
        Ink · WebGL
      </div>
      {err && (
        <div style={{ position: 'fixed', bottom: 16, left: 16, zIndex: 60, font: `500 12px ${SANS}`, color: '#C0392B' }}>
          {err}
        </div>
      )}
      <section id="stage" style={{ height: '400vh' }}>
        <div style={{ position: 'sticky', top: 0, height: '100vh', background: '#F7F7F3' }}>
          <canvas style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} />
        </div>
      </section>
    </div>
  )
}
