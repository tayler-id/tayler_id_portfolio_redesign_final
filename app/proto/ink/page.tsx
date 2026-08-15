'use client'

/**
 * PROTOTYPE — ink transition.  Route: /proto/ink
 *
 * ONE PIN FOR THE WHOLE SEQUENCE.
 * The viewport is pinned once and never released until the sequence is over, so
 * nothing ever scrolls up and out. Scenes are stacked in the same place; scroll
 * drives an ink mass that reveals each one over the one before it.
 *
 * The type never moves. It sits on its anchor and is uncovered by the ink
 * reaching it. Nothing slides, nothing rises, nothing rides the scroll away.
 *
 * One mask does two jobs per scene: it paints that scene's ground AND uncovers
 * its type. They cannot desync because they are the same shape.
 *
 * SHARP EDGE, SMOOTH OUTLINE — it is filter order, not parameters:
 *   blur to merge the lobes  ->  threshold to snap the edge hard
 *   ->  displace with LOW-octave turbulence for long sweeping lobes
 *   ->  blur again to round the chatter  ->  threshold again to re-crisp
 */

import React from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/**
 * Cubic-bezier solver. GSAP accepts a plain function as `ease`, so every mark can
 * carry its OWN curve without a plugin. Newton-Raphson on x, then evaluate y.
 */
function bez(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
  const fx = (tt: number) => ((ax * tt + bx) * tt + cx) * tt
  const dfx = (tt: number) => (3 * ax * tt + 2 * bx) * tt + cx
  return (p: number) => {
    let tt = p
    for (let i = 0; i < 6; i++) {
      const d = dfx(tt)
      if (Math.abs(d) < 1e-6) break
      tt -= (fx(tt) - p) / d
    }
    tt = Math.min(1, Math.max(0, tt))
    return ((ay * tt + by) * tt + cy) * tt
  }
}

/**
 * Behaviour classes. A splatter does not move as one thing: some marks hold and
 * then GO — surface tension giving way — while others creep the whole time. The
 * curve is generated per mark from the seed rather than chosen by hand, so the
 * field is unique and no two flips share a rhythm.
 */
const EASE_KIND = ['snap', 'flow', 'surge', 'creep'] as const
function easeFor(kind: string, r: () => number) {
  switch (kind) {
    // flat, flat, then vertical — the bit that lets go all at once
    case 'snap':  return bez(0.78 + r() * 0.16, 0.02, 0.94, 0.28 + r() * 0.3)
    // fast off the mark, long tail — a drop landing and spreading
    case 'surge': return bez(0.03, 0.72 + r() * 0.22, 0.24, 1)
    // never quite arrives — the slow bleed at the edge of a pool
    case 'creep': return bez(0.42, 0.06, 0.86, 0.72 + r() * 0.2)
    // ordinary liquid in and out
    default:      return bez(0.36 + r() * 0.14, 0.05, 0.28, 0.94)
  }
}

const WHITE = '#F7F7F3'
const BLACK = '#090909'
const SANS = `'Guggenheim Sans', system-ui, sans-serif`

/** cx, cy, size, drift-x, drift-y, start, isPrimary, ry/rx ratio, rotation deg
 *  Size runs in four explicit tiers — specks, small, medium, large — because a
 *  single random range clusters everything at the floor and reads as uniform
 *  dots. The ratio makes each drop an OVAL at its own elongation; real spray is
 *  never a field of circles. */
type Lobe = [number, number, number, number, number, number, number, number, number, string]

type Scene = {
  ground: string
  type: string
  seed: number
  anchors: Lobe[]
  arms?: Arm[]
  eyebrow: string
  head: string
  sub: string
}

/**
 * Masses are scattered over the WHOLE viewport, not grown from one origin. Each
 * drifts toward its neighbours as it swells, so the gaps between them thin into
 * necks. The blur-plus-threshold filter bridges two masses once their combined
 * alpha crosses the cut — that bridge stretching and then giving way is the snap.
 * Scrub backward and the same necks thin and break in reverse.
 */
