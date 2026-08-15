'use client'

/**
 * The hero is a pinned stage, not a block that scrolls past. It takes a runway
 * of a couple of screens and sticks to the viewport while scroll position, not a
 * timer, walks the headline in one word at a time from the left, then brings the
 * paragraph and the mark, then the links and the figures. The word windows
 * overlap, which is what makes it read fast instead of plodding.
 *
 * With reduced motion everything renders in its final position in normal flow.
 * Nothing here is required in order to read the page.
 */

import React from 'react'
import {
  cubicBezier,
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { useMotionPreference } from '@/hooks/use-reduced-motion'
import { scrollTo } from '@/components/motion/scroll-provider'

const LINE_ONE = ['I', 'design', 'products,']
const LINE_TWO = ['then', 'I', 'build', 'products.']
const WORD_COUNT = LINE_ONE.length + LINE_TWO.length

const WORDS_END = 0.44
const WORD_SPAN = 0.15

// Fast in, long settle. easeOutExpo is the curve that reads as "arrives with
// intent and lands softly" rather than sliding linearly into place.
const EASE_OUT_EXPO = cubicBezier(0.16, 1, 0.3, 1)

function Word({
  word,
  index,
  progress,
}: {
  word: string
  index: number
  progress: MotionValue<number>
}) {
  const step = (WORDS_END - WORD_SPAN) / Math.max(WORD_COUNT - 1, 1)
  // Shifted back by one step so word one is already set when the page loads.
  // Landing on a blank headline reads as broken, not as restraint.
  const start = (index - 1) * step
  const end = start + WORD_SPAN

  // In from the RIGHT, pinning to its left-hand resting position.
  const x = useTransform(progress, [start, end], ['0.85em', '0em'], {
    ease: EASE_OUT_EXPO,
  })
  const opacity = useTransform(progress, [start, start + WORD_SPAN * 0.45], [0, 1], {
    ease: EASE_OUT_EXPO,
  })

  return (
    <motion.span
      style={{ x, opacity }}
      className="mr-[0.26em] inline-block will-change-transform"
    >
      {word}
    </motion.span>
  )
}

export function HeroSection() {
  const motionPref = useMotionPreference()
  const noAnimation = motionPref !== 'regular'
  const runway = React.useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: runway,
    offset: ['start start', 'end end'],
  })

  // Raw scroll progress is as jagged as the wheel deltas that produced it, which
  // is what made the word reveal stutter. A spring between the scroll and the
  // transforms smooths it into continuous motion while still tracking position
  // in both directions. restDelta stops micro-oscillation at the ends.
  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.28,
    restDelta: 0.0005,
  })

  const paraOpacity = useTransform(progress, [0.42, 0.58], [0, 1], { ease: EASE_OUT_EXPO })
  const paraY = useTransform(progress, [0.42, 0.58], ['1.6rem', '0rem'], { ease: EASE_OUT_EXPO })
  const markOpacity = useTransform(progress, [0.46, 0.66], [0, 1], { ease: EASE_OUT_EXPO })
  const markScale = useTransform(progress, [0.46, 0.66], [0.88, 1], { ease: EASE_OUT_EXPO })
  const tailOpacity = useTransform(progress, [0.6, 0.76], [0, 1], { ease: EASE_OUT_EXPO })
  const tailY = useTransform(progress, [0.6, 0.76], ['1.4rem', '0rem'], { ease: EASE_OUT_EXPO })

  const stats = [
    { number: '20', label: 'Years of craft' },
    { number: '12', label: 'Years shipping JS / TS' },
    { number: '3', label: 'Years orchestrating agents' },
  ]

  const handleScrollToSection = (sectionId: string) => {
    const element = document.querySelector(sectionId)
    if (element) scrollTo(element as HTMLElement)
  }

  const meta = (
    <p className="t-meta mb-9 flex flex-wrap items-center gap-x-4 gap-y-2">
      <span>Tayler Ramsay</span>
      <span aria-hidden="true" className="text-border">/</span>
      <span>Full-stack design engineer</span>
      <span aria-hidden="true" className="text-border">/</span>
      <span className="text-foreground">Open to 2026 work</span>
    </p>
  )

  const paragraph = (
    <p className="t-lead max-w-[34rem]">
      Twenty years of visual and interaction craft, and twelve of writing the
      production code underneath it, from the TypeScript in the browser to the
      Kotlin, Node and Python services and the PostgreSQL behind them. Most of
      what I make now is AI-native and developer-facing: interfaces for systems
      that stream, cite their sources, and are sometimes wrong.
    </p>
  )

  const mark = (
    <div
      aria-hidden="true"
      className="logo-mark h-40 w-40 shrink-0 lg:h-60 lg:w-60 xl:h-72 xl:w-72"
    />
  )

  const tail = (
    <>
      <nav
        aria-label="Primary"
        className="mb-14 mt-11 flex flex-col gap-x-10 gap-y-3 sm:flex-row sm:items-center"
      >
        <button
          onClick={() => handleScrollToSection('#projects')}
          className="group draw-underline inline-flex items-baseline gap-2 pb-1 text-left text-base font-medium text-foreground focus-ring"
        >
          <span>See the work</span>
          <span aria-hidden="true" className="transition-transform group-hover:translate-y-0.5">
            &darr;
          </span>
        </button>
        <a
          href="mailto:ramsay.tayler@gmail.com"
          className="group draw-underline inline-flex items-baseline gap-2 pb-1 text-base text-foreground/70 transition-colors hover:text-foreground focus-ring"
        >
          <span>ramsay.tayler@gmail.com</span>
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
            &rarr;
          </span>
        </a>
      </nav>

      <dl className="measure grid grid-cols-3 gap-x-6 border-t border-foreground/25 pt-6">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dd className="font-display tabular text-[2.5rem] font-bold leading-none tracking-[-0.03em] text-foreground">
              {stat.number}
            </dd>
            <dt className="t-meta mt-2.5 block">{stat.label}</dt>
          </div>
        ))}
      </dl>
    </>
  )

  if (noAnimation) {
    return (
      <section id="hero" className="relative pt-36 pb-20 sm:pt-44 sm:pb-24">
        <div className="shell relative z-10">
          <div className="measure-wide">
            {meta}
            <h1 className="font-display t-display mb-9 text-foreground">
              I design products,
              <br />
              then I build products.
            </h1>
          </div>
          <div className="flex flex-col items-start gap-10 lg:flex-row lg:items-center lg:justify-between">
            {paragraph}
            <div className="hidden lg:block">{mark}</div>
          </div>
          {tail}
        </div>
      </section>
    )
  }

  return (
    <section id="hero" aria-label="Introduction">
      <div ref={runway} style={{ height: '240vh' }}>
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <div className="shell relative z-10 w-full">
            {meta}

            <h1 className="font-display t-display mb-9 text-foreground">
              <span className="block">
                {LINE_ONE.map((w, i) => (
                  <Word key={w + i} word={w} index={i} progress={progress} />
                ))}
              </span>
              <span className="block">
                {LINE_TWO.map((w, i) => (
                  <Word
                    key={w + i}
                    word={w}
                    index={i + LINE_ONE.length}
                    progress={progress}
                  />
                ))}
              </span>
            </h1>

            <div className="flex flex-col items-start gap-10 lg:flex-row lg:items-center lg:justify-between">
              <motion.div style={{ opacity: paraOpacity, y: paraY }}>
                {paragraph}
              </motion.div>
              <motion.div
                style={{ opacity: markOpacity, scale: markScale }}
                className="hidden shrink-0 lg:block"
              >
                {mark}
              </motion.div>
            </div>

            <motion.div style={{ opacity: tailOpacity, y: tailY }}>
              {tail}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
