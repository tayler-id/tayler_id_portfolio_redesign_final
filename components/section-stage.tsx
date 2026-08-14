'use client'

/**
 * A section as a stage. The wrapper gives the section a scroll runway and the
 * inner panel sticks to the viewport, so the content arrives in place and then
 * clears out sideways instead of the page sliding upward past it.
 *
 * Enter from the left, hold, leave to the left. The hold is the majority of the
 * runway so the section is readable for most of its scroll, not just at one
 * exact offset.
 *
 * Reduced motion drops the runway and the pin entirely and renders the section
 * in normal flow.
 */

import React from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useMotionPreference } from '@/hooks/use-reduced-motion'

export function SectionStage({
  children,
  className,
  runway = 200,
  curtain = 'ink',
}: {
  children: React.ReactNode
  className?: string
  /** Runway height in vh. More runway means a longer hold. */
  runway?: number
  /** Colour of the sweeping curtain that reveals the section. */
  curtain?: 'ink' | 'paper' | 'none'
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const motionPref = useMotionPreference()
  const noAnimation = motionPref !== 'regular'

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  })

  const x = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], ['-32%', '0%', '0%', '-32%'])
  const opacity = useTransform(scrollYProgress, [0, 0.18, 0.82, 1], [0, 1, 1, 0])

  // The curtain: an ellipse anchored off the right edge that shrinks away as
  // the section arrives. Curved while it is large, flat as it leaves.
  const clip = useTransform(
    scrollYProgress,
    [0, 0.1, 0.22, 0.3],
    [
      'ellipse(260% 220% at 112% 50%)',
      'ellipse(150% 160% at 112% 50%)',
      'ellipse(40% 120% at 112% 50%)',
      'ellipse(0% 110% at 112% 50%)',
    ]
  )

  if (noAnimation) {
    return <div className={className}>{children}</div>
  }

  return (
    <div ref={ref} className={className} style={{ height: `${runway}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        {curtain !== 'none' && (
          <motion.div
            aria-hidden="true"
            style={{ clipPath: clip }}
            className={`sweep-layer ${curtain === 'ink' ? 'sweep-ink' : 'sweep-paper'}`}
          />
        )}
        <motion.div
          style={{ x, opacity }}
          className="flex h-full items-center overflow-y-auto will-change-transform"
        >
          <div className="w-full py-16">{children}</div>
        </motion.div>
      </div>
    </div>
  )
}