const SPREAD: Lobe[] = [
  [38.3, 56.4, 19.5, -0.5, 0.1, 0.029, 1, 0.68, 92.0, 'surge'],
  [42.5, 50.9, 16.1, -5.0, 0.5, 0.045, 1, 0.83, 107.0, 'creep'],
  [54.7, 52.0, 17.3, -4.8, -6.8, 0.026, 1, 0.64, 34.0, 'flow'],
  [41.7, 50.9, 0.3, -1.6, -1.2, 0.002, 0, 0.47, 118.0, 'surge'],
  [21.1, 70.5, 0.62, -2.5, -1.5, 0.258, 0, 0.72, 5.0, 'surge'],
  [34.3, 49.1, 0.25, -2.9, 1.1, 0.073, 0, 0.96, 9.0, 'snap'],
  [38.8, 61.2, 0.4, 0.4, -1.8, 0.229, 0, 0.62, 56.0, 'surge'],
  [73.4, 84.9, 0.22, -0.2, -0.1, 0.232, 0, 0.53, 92.0, 'surge'],
  [50.3, 53.6, 0.39, 2.9, -3.0, 0.294, 0, 0.99, 107.0, 'snap'],
  [81.3, 53.5, 0.3, 3.0, 0.6, 0.196, 0, 0.44, 26.0, 'snap'],
  [2.4, 70.8, 0.39, -2.6, -1.7, 0.216, 0, 0.43, 66.0, 'flow'],
  [44.0, 52.0, 0.47, 2.0, -2.2, 0.131, 0, 0.78, 56.0, 'snap'],
  [51.7, 95.8, 0.49, 0.3, 1.1, 0.132, 0, 0.7, 14.0, 'snap'],
  [79.5, 64.3, 0.44, -1.5, 1.4, 0.133, 0, 0.66, 163.0, 'snap'],
  [55.8, 52.6, 0.43, 0.9, 0.7, 0.025, 0, 0.54, 165.0, 'snap'],
  [45.8, 22.2, 0.24, -1.3, 0.2, 0.331, 0, 0.47, 25.0, 'snap'],
  [31.9, 58.5, 0.54, 0.1, 2.7, 0.201, 0, 0.96, 85.0, 'snap'],
  [43.9, 56.6, 0.25, -2.6, -1.1, 0.046, 0, 0.46, 82.0, 'surge'],
  [40.4, 60.1, 0.62, 1.4, -2.2, 0.328, 0, 0.62, 15.0, 'snap'],
  [75.6, 43.2, 0.43, -2.9, 1.0, 0.129, 0, 0.43, 13.0, 'snap'],
  [62.6, 64.6, 0.36, 2.6, 1.2, 0.156, 0, 0.69, 97.0, 'snap'],
  [28.7, 52.0, 0.35, -2.5, -2.9, 0.326, 0, 0.49, 140.0, 'surge'],
  [7.3, -7.1, 0.28, 0.7, 0.1, 0.256, 0, 0.62, 167.0, 'snap'],
  [39.8, 54.1, 0.39, -1.5, 0.8, 0.273, 0, 0.86, 36.0, 'snap'],
  [49.3, 68.2, 0.28, -0.9, 2.4, 0.014, 0, 0.46, 176.0, 'snap'],
  [104.1, 103.8, 0.38, 0.1, 1.0, 0.244, 0, 0.91, 112.0, 'flow'],
  [40.0, 66.6, 0.34, 0.6, 1.1, 0.096, 0, 0.63, 117.0, 'flow'],
  [25.8, 45.4, 0.55, -1.4, 1.7, 0.271, 0, 0.99, 21.0, 'snap'],
  [66.8, 71.0, 0.5, -0.8, -2.5, 0.067, 0, 0.9, 46.0, 'surge'],
  [45.7, 52.7, 0.32, 1.7, 0.2, 0.322, 0, 0.71, 179.0, 'snap'],
  [68.8, 89.5, 0.52, -1.7, -0.5, 0.304, 0, 0.65, 81.0, 'flow'],
  [47.0, 56.8, 0.5, 0.0, 1.9, 0.117, 0, 0.61, 177.0, 'surge'],
  [48.1, 55.5, 0.56, 2.5, -2.3, 0.082, 0, 0.65, 16.0, 'flow'],
  [45.1, 65.5, 0.23, 0.0, -2.8, 0.116, 0, 0.66, 50.0, 'surge'],
  [57.9, 47.4, 0.24, 0.2, 1.1, 0.311, 0, 0.69, 180.0, 'snap'],
  [100.5, 14.7, 0.51, -0.4, 2.3, 0.197, 0, 0.82, 136.0, 'surge'],
  [24.5, 45.2, 0.44, 2.4, -1.5, 0.228, 0, 0.97, 157.0, 'snap'],
  [41.1, 50.0, 0.34, -0.0, -0.5, 0.039, 0, 0.42, 68.0, 'surge'],
  [28.8, 49.8, 0.61, 0.3, 2.9, 0.041, 0, 0.47, 30.0, 'snap'],
  [52.1, 35.4, 0.33, -0.0, -1.0, 0.306, 0, 0.96, 166.0, 'snap'],
  [25.8, 50.8, 1.26, 1.2, 2.9, 0.012, 0, 0.51, 2.0, 'snap'],
  [42.5, 70.3, 1.24, -0.0, -0.0, 0.198, 0, 0.91, 112.0, 'surge'],
  [42.8, 38.7, 1.79, 2.0, 0.7, 0.183, 0, 0.92, 96.0, 'snap'],
  [55.8, 102.6, 1.66, 0.5, -2.2, 0.311, 0, 0.78, 63.0, 'snap'],
  [63.8, 92.5, 1.99, -1.8, -2.4, 0.302, 0, 0.5, 16.0, 'snap'],
  [21.5, 74.8, 2.22, 0.3, 1.2, 0.068, 0, 0.78, 144.0, 'snap'],
  [63.7, 66.2, 1.41, 1.2, 0.8, 0.117, 0, 1.0, 150.0, 'flow'],
  [49.3, 44.4, 0.93, 1.6, 0.7, 0.308, 0, 0.7, 34.0, 'surge'],
  [51.2, 58.6, 1.84, 0.5, -2.2, 0.232, 0, 0.47, 17.0, 'snap'],
  [35.8, 62.3, 1.4, -1.7, -0.8, 0.216, 0, 0.44, 36.0, 'snap'],
  [33.1, 62.4, 1.75, -2.4, 1.8, 0.11, 0, 0.47, 152.0, 'creep'],
  [59.3, 40.8, 2.22, 0.4, -1.9, 0.199, 0, 0.62, 137.0, 'flow'],
  [40.3, 84.5, 2.21, -2.2, -1.0, 0.183, 0, 0.63, 78.0, 'snap'],
  [57.6, 79.3, 1.16, 1.8, -1.2, 0.034, 0, 0.94, 178.0, 'snap'],
  [61.7, 43.0, 1.32, -1.7, -0.6, 0.062, 0, 0.46, 93.0, 'creep'],
  [39.8, 54.1, 1.07, -0.6, 0.4, 0.039, 0, 0.48, 43.0, 'snap'],
  [5.8, 68.8, 0.92, -1.4, -1.3, 0.116, 0, 0.73, 75.0, 'surge'],
  [44.7, 53.8, 1.04, -0.3, 0.9, 0.187, 0, 0.81, 172.0, 'flow'],
  [28.5, 69.2, 2.1, 0.3, 0.6, 0.146, 0, 0.71, 51.0, 'creep'],
  [38.4, 59.6, 1.64, -0.1, -1.4, 0.316, 0, 0.8, 135.0, 'snap'],
  [50.7, 54.8, 1.47, 1.1, -2.7, 0.107, 0, 0.65, 105.0, 'surge'],
  [40.4, 21.2, 2.02, -1.7, 1.3, 0.085, 0, 0.86, 8.0, 'snap'],
  [57.6, 62.3, 5.49, -1.5, 1.2, 0.017, 0, 0.66, 21.0, 'snap'],
  [69.0, 26.5, 3.32, -0.8, -2.2, 0.142, 0, 0.77, 115.0, 'surge'],
  [38.1, 36.6, 3.27, -1.3, -2.2, 0.164, 0, 0.71, 56.0, 'creep'],
  [24.1, 53.0, 3.64, 0.7, 1.4, 0.238, 0, 0.53, 50.0, 'creep'],
  [47.3, 73.8, 3.43, 1.1, 0.8, 0.003, 0, 0.57, 5.0, 'flow'],
  [52.0, 55.5, 3.65, 1.5, 2.5, 0.055, 0, 0.56, 177.0, 'surge'],
  [36.3, 55.0, 3.26, 2.2, 1.8, 0.152, 0, 0.9, 151.0, 'surge'],
  [47.5, 41.4, 4.92, -0.7, -2.1, 0.052, 0, 0.91, 107.0, 'surge'],
  [45.5, 55.8, 4.67, 0.5, -0.2, 0.11, 0, 0.74, 78.0, 'snap'],
  [16.1, 40.4, 4.15, 1.9, -2.9, 0.105, 0, 0.95, 109.0, 'creep'],
  [35.9, 25.9, 5.28, -1.7, 0.9, 0.111, 0, 0.95, 58.0, 'surge'],
  [45.4, 54.2, 10.55, 1.1, -1.3, 0.18, 0, 1.0, 82.0, 'flow'],
  [49.4, 72.9, 6.79, 2.0, -2.9, 0.23, 0, 0.76, 143.0, 'flow'],
  [45.7, 50.1, 8.2, -2.1, 0.5, 0.06, 0, 0.47, 82.0, 'surge'],
  [48.0, 51.4, 7.13, -1.2, -2.9, 0.286, 0, 0.67, 105.0, 'snap'],
  [43.3, 61.4, 7.94, -1.4, -2.4, 0.107, 0, 0.44, 118.0, 'flow'],
]

