'use client'

import React from 'react'
import Image from 'next/image'
import { ScrollReveal } from './animate-ui/scroll-reveal'
import { RevealLines } from './reveal-lines'

// The record: year in mono at the left, role in the display face, the
// substance in body copy. Hairline dividers, no cards, no icon tiles.
const record = [
  {
    year: '2019 to now',
    role: 'Senior Product Designer and Engineer',
    org: 'Versatile Credit / Synchrony Bank',
    body:
      "Design and build the platform's product surfaces: consumer application flows, the merchant operator console, and the internal tooling Versatile onboards merchants with. 12% completion lift across 6M applications a year. The design system underneath it, 85+ form templates and a four-level cascading configuration UI, is used by three product teams.",
  },
  {
    year: '2024 to now',
    role: 'Consulting Product Designer',
    org: 'Rayni and independent clients',
    body:
      'Three products taken from nothing to production: Rayni, an AI document platform in daily use at scientific research labs; Document Domain Agents, the retrieval framework extracted from it; and Goldlink, a WebRTC telehealth platform built for elderly patients.',
  },
  {
    year: '2023 to now',
    role: 'Independent product work',
    org: 'PadLab, Breakpoint, Qualified, MindPattern',
    body:
      'Products where I am the only designer, the only engineer, and the person who decides when it is good enough. This is where the craft gets tested without a committee to hide behind.',
  },
  {
    year: '2010 to 2019',
    role: 'Designer, then designer who writes code',
    org: 'Pavone, Glatfelter, Menasha, Quad/Graphics',
    body:
      'Brand and identity systems, illustration and art direction, client web applications, and a multilingual intranet portal. The visual training that everything since is built on.',
  },
]

export function AboutSection() {
  return (
    <section
      id="about"
      className="section-dark relative pt-24 pb-28 sm:pt-28 sm:pb-32"
      aria-labelledby="about-heading"
    >
      <div className="shell relative z-10">
        {/* Section head, a numbered plate, the way a chapter opens */}
        <ScrollReveal>
          <div className="mb-16 sm:mb-24">
            <div className="measure-wide">
              <RevealLines
                as="h2"
                lines={['Most designers stop at handoff.', 'Most engineers never read the research.']}
                className="font-display t-section mb-5"
              />
              <p className="t-body max-w-[38rem]">
                I do both halves, on the same project, for the same team, which
                means the design is shaped by what the technology can actually do,
                and the thing that ships still has the intent in it.
              </p>
            </div>
          </div>
        </ScrollReveal>

        <div className="grid gap-12 lg:grid-cols-[1fr_20rem] lg:gap-20 items-start">
          {/* Prose */}
          <ScrollReveal direction="fade">
            <div className="scroll-rows t-body measure space-y-5">
              <p>
                I started in print and identity work with a B.A. in Visual
                Communications, and I have been writing production JavaScript for
                twelve years. That order matters: the typography and the colour
                judgement came first, and the engineering arrived to serve it.
              </p>
              <p>
                At Versatile Credit, now part of Synchrony, I own the interaction
                design, the visual design, and the TypeScript, Vue and Tailwind that
                ships, along with the PostgreSQL models and Kotlin APIs behind it.
                Three very different audiences read the same platform, so the design
                system has to hold consumer, merchant and internal operator without
                any of them feeling like an afterthought.
              </p>
              <p>
                For about three years my practice has been agent-orchestrated:
                research the current pattern, write the failing test, direct the
                agent at it, and keep the tree working at every commit. Agents make
                the throughput. The taste and the verification are mine, and that
                division is the whole point.
              </p>
              <p>
                Most of what I design now is AI-native and developer-facing, which
                is a specific design problem rather than a general one. The system
                streams instead of resolving. It is confidently wrong sometimes.
                The interface has to make that legible: citations you can open,
                a verdict before the evidence, a threshold where the honest move is
                to ask rather than answer.
              </p>
            </div>
          </ScrollReveal>

          {/* Portrait. Square corners, one hairline, a mono caption. No
              floating badges orbiting it. */}
          <ScrollReveal direction="fade" delay={0.15}>
            <figure className="lg:sticky lg:top-28">
              <div className="scroll-right relative aspect-[4/5] w-full max-w-xs border border-border bg-card">
                <Image
                  src="/assets/images/headshot.png"
                  alt="Tayler Ramsay"
                  fill
                  sizes="(min-width: 1024px) 20rem, 100vw"
                  className="object-cover object-top"
                />
              </div>
              <figcaption className="label mt-4 max-w-xs leading-relaxed">
                Tayler Ramsay. York County, Pennsylvania. Remote, with a passport
                and no objection to using it.
              </figcaption>
            </figure>
          </ScrollReveal>
        </div>

        {/* The record */}
        <ScrollReveal direction="fade">
          <div className="mt-24 sm:mt-32">
            <h3 className="font-display t-sub border-b border-foreground/25 pb-3">
              The record
            </h3>
            <dl>
              {record.map((item) => (
                <div
                  key={item.year + item.role}
                  className="grid gap-x-10 gap-y-2 border-b border-border py-7 lg:grid-cols-[1fr_1fr]"
                >
                  
                  <dd className="lg:pr-10">
                    <div className="font-display t-sub">
                      {item.role}
                    </div>
                    <div className="t-meta mt-1">
                      {item.org} &middot; {item.year}
                    </div>
                  </dd>
                  <dd className="t-body">
                    {item.body}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
