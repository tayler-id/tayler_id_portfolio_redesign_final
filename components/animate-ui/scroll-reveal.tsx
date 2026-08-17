'use client'

/**
 * A scroll reveal that CANNOT hide content.
 *
 * The previous version started at opacity 0 and waited for an intersection
 * observer to bring it back. Three separate times that trigger failed to fire
 * and whole sections of the portfolio rendered invisible on screen: the about
 * copy, the project entries, the record. A fade is worth a few hundred
 * milliseconds of polish; it is not worth ever costing the reader the page.
 *
 * So the content is always fully opaque. The reveal is a small upward drift,
 * nothing more, and if the observer never fires the only cost is that the
 * element sits where it already belongs.
 */

import React from 'react'
import { motion, useInView } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useMotionPreference } from '@/hooks/use-reduced-motion'

interface ScrollRevealProps {
  children: React.ReactNode
  className?: string
  direction?: 'up' | 'down' | 'left' | 'right' | 'fade'
  delay?: number
  duration?: number
  distance?: number
  threshold?: number
  once?: boolean
}

export function ScrollReveal({
  children,
  className,
  direction = 'up',
  delay = 0,
  duration = 0.6,
  distance = 18,
  once = true,
}: ScrollRevealProps) {
  const ref = React.useRef(null)
  const motionPref = useMotionPreference()
  const noAnimation = motionPref !== 'regular'
  const inView = useInView(ref, { once, amount: 'some' })

  const offset = () => {
    switch (direction) {
      case 'up':
        return { y: distance }
      case 'down':
        return { y: -distance }
      case 'left':
        return { x: distance }
      case 'right':
        return { x: -distance }
      default:
        return {}
    }
  }

  const rest = { x: 0, y: 0 }
  const start = noAnimation ? rest : offset()

  return (
    <motion.div
      ref={ref}
      className={cn(className)}
      initial={start}
      animate={inView || noAnimation ? rest : start}
      transition={noAnimation ? { duration: 0 } : { duration, delay, ease: 'easeOut' }}
      // Never animated, never gated. Content is readable no matter what the
      // observer does.
      style={{ opacity: 1 }}
    >
      {children}
    </motion.div>
  )
}
