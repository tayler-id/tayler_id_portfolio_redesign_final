'use client'

/**
 * The hero. Plain document flow, no pin, no scroll-gated reveal.
 *
 * It used to be a 240vh pinned stage that walked the headline in one word per
 * scroll step. Anyone who landed and did not scroll saw a headline reading "I".
 * The headline is the single most important thing on the page, so it is now
 * simply set, in full, on load.
 */

import React from 'react'
import { scrollTo } from '@/components/motion/scroll-provider'

export function HeroSection() {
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

  // The headline is always fully set. It used to be a pinned 240vh stage that
  // walked one word in per scroll step, which meant anyone who did not scroll
  // saw a headline reading "I" and nothing else. Motion is not worth that.
  return (
    <section id="hero" className="relative pt-36 pb-24 sm:pt-44 sm:pb-32">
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
