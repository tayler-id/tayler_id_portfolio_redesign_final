'use client'

/**
 * A link that runs a real cross-document transition instead of a hard cut.
 *
 * Where the View Transitions API exists, the outgoing page is captured and
 * crossfaded into the incoming one, and any element sharing a
 * `view-transition-name` morphs between the two routes. Where it does not, this
 * degrades to an ordinary next/link client navigation, and the route-enter
 * animation still plays.
 */

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React from 'react'
import { useMotionPreference } from '@/hooks/use-reduced-motion'

type Props = React.ComponentPropsWithoutRef<typeof Link> & { href: string }

export function TransitionLink({ href, children, onClick, ...rest }: Props) {
  const router = useRouter()
  const motionPref = useMotionPreference()

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented) return
    // Let the browser handle modified clicks and new tabs.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void
    }
    if (motionPref !== 'regular' || typeof doc.startViewTransition !== 'function') {
      return
    }

    e.preventDefault()
    doc.startViewTransition(() => {
      router.push(href)
    })
  }

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  )
}
