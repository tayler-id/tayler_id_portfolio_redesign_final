'use client'

/**
 * A masked line reveal. Each line sits inside an overflow-hidden block and
 * rises from behind its own edge, staggered. This is the difference between
 * motion design and a fade: the movement describes type being set.
 *
 * Falls back to plain static text when motion is reduced or off, and the
 * content is in the DOM either way, so nothing depends on the animation
 * running to be readable.
 */

import React from 'react'
import { useMotionPreference } from '@/hooks/use-reduced-motion'

export function RevealLines({
  lines,
  className,
  stagger = 90,
  as: Tag = 'h1',
}: {
  lines: string[]
  className?: string
  stagger?: number
  as?: 'h1' | 'h2' | 'h3' | 'p'
}) {
  const motionPref = useMotionPreference()
  const noAnimation = motionPref !== 'regular'
  const ref = React.useRef<HTMLElement>(null)
  const [revealed, setRevealed] = React.useState(false)

  React.useEffect(() => {
    if (noAnimation) {
      setRevealed(true)
      return
    }
    const el = ref.current
    if (!el) return
    // Reveal on first intersection, then stop observing. A rect check runs
    // first so anything already on screen never waits for a scroll event.
    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      const t = window.setTimeout(() => setRevealed(true), 60)
      return () => window.clearTimeout(t)
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true)
          io.disconnect()
        }
      },
      { rootMargin: '-8% 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [noAnimation])

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={`${className ?? ''}${revealed ? ' is-revealed' : ''}`}
    >
      {lines.map((line, i) => (
        <span key={line + i} className="reveal-line">
          <span style={{ ['--reveal-delay' as string]: `${i * stagger}ms` }}>
            {line}
          </span>
        </span>
      ))}
    </Tag>
  )
}