const SPREAD_B: Lobe[] = [
  [48.2, 44.2, 18.9, -3.0, 0.1, 0.017, 1, 0.76, 175.0, 'flow'],
  [59.1, 38.7, 18.6, -5.8, -0.0, 0.046, 1, 0.8, 150.0, 'flow'],
  [49.7, 47.5, 16.0, -1.3, 4.1, 0.028, 1, 0.68, 121.0, 'creep'],
  [54.0, 46.2, 0.42, -2.1, -1.2, 0.102, 0, 0.83, 85.0, 'creep'],
  [79.4, 10.4, 0.59, -1.4, 1.1, 0.273, 0, 0.74, 29.0, 'flow'],
  [30.1, 22.1, 0.34, 0.7, -2.1, 0.253, 0, 0.91, 175.0, 'snap'],
  [49.9, 41.4, 0.23, 1.5, -0.6, 0.141, 0, 0.74, 79.0, 'surge'],
  [41.3, 95.1, 0.59, -2.7, -2.8, 0.22, 0, 0.49, 169.0, 'snap'],
  [45.1, 45.0, 0.29, 1.3, -0.8, 0.022, 0, 0.84, 46.0, 'flow'],
  [57.4, 46.5, 0.54, 2.1, 0.9, 0.129, 0, 0.55, 37.0, 'snap'],
  [56.4, 62.3, 0.22, -2.3, 1.2, 0.086, 0, 0.55, 75.0, 'flow'],
  [81.1, 41.2, 0.29, -0.6, -2.3, 0.018, 0, 0.66, 142.0, 'surge'],
  [75.6, 49.7, 0.28, -2.0, 0.7, 0.137, 0, 0.72, 16.0, 'snap'],
  [57.2, 55.6, 0.47, 1.9, -0.3, 0.295, 0, 0.72, 61.0, 'flow'],
  [54.7, 47.5, 0.42, 0.8, 2.5, 0.247, 0, 0.82, 10.0, 'creep'],
  [56.4, 44.9, 0.59, -2.0, -1.8, 0.271, 0, 0.6, 65.0, 'snap'],
  [68.1, 65.2, 0.57, -0.4, 2.6, 0.085, 0, 0.73, 58.0, 'snap'],
  [49.9, 47.0, 0.47, 0.4, 0.9, 0.025, 0, 0.89, 19.0, 'snap'],
  [66.5, 35.7, 0.24, 3.0, 2.0, 0.265, 0, 0.87, 57.0, 'snap'],
  [83.7, 59.4, 0.37, 1.4, -0.5, 0.042, 0, 0.82, 52.0, 'flow'],
  [74.8, 16.4, 0.45, -2.2, 0.2, 0.239, 0, 0.72, 79.0, 'surge'],
  [50.5, 53.9, 0.61, -0.6, -0.7, 0.175, 0, 0.9, 36.0, 'flow'],
  [87.0, 33.0, 0.37, 0.0, 0.2, 0.189, 0, 0.57, 133.0, 'snap'],
  [54.3, 49.0, 0.31, 0.9, 3.0, 0.014, 0, 0.48, 147.0, 'snap'],
  [56.5, 22.9, 0.62, 0.5, 0.6, 0.115, 0, 0.77, 56.0, 'snap'],
  [54.0, 50.3, 0.64, -1.9, -0.7, 0.23, 0, 0.87, 160.0, 'creep'],
  [45.6, 43.7, 0.38, -2.1, -2.7, 0.137, 0, 0.66, 16.0, 'snap'],
  [25.3, 44.1, 0.49, 0.6, 1.3, 0.067, 0, 0.98, 45.0, 'snap'],
  [50.7, 67.4, 0.46, -1.0, -1.3, 0.255, 0, 0.82, 102.0, 'snap'],
  [1.1, 24.5, 0.41, 1.0, 2.7, 0.33, 0, 0.82, 43.0, 'flow'],
  [55.9, 30.2, 0.48, 1.9, -3.0, 0.323, 0, 0.63, 91.0, 'snap'],
  [54.0, 46.4, 0.43, 0.6, -1.9, 0.308, 0, 0.81, 63.0, 'flow'],
  [61.2, 44.4, 0.47, 0.6, -2.9, 0.324, 0, 0.72, 131.0, 'snap'],
  [50.9, 46.0, 0.36, 2.8, -2.8, 0.149, 0, 0.78, 0.0, 'flow'],
  [60.1, 32.7, 0.31, 0.3, 2.6, 0.05, 0, 0.46, 115.0, 'flow'],
  [67.0, 58.5, 0.37, 2.2, -1.0, 0.068, 0, 0.46, 43.0, 'surge'],
  [62.3, 29.6, 0.33, -2.1, -2.0, 0.008, 0, 0.58, 65.0, 'flow'],
  [22.6, 32.7, 0.55, -1.4, 0.8, 0.26, 0, 0.47, 121.0, 'creep'],
  [59.0, 46.9, 0.56, 1.4, -2.0, 0.22, 0, 0.95, 5.0, 'snap'],
  [33.3, 57.9, 0.59, 0.9, 0.1, 0.247, 0, 0.51, 33.0, 'snap'],
  [32.8, 57.9, 0.5, -0.1, 0.9, 0.094, 0, 0.97, 80.0, 'snap'],
  [39.1, 41.8, 0.25, 1.6, -2.6, 0.286, 0, 0.74, 82.0, 'snap'],
  [66.1, 40.4, 0.24, -0.8, -1.9, 0.28, 0, 0.56, 4.0, 'snap'],
  [25.0, 92.2, 0.43, 2.5, 2.5, 0.181, 0, 0.56, 63.0, 'snap'],
  [50.1, 45.5, 1.13, 0.9, -1.7, 0.289, 0, 0.81, 167.0, 'creep'],
  [43.1, 27.7, 2.21, -2.2, -0.9, 0.073, 0, 0.56, 166.0, 'snap'],
  [47.1, 34.1, 0.96, -2.6, -0.0, 0.018, 0, 0.73, 58.0, 'creep'],
  [66.6, 35.1, 1.24, 1.9, -1.1, 0.335, 0, 0.69, 108.0, 'snap'],
  [55.2, 43.7, 1.83, 1.3, -2.0, 0.122, 0, 0.96, 145.0, 'snap'],
  [59.2, 38.8, 1.98, 1.4, 2.4, 0.259, 0, 0.81, 66.0, 'snap'],
  [42.3, 4.2, 1.32, 1.8, 2.2, 0.266, 0, 0.75, 40.0, 'snap'],
  [51.6, 58.7, 2.0, -0.7, -2.5, 0.311, 0, 0.95, 136.0, 'surge'],
  [60.2, 43.9, 2.0, -1.0, 2.1, 0.12, 0, 0.97, 174.0, 'surge'],
  [53.4, 46.6, 2.27, 0.3, 0.5, 0.128, 0, 0.45, 90.0, 'snap'],
  [37.2, 39.9, 1.38, -2.3, 1.7, 0.059, 0, 0.57, 53.0, 'surge'],
  [67.9, 41.7, 1.04, 2.7, 0.5, 0.297, 0, 0.86, 1.0, 'flow'],
  [59.4, 53.6, 1.21, -1.2, -0.2, 0.057, 0, 0.71, 100.0, 'snap'],
  [64.5, 44.4, 1.78, -1.1, -1.3, 0.324, 0, 0.52, 76.0, 'surge'],
  [60.8, 45.7, 1.31, -1.1, -1.7, 0.158, 0, 0.43, 160.0, 'snap'],
  [61.4, 54.7, 2.03, 0.0, -2.7, 0.256, 0, 0.82, 4.0, 'creep'],
  [55.7, 45.9, 1.3, -2.9, 2.3, 0.186, 0, 0.49, 46.0, 'surge'],
  [43.8, 48.2, 1.72, 1.2, 1.4, 0.095, 0, 0.46, 172.0, 'snap'],
  [58.5, 22.2, 1.55, -2.0, -2.0, 0.158, 0, 0.76, 36.0, 'surge'],
  [50.4, 49.0, 2.06, 0.2, -0.9, 0.106, 0, 0.59, 72.0, 'surge'],
  [46.0, 31.6, 1.25, -2.1, -2.1, 0.046, 0, 0.8, 78.0, 'creep'],
  [69.9, 79.0, 1.65, -1.4, 2.9, 0.034, 0, 0.43, 173.0, 'flow'],
  [51.5, 38.9, 3.96, -1.6, -2.6, 0.084, 0, 0.69, 137.0, 'surge'],
  [47.4, 39.1, 3.83, -0.9, -1.1, 0.141, 0, 0.52, 158.0, 'surge'],
  [52.8, 31.0, 3.89, 2.2, -1.0, 0.203, 0, 0.89, 84.0, 'creep'],
  [54.3, 50.3, 4.51, -0.5, 0.4, 0.156, 0, 0.67, 69.0, 'creep'],
  [18.4, 44.0, 5.51, -1.5, 1.0, 0.187, 0, 0.77, 95.0, 'snap'],
  [47.8, 38.1, 3.54, -1.2, -2.5, 0.331, 0, 0.75, 165.0, 'surge'],
  [33.0, 54.1, 3.37, -0.4, 0.9, 0.281, 0, 0.92, 2.0, 'snap'],
  [31.8, 40.9, 4.64, -1.3, -0.6, 0.261, 0, 0.42, 40.0, 'snap'],
  [63.1, 45.6, 2.95, 3.0, -0.4, 0.269, 0, 0.82, 59.0, 'creep'],
  [56.9, 47.3, 5.57, 0.7, -2.0, 0.056, 0, 0.88, 127.0, 'flow'],
  [36.1, 38.5, 5.55, 1.2, 1.2, 0.108, 0, 0.47, 59.0, 'surge'],
  [46.5, 43.8, 8.58, -0.9, 2.3, 0.127, 0, 0.58, 86.0, 'surge'],
  [49.1, 46.8, 7.77, 3.0, 2.9, 0.319, 0, 0.82, 53.0, 'flow'],
  [53.9, 42.5, 6.9, -1.4, 1.0, 0.029, 0, 0.99, 145.0, 'surge'],
  [46.4, 49.9, 7.59, 0.7, 1.7, 0.022, 0, 0.9, 153.0, 'creep'],
  [52.7, 43.8, 7.26, -2.8, 2.6, 0.117, 0, 0.74, 178.0, 'creep'],
]

