'use client'

/**
 * The single scroll owner for the whole site.
 *
 * There is exactly one per-frame clock: gsap.ticker. It drives Lenis, and Lenis
 * tells ScrollTrigger when position changed. Lenis never runs its own rAF, and
 * nothing else on the page is allowed to move the scroll position. Two clocks is
 * the bug this file exists to prevent — pins drift, scrub stutters, and reverse
 * scrolling lands a frame behind where it should.
 *
 * Under reduced motion the smoothing is not shortened, it is absent: no Lenis
 * instance is created at all and the browser scrolls natively. Shortening the
 * duration still moves content the visitor asked not to have moved.
 */

import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

// Answer key 52: desktop pointer input only, and these three numbers. Higher lerp
// reads as delay rather than weight — the "rubber band behind the cursor" feel.
const LERP = 0.09
const WHEEL_MULTIPLIER = 0.9

let registered = false

/**
 * The live Lenis instance, or null when smoothing is off (reduced motion, touch).
 * Module-level rather than context so a click handler can reach it without every
 * consumer re-rendering on scroll.
 */
let instance: Lenis | null = null

/**
 * Scroll to an element or offset. Always use this instead of scrollIntoView or
 * window.scrollTo — those move the page behind Lenis's back, so its internal
 * position desyncs and the next wheel event snaps back to where it thought it was.
 * Falls back to native behaviour when no Lenis is running, which is correct: under
 * reduced motion the jump should be instant.
 */
export function scrollTo(target: string | HTMLElement | number) {
  if (instance) {
    instance.scrollTo(target)
    return
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'auto' })
    return
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target
  el?.scrollIntoView({ behavior: 'auto' })
}

export function ScrollProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (!registered) {
      gsap.registerPlugin(ScrollTrigger)
      registered = true
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

    // Coarse pointer means touch. Answer key 26 and 52: mobile keeps native
    // vertical touch scrolling, so Lenis never runs there.
    const coarse = window.matchMedia('(pointer: coarse)')

    let lenis: Lenis | null = null
    let tick: ((time: number) => void) | null = null

    const start = () => {
      if (lenis || reduced.matches || coarse.matches) return

      lenis = instance = new Lenis({
        autoRaf: false, // gsap.ticker owns the clock
        lerp: LERP,
        wheelMultiplier: WHEEL_MULTIPLIER,
        syncTouch: false,
      })

      lenis.on('scroll', ScrollTrigger.update)

      // gsap.ticker reports seconds; lenis.raf expects milliseconds.
      tick = (time: number) => lenis?.raf(time * 1000)
      gsap.ticker.add(tick)

      // GSAP compresses ticker time after a stall, which desyncs from Lenis's
      // lerped position and shows up as a jump. Off.
      gsap.ticker.lagSmoothing(0)
    }

    const stop = () => {
      if (tick) gsap.ticker.remove(tick)
      tick = null
      lenis?.destroy()
      lenis = instance = null
      gsap.ticker.lagSmoothing(500, 33) // back to GSAP's default
    }

    const sync = () => {
      stop()
      start()
      ScrollTrigger.refresh()
    }

    start()

    reduced.addEventListener('change', sync)
    coarse.addEventListener('change', sync)

    return () => {
      reduced.removeEventListener('change', sync)
      coarse.removeEventListener('change', sync)
      stop()
    }
  }, [])

  return <>{children}</>
}
