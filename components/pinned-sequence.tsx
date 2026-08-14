'use client'

/**
 * A pinned scroll sequence. The wrapper is N screens tall; inside it a sticky
 * stage holds every panel stacked on top of each other. Scroll progress across
 * the wrapper decides which panel owns the stage: the incoming one slides in
 * from the left, the outgoing one leaves to the left, one at a time, until the
 * sequence is spent and the page continues normally.
 *
 * Two things this deliberately does NOT do:
 *   - It does not hijack the wheel. Scroll distance maps linearly to progress,
 *     so the scrollbar, keyboard, trackpad momentum and find-in-page all behave.
 *   - It does not hide content from anyone who cannot use it. Without motion,
 *     or without JS, the panels render as a normal stacked list.
 */

import React from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useMotionPreference } from '@/hooks/use-reduced-motion'

/** Portion of the sequence each panel owns while fully on stage. */
const HOLD = 0.55

function Panel({
  children,
  index,
  count,
  progress,
}: {
  children: React.ReactNode
  index: number
  count: number
  progress: MotionValue<number>
}) {
  const slice = 1 / count
  const start = index * slice
  const end = start + slice

  // Enter from the left, hold, then leave to the left.
  const enterEnd = start + slice * ((1 - HOLD) / 2)
  const exitStart = end - slice * ((1 - HOLD) / 2)

  const first = index === 0
  const last = index === count - 1

  const x = useTransform(
    progress,
    [start, enterEnd, exitStart, end],
    [first ? '0%' : '-38%', '0%', '0%', last ? '0%' : '-38%']
  )
  const opacity = useTransform(
    progress,
    [start, enterEnd, exitStart, end],
    [first ? 1 : 0, 1, 1, last ? 1 : 0]
  )
  const scale = useTransform(
    progress,
    [start, enterEnd, exitStart, end],
    [first ? 1 : 0.96, 1, 1, last ? 1 : 0.96]
  )

  return (
    <motion.div
      style={{ x, opacity, scale }}
      className="absolute inset-0 flex items-center overflow-y-auto"
      aria-hidden={undefined}
    >
      <div className="w-full py-10">{children}</div>
    </motion.div>
  )
}

export function PinnedSequence({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const panels = React.Children.toArray(children)
  const count = panels.length
  const wrapper = React.useRef<HTMLDivElement>(null)
  const motionPref = useMotionPreference()
  const noAnimation = motionPref !== 'regular'

  const { scrollYProgress } = useScroll({
    target: wrapper,
    offset: ['start start', 'end end'],
  })

  // Reduced motion, or a single panel: render as an ordinary stacked list.
  if (noAnimation || count < 2) {
    return (
      <div className={`space-y-28 sm:space-y-36 ${className ?? ''}`}>
        {panels}
      </div>
    )
  }

  return (
    <div
      ref={wrapper}
      className={className}
      style={{ height: `${count * 100}vh` }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="relative h-full">
          {panels.map((panel, i) => (
            <Panel
              key={i}
              index={i}
              count={count}
              progress={scrollYProgress}
            >
              {panel}
            </Panel>
          ))}
        </div>
      </div>
    </div>
  )
}