/** cx, cy, half-length, half-width, angle deg, start — the rivulets that run
 *  out of the pool. Circles merging can only make lobes; an ink spill throws
 *  long thin arms, and those arms are what read as pulling and stretching. */
type Arm = [number, number, number, number, number, number]

const ARMS_A: Arm[] = [
  [27.0, 59.8, 19.8, 4.2, 162.9, 0.18],
  [25.8, 53.0, 20.2, 2.1, 182.8, 0.194],
  [30.2, 37.2, 23.1, 1.9, 226.8, 0.131],
  [65.6, 66.6, 23.3, 3.5, 32.6, 0.053],
  [71.3, 51.2, 25.5, 3.4, 353.6, 0.225],
  [52.7, 64.2, 12.2, 3.1, 56.7, 0.058],
  [51.6, 68.3, 15.4, 1.7, 68.5, 0.179],
]

const ARMS_B: Arm[] = [
  [37.9, 41.0, 16.8, 4.0, 197.3, 0.127],
  [37.2, 44.9, 16.8, 2.8, 183.7, 0.332],
  [68.5, 57.1, 18.2, 2.2, 37.3, 0.145],
  [70.6, 45.9, 16.6, 3.3, 359.5, 0.166],
  [51.8, 27.9, 18.3, 2.1, 263.0, 0.17],
  [34.6, 58.6, 23.1, 3.2, 146.9, 0.099],
  [46.6, 31.6, 16.2, 3.0, 242.6, 0.106],
]

const SCENES: Scene[] = [
  {
    ground: WHITE,
    type: BLACK,
    seed: 0,
    anchors: [],
    eyebrow: 'Tayler Ramsay',
    head: 'I design the system.',
    sub: 'Product design · front-end · applied AI',
  },
  {
    ground: BLACK,
    type: WHITE,
    seed: 7,
    anchors: SPREAD,
    arms: ARMS_A,
    eyebrow: '01 — Versatile',
    head: 'Then I ship it.',
    sub: 'Financing software used at scale. 6M applications a year.',
  },
  {
    ground: WHITE,
    type: BLACK,
    seed: 23,
    anchors: SPREAD_B,
    arms: ARMS_B,
    eyebrow: '02 — Evidence',
    head: 'Answers you can check.',
    sub: 'Every claim sits beside the page it came from.',
  },
]

export default function InkPrototype() {
  const root = React.useRef<HTMLDivElement>(null)
  const flips = SCENES.length - 1

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#ink-stage',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
        },
      })

      gsap.utils.toArray<SVGSVGElement>('[data-layer]').forEach((layer, i) => {
        const slot = 1 / flips
        const at = i * slot
        const lobes = layer.querySelectorAll<SVGCircleElement>('[data-lobe]')
        const disp = layer.querySelector<SVGFEDisplacementMapElement>('[data-disp]')!
        const turb = layer.querySelector<SVGFETurbulenceElement>('[data-turb]')!

        lobes.forEach((lobe) => {
          const r = Number(lobe.dataset.r)
          const dx = Number(lobe.dataset.dx)
          const dy = Number(lobe.dataset.dy)
          const sat = lobe.dataset.sat === '1'
          const cx = Number(lobe.getAttribute('cx'))
          const cy = Number(lobe.getAttribute('cy'))
          const start = at + Number(lobe.dataset.start) * slot

          // Satellites hit fast and stay their size — a flung droplet does not grow.
          // Primaries keep feeding the whole way, which is what spreads the flip
          // across the full scroll instead of finishing in the first sixth of it.
          const ratio = Number(lobe.dataset.ratio) || 1
          // deterministic per-mark jitter so the curve is unique but reversible
          let h = 0
          for (const ch of `${cx}${cy}${r}`) h = (h * 31 + ch.charCodeAt(0)) % 9973
          const rr = () => ((h = (h * 1103515245 + 12345) % 2147483648) / 2147483648)
          const ez = easeFor(lobe.dataset.kind ?? 'flow', rr)
          if (sat) {
            tl.fromTo(lobe, { attr: { rx: 0, ry: 0 } },
              { attr: { rx: r, ry: r * ratio }, ease: ez, duration: slot * 0.05 }, start)
          } else {
            tl.fromTo(lobe, { attr: { rx: 0, ry: 0 } },
              { attr: { rx: r, ry: r * ratio }, ease: ez, duration: slot * 0.18 }, start)
            tl.to(lobe, { attr: { rx: r * 1.9, ry: r * ratio * 1.9 }, ease: ez, duration: slot * 0.42 }, start + slot * 0.2)
            tl.to(lobe, { attr: { rx: r * 9.5, ry: r * ratio * 9.5 }, ease: 'power2.in', duration: slot * 0.34 }, at + slot * 0.62)
          }

          tl.to(lobe, { attr: { cx: cx + dx }, ease: 'sine.inOut', duration: slot * 0.72 }, start)
          tl.to(lobe, { attr: { cy: cy + dy }, ease: 'sine.inOut', duration: slot * 0.52 }, start + slot * 0.1)
        })

        layer.querySelectorAll<SVGEllipseElement>('[data-arm]').forEach((arm) => {
          const rx = Number(arm.dataset.rx)
          const ry = Number(arm.dataset.ry)
          const start = at + Number(arm.dataset.start) * slot
          // run out fast and thin — that is a rivulet, not a lobe
          tl.fromTo(arm, { attr: { rx: 0, ry: ry * 0.35 } },
            { attr: { rx, ry }, ease: 'power2.out', duration: slot * 0.3 }, start)
          // then the pool floods along them
          tl.to(arm, { attr: { rx: 120, ry: ry * 9 }, ease: 'sine.in', duration: slot * 0.36 }, at + slot * 0.6)
        })

        // The field itself turns slightly through the flip. A few degrees is enough
        // to stop every neck forming on the same axis, and it is what makes the mass
        // feel carried rather than inflated.
        const field = layer.querySelector<SVGGElement>('[data-field]')
        if (field) {
          tl.fromTo(
            field,
            { rotate: -4, transformOrigin: '50% 50%' },
            { rotate: 5, transformOrigin: '50% 50%', ease: 'sine.inOut', duration: slot },
            at,
          )
        }

        // displacement peaks while the mass travels and relaxes as it lands —
        // that rise-and-settle is the pull and stretch
        tl.fromTo(disp, { attr: { scale: 6 } }, { attr: { scale: 30 }, ease: 'none', duration: slot * 0.5 }, at)
        tl.to(disp, { attr: { scale: 16 }, ease: 'sine.inOut', duration: slot * 0.42 }, at + slot * 0.54)
        tl.fromTo(
          turb,
          { attr: { baseFrequency: 0.014 } },
          { attr: { baseFrequency: 0.026 }, ease: 'none', duration: slot * 0.9 },
          at,
        )
      })

      // capture hook: lets a frame grab step the flip at exact progress values
      // instead of approximating with scroll ticks
      ;(window as any).__inkTL = tl

      if (document.fonts?.ready) document.fonts.ready.then(() => ScrollTrigger.refresh())
    },
    { scope: root },
  )

  return (
    <div ref={root} style={{ fontFamily: SANS, background: SCENES[0].ground }}>
      <Badge />

      <section id="ink-stage" style={{ height: `${flips * 220 + 100}vh` }}>
        <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}>
          {/* base scene — always there, never moves, never scrolls away */}
          <SceneLayer scene={SCENES[0]} />

          {/* each later scene is revealed over the last by its own ink */}
          {SCENES.slice(1).map((scene, i) => (
            <SceneLayer key={i} scene={scene} maskId={`ink-${i}`} />
          ))}
        </div>
      </section>
    </div>
  )
}

function SceneLayer({ scene, maskId }: { scene: Scene; maskId?: string }) {
  const filterId = maskId ? `${maskId}-f` : undefined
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
          {/* PRIMARY MASSES — torn and irregular. Blur to merge, threshold to
              snap the edge, then displace hard so the silhouette rips. */}
          <filter id={filterId} x="-80%" y="-80%" width="260%" height="260%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4.2" result="merged" />
            <feColorMatrix in="merged" type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11" result="hard" />
            <feTurbulence data-turb type="turbulence" baseFrequency="0.014" numOctaves={2}
              seed={scene.seed} result="noise" />
            <feDisplacementMap data-disp in="hard" in2="noise" scale="6"
              xChannelSelector="R" yChannelSelector="G" result="pushed" />
            <feGaussianBlur in="pushed" stdDeviation="0.9" result="rounded" />
            <feColorMatrix in="rounded" type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" />
          </filter>

          {/* SATELLITES — surface tension keeps a flung droplet round. Barely any
              displacement, just enough to stop them being perfect circles, and a
              lighter merge so small drops stay separate instead of pooling. */}
          <filter id={`${filterId}-s`} x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="0.9" result="m" />
            <feColorMatrix in="m" type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -13" result="h" />
            <feTurbulence type="turbulence" baseFrequency="0.09" numOctaves={2} seed={scene.seed + 3} result="n" />
            <feDisplacementMap data-disp-s in="h" in2="n" scale="1.1"
              xChannelSelector="R" yChannelSelector="G" />
          </filter>

          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
            <g data-field filter={`url(#${filterId})`}>
              {scene.anchors.filter((a) => a[6] === 1).map(([cx, cy, r, dx, dy, s, , ratio, rot, kind], k) => (
                <ellipse key={`p${k}`} data-lobe data-r={r} data-ratio={ratio} data-dx={dx} data-dy={dy}
                  data-kind={kind} data-start={s} cx={cx} cy={cy} rx="0" ry="0"
                  transform={`rotate(${rot} ${cx} ${cy})`} fill="#fff" />
              ))}
              {(scene.arms ?? []).map(([cx, cy, rx, ry, rot, s], k) => (
                <ellipse
                  key={`a${k}`}
                  data-arm
                  data-rx={rx}
                  data-ry={ry}
                  data-start={s}
                  cx={cx}
                  cy={cy}
                  rx="0"
                  ry={ry}
                  transform={`rotate(${rot} ${cx} ${cy})`}
                  fill="#fff"
                />
              ))}
            </g>
            <g filter={`url(#${filterId}-s)`}>
              {scene.anchors.filter((a) => a[6] === 0).map(([cx, cy, r, dx, dy, s, , ratio, rot, kind], k) => (
                <ellipse key={`s${k}`} data-lobe data-sat="1" data-r={r} data-ratio={ratio} data-dx={dx}
                  data-dy={dy} data-kind={kind} data-start={s} cx={cx} cy={cy} rx="0" ry="0"
                  transform={`rotate(${rot} ${cx} ${cy})`} fill="#fff" />
              ))}
            </g>
          </mask>
        </defs>
      )}

      <g mask={masked ? `url(#${maskId})` : undefined}>
        <rect x="0" y="0" width="100" height="100" fill={scene.ground} />
        <text
          x="8"
          y="45"
          fill={scene.type}
          style={{ font: `500 2.1px ${SANS}`, letterSpacing: '0.42px', textTransform: 'uppercase', opacity: 0.55 }}
        >
          {scene.eyebrow}
        </text>
        <text
          x="8"
          y="57"
          fill={scene.type}
          style={{
            fontFamily: `'Guggenheim Sans', system-ui, sans-serif`,
            fontStyle: 'italic',
            fontWeight: 500,
            fontSize: '8.4px',
            letterSpacing: '-0.28px',
          }}
        >
          {scene.head}
        </text>
        <text x="8" y="64" fill={scene.type} style={{ font: `400 2.6px ${SANS}`, opacity: 0.7 }}>
          {scene.sub}
        </text>
      </g>
    </svg>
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
