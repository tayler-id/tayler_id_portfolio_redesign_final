'use client'

import { RevealLines } from './reveal-lines'
import React from 'react'
import { cn } from '@/lib/utils'
import { TransitionLink } from './transition-link'
import { motion } from 'framer-motion'
import { useMotionPreference } from '@/hooks/use-reduced-motion'
import { RayniSiteShowcase } from './rayni-site-showcase'
import { RayniWorkspaceEvidence } from './rayni-workspace-evidence'
import { RayniMockups } from './rayni-mockups'
import { QualifiedEvidence } from './qualified-evidence'
import { DocDomainEvidence } from './doc-domain-evidence'
import { DocDomainMockups } from './doc-domain-mockups'
import { OnboardIqEvidence } from './onboard-iq-evidence'
import { PadLabShowcase } from './padlab-showcase'
import { BreakpointShowcase } from './breakpoint-showcase'
import { MindPatternShowcase } from './mindpattern-showcase'

interface SupportingMetric {
  value: string
  label: string
}

interface Project {
  id: string
  number: string
  title: string
  subtitle: string
  heroStat: string
  heroLabel: string
  body: string
  metrics: SupportingMetric[]
  tags: string[]
  externalUrl?: string
  internalHref?: string
  externalLabel?: string
}

const versatileProjects: Project[] = [
  {
    id: 'versatile-apply',
    number: '01',
    title: 'Versatile Apply',
    subtitle: 'Consumer financing across 4 channels and 35+ lenders.',
    heroStat: '+157%',
    heroLabel:
      'Near-prime approvals across Versatile merchants with high platform adoption. 6M annual applications. 3-min decision.',
    body:
      'A consumer applies for financing once. The merchant wants that one application to reach 35+ lenders without 35 forms, 35 redirects, or 35 different compliance gauntlets. Every lender has its own gateway, fields, and regulatory language. The platform absorbs all of it with one application contract that themes per merchant and per lender. Compliance text becomes a design-system token, not content.',
    metrics: [
      { value: '6M', label: 'Annual applications across 4 channels and 35+ lender integrations' },
      { value: '+92% / +157%', label: 'Prime applicants and near-prime approvals on Versatile merchants with high platform adoption' },
      { value: '3 min', label: 'Time-to-decision vs 10–15 min traditional' },
    ],
    tags: ['Fintech', 'Multi-tenant', 'Design Systems'],
    internalHref: '/work/versatile-apply',
  },
  {
    id: 'versatile-transact-analytics',
    number: '02',
    title: 'Versatile Transact + Analytics',
    subtitle: 'Operator console and analytics surface. Themed per merchant, scoped per role.',
    heroStat: '$43M+ / 7 days',
    heroLabel:
      'Financing managed in a single 7-day window on one elective medical partner\'s dashboard. 16,500+ payments processed in the same window.',
    body:
      'Apply is the surface a consumer sees once. Transact is the surface the merchant lives in. Three jobs on one console: Launch sends an application to a customer\'s device by QR, email, or Snap Sign; Track exposes the lender cascade per application with full audit log; Analytics surfaces 40+ metrics across 20 facets (approvals by age, by income band, by location, by lender). Same product themed across every merchant on the platform. Multi-tenant is not a CSS layer here. Each merchant\'s brand color is a token, each merchant\'s enabled lenders are a config, each location\'s role permissions scope what staff can see and do. Theming is a design system, not a stylesheet.',
    metrics: [
      { value: '$43M+ / 7 days', label: '16,500+ payments processed in a single window, one elective medical partner' },
      { value: '40+ metrics', label: 'across 20 facets in Versatile Analytics' },
      { value: '13,000+ locations', label: 'Brick-and-mortar retail running on the platform' },
    ],
    tags: ['Operator Tool', 'Multi-tenant', 'Analytics'],
  },
  {
    id: 'onboard-iq',
    number: '03',
    title: 'OnboardIQ',
    subtitle: 'Merchant onboarding workflow product. 0-to-1 at Versatile / Synchrony.',
    heroStat: '5 days → 2 hours',
    heroLabel: '500 locations onboarded in a single session for an elective medical practice program.',
    body:
      'Merchant onboarding ate a full cross-functional team. Five days of meetings per partner to gather configurations from sales, ops, risk, and the partner themselves. Six entity types, each with about ten metadata fields, arrived through email and Slack threads. Tickets dropped, configs drifted, and stakeholders had no visibility into program status without booking a meeting. I designed OnboardIQ from a blank canvas: a flexible workflow product that codified the entire process into configurable, partner-aware steps. Audits and automation went directly into the workflow, so validation, status, and handoffs were surfaced inline instead of chased over Slack.',
    metrics: [
      { value: '30,000+', label: 'Merchants onboarded' },
      { value: '3', label: 'Verticals (retail, elective medical, home improvement)' },
      { value: '3 days → 3 hours', label: 'Support ticket resolution' },
    ],
    tags: ['Workflow Product', 'Fintech', '0-to-1'],
  },
]

const consultingProjects: Project[] = [
  {
    id: 'rayni',
    number: '01',
    title: 'Rayni',
    subtitle: 'AI document intelligence platform. In daily production at scientific research labs.',
    heroStat: 'Split-screen',
    heroLabel:
      'Every answer sits beside the page it came from. Citations deep-link to exact coordinates in the source PDF, so verifying a claim is one click, not a search.',
    body:
      'I designed and built both halves of Rayni: the product, and the marketing site at rayni.ai that sells it. Lab technicians could not trust AI answers without seeing the source documents, and the tools they had gave answers with no way to check them. I designed the verification interface: the response on one side, the actual page on the other, and citations that jump to the exact coordinates they came from. The gap-detection pattern uses an 85% confidence floor, below it, the system asks for the missing document instead of guessing. That pattern was later extracted into Document Domain Agents. The design system underneath carries hierarchy through color layering and elevation rather than border lines, and is documented in Storybook.',
    metrics: [
      { value: '50+', label: 'Design-system components, documented in Storybook' },
      { value: '85%', label: 'Confidence floor, below it the system asks instead of answering' },
      { value: 'Daily use', label: 'Running in production with lab technicians and researchers' },
    ],
    tags: ['AI / RAG', 'In Production', '0-to-1'],
    externalUrl: 'https://rayni.ai',
    externalLabel: 'rayni.ai',
  },
  {
    id: 'doc-domain-agent',
    number: '02',
    title: 'Document Domain Agents',
    subtitle: 'Domain-agnostic, high-stakes RAG framework. Extracted from Rayni.',
    heroStat: '85%',
    heroLabel: 'confidence threshold for the "never guess" gating policy.',
    body:
      'Most RAG systems guess when they don\'t have enough information, which creates dangerous false confidence in safety-critical contexts. Document Domain Agents is the framework I extracted from Rayni for any domain where AI accuracy is non-negotiable. The gap-detection UX turns AI limitations into collaborative moments. When the system needs more, users upload the missing documents instead of losing trust in it. Verification is split-screen, BLUF formatting handles scannability, and confidence indicators are calibrated to domain risk.',
    metrics: [
      { value: '11 nodes', label: 'LangGraph stateful agent workflow with checkpointing' },
      { value: '3 layers', label: 'Vector search, graph augmentation, cross-encoder reranking' },
      { value: 'BLUF', label: 'Verdict, evidence, fix, and safety warnings in every response' },
    ],
    tags: ['AI Framework', 'Trust UX'],
  },
]

const independentProjects: Project[] = [
  {
    id: 'padlab',
    number: '01',
    title: 'PadLab',
    subtitle:
      'A sampler, beat maker and voice lab for iPhone. Designed once, built twice, native Swift and a zero-dependency PWA.',
    heroStat: '18.4 ms',
    heroLabel:
      'Median trigger latency over 200 real triggers, measured at the audio graph rather than at the CSS class. p95 18.5 ms, worst 18.6 ms, reproducible to a tenth of a millisecond.',
    body:
      'Tap a pad, hear it instantly. Record your voice and turn it into a monster, a robot or a telephone. Chop a sample, build a beat on the step sequencer, export the result. Everything works offline, nothing is uploaded, and there is no account. One rule shaped every design decision in it: a touch reaches the audio engine before anything else happens, not quickly, first. That rule is why the iOS pad grid is a UIKit multi-touch surface instead of a SwiftUI gesture, and why the web build has no framework at all. The two implementations share a project format, so a backup written on the phone opens in the browser and back again. Where the platforms genuinely differ, background audio, haptics, crash recovery of a take, codec support, the gap is written down and the fallback is named, rather than papered over.',
    metrics: [
      { value: '0', label: 'Runtime dependencies in the web build; Apple frameworks only on iOS' },
      { value: '32 voices', label: 'Preallocated, with per-pad strips and a master peak limiter' },
      { value: 'Two builds', label: 'Swift + SwiftUI and TypeScript PWA, one shared project format' },
    ],
    tags: ['Audio', 'iOS + PWA', 'Latency', 'Offline-first'],
    externalUrl: 'https://padlab-a69.pages.dev',
    externalLabel: 'Open PadLab',
  },
  {
    id: 'breakpoint',
    number: '02',
    title: 'Breakpoint',
    subtitle:
      'A 3D brick breaker in Three.js, art-directed as ink and paint on paper. A portfolio you play instead of read.',
    heroStat: 'No audio files',
    heroLabel:
      'Every sound in the game, the hits, the power-ups, the jackpot bell, the adaptive music bed, is synthesised at runtime. There is not a single sample in the project.',
    body:
      'Black ink blobs sit on a warm paper court, an ink-drop ball splatters them, and the stains stay where they land. The murals on the walls are hand-made. Levels come out of a seeded procedural generator, so a pattern has a name and can be reproduced. The architecture is deliberately one-directional: the game module knows nothing about the DOM and reports what happened through a plain callback object, so the HUD, the screens and the audio engine are all downstream of one event contract. The only runtime dependency is Three.js; everything else is hand-rolled. It doubles as a portfolio surface, the title screen and the work drawer are part of the app rather than bolted onto it.',
    metrics: [
      { value: '7', label: 'Power-ups, each with its own presentation rules' },
      { value: '1', label: 'Runtime dependency, three' },
      { value: 'Seeded', label: 'Procedural brick patterns, reproducible by name' },
    ],
    tags: ['Three.js / WebGL', 'Motion', 'Runtime audio', 'Art direction'],
    externalUrl: 'https://breakpoint.tayler.id',
    externalLabel: 'Play Breakpoint',
  },
  {
    id: 'qualified',
    number: '03',
    title: 'Qualified',
    subtitle:
      'An AI financing sidecar. A Chrome side-panel extension that surfaces multi-lender financing while you shop, with interactive UI rendered inline in chat.',
    heroStat: '5-lender waterfall · in chat',
    heroLabel:
      'Synchrony (prime), Fortiva (near-prime), Acima (lease-to-own), Affirm and Klarna BNPL. Every customer qualifies for something.',
    body:
      'Qualified lives in the browser side panel while you shop. Tell it what you want, say, a laptop under $1,000, and it searches products, compares them side by side, and surfaces real financing options the moment intent shows rather than at checkout. The wedge is MCP Apps, where a tool returns an interactive HTML interface instead of just text: sandboxed iframes hydrate over postMessage to render comparison tables, payment calculators, product grids and pre-filled application forms directly inside the conversation. The same multi-lender waterfall pattern as Versatile, reimagined as an agentic sidecar with generative UI.',
    metrics: [
      { value: '8 tools', label: 'Agent decides the flow; 7 return interactive UI' },
      { value: '5 lenders', label: 'Prime through BNPL' },
      { value: 'Sidecar', label: 'Sits next to any retail site, no checkout integration required' },
    ],
    tags: ['Chrome Extension', 'MCP Apps', 'Generative UI'],
  },
  {
    id: 'mindpattern',
    number: '04',
    title: 'MindPattern',
    subtitle:
      'An autonomous AI research pipeline, and the public reading surface it publishes to. Personal infrastructure I run every day.',
    heroStat: '13 agents · daily',
    heroLabel:
      'A Python pipeline runs itself every morning: gathers from eight sources, dispatches thirteen specialist research agents in parallel, synthesises a newsletter, and posts it.',
    body:
      'MindPattern is two systems wired together. The backend is a deterministic twelve-phase Python pipeline that operates as a one-person media company on autopilot: preflight collection across RSS, Hacker News, arXiv, GitHub, Reddit and more; parallel dispatch of thirteen specialist research agents; synthesis; publishing; and platform-native social posting. A self-improving harness finds bugs in the pipeline, writes fixes test-first, reviews its own pull requests, and merges them. The public site is the other half: a reading surface and a chat interface built around generative UI, where a tool call renders React components inside the conversation, finding cards, source tables, health dashboards, instead of a wall of text. It is dressed as an intelligence dossier: monospace throughout, a manila palette, stamped badges and grid-paper texture.',
    metrics: [
      { value: '12 phases', label: 'Fully autonomous daily run across 8 sources' },
      { value: '20,000+', label: 'Findings indexed and connected in the public graph' },
      { value: 'Self-merging', label: 'Test-first agents write, review and ship their own PRs' },
    ],
    tags: ['Agentic Systems', 'MCP Generative UI', 'Editorial'],
    externalUrl: 'https://mindpattern.ai',
    externalLabel: 'mindpattern.ai',
  },
  {
    id: 'local-video-studio',
    number: '05',
    title: 'Local Video Studio',
    subtitle:
      'A native macOS front end for open-weight AI video generation that never leaves the machine. In development.',
    heroStat: 'Nothing leaves',
    heroLabel:
      'Prompts, reference media, model weights and generated video all stay on the user\'s Mac. No account, no upload, no inference API.',
    body:
      'The workflow is still-first and shot-based: generate a master still, optionally derive reference-preserving keyframes, produce short image-to-video candidate takes, select one take per shot, then assemble hard cuts locally. The interesting design problem is honesty about time and quality. Local generation on Apple silicon takes minutes, not seconds, so the interface shows elapsed time next to a measured baseline from a real run and a clearly labelled estimate, never a fake progress bar. Generated stills carry AI disclosure and hashes-only provenance, and the exporter says it makes hard cuts rather than claiming seamless continuation. Where a model route has not been visually qualified, the app says so instead of implying it is ready.',
    metrics: [
      { value: 'Local only', label: 'Open-weight models running on-device via Apple silicon' },
      { value: 'Shot-based', label: 'Multiple candidate takes per shot, one explicit selection' },
      { value: 'Provenance', label: 'AI disclosure and hashes recorded on every generated still' },
    ],
    tags: ['macOS / SwiftUI', 'Local AI', 'Media Tooling', 'In development'],
  },
]

export function ProjectsSection() {
  const motionPref = useMotionPreference()
  const noAnimation = motionPref !== 'regular'

  return (
    <section
      id="projects"
      className="section-dark relative pt-28 pb-36 sm:pt-36 sm:pb-44"
      aria-labelledby="projects-heading"
    >
      <div className="shell relative z-10">
        {/* Section head */}
        <div className="mb-20 sm:mb-28">
          <div className="measure-wide">
            <RevealLines
              as="h2"
              lines={['Selected work']}
              className="font-display t-display mb-6"
            />
            <p className="t-lead max-w-[38rem]">
              Fintech at scale, AI in production, and things I built alone because
              I wanted to find out whether I could. Every number below is one I can
              show you the source of.
            </p>
          </div>
        </div>

        {/* ── Versatile Credit ─────────────────────────────────────── */}
        <GroupHead
          kicker="Versatile Credit · part of Synchrony (NYSE: SYF)"
          title="Versatile Credit"
          lede="One platform, three product surfaces, three audiences. Lead designer across all of them."
          body="Versatile Credit is the consumer-financing platform behind $16B+ in financing annually, 6 million applications a year, and 13,000+ retail locations, acquired by Synchrony in 2025. I design and build across all three of its surfaces: the consumer-facing applications, the merchant operator console, and the internal tool Versatile uses to onboard new merchants. Three different audiences, three different design languages, one person across all of them."
        />
        <div className="space-y-20 sm:space-y-24">
          {versatileProjects.map((project) => (
            <ProjectEntry
              key={project.id}
              project={project}
              total={versatileProjects.length}
              noAnimation={noAnimation}
            />
          ))}
        </div>

        {/* ── Consulting ───────────────────────────────────────────── */}
        <GroupHead
          kicker="Consulting · outside of Versatile"
          title="Consulting work"
          lede="Designing for systems that stream, cite their sources, and are sometimes wrong."
        />
        <div className="space-y-20 sm:space-y-24">
          {consultingProjects.map((project) => (
            <ProjectEntry
              key={project.id}
              project={project}
              total={consultingProjects.length}
              noAnimation={noAnimation}
            />
          ))}
        </div>

        {/* ── Independent ──────────────────────────────────────────── */}
        <GroupHead
          kicker="Independent · sole designer and engineer"
          title="Things I built alone"
          lede="No committee, no handoff, nobody else to blame for the kerning."
          body="These are the projects where the craft gets tested without cover. I made every call in them, the product, the type, the motion, the architecture, and the decision about when it was actually finished. Two of them you can use right here on this page."
        />
        <div className="space-y-20 sm:space-y-24">
          {independentProjects.map((project) => (
            <ProjectEntry
              key={project.id}
              project={project}
              total={independentProjects.length}
              noAnimation={noAnimation}
            />
          ))}
        </div>

        {/* Footer note */}
        <div className="measure mt-28 sm:mt-36 border-t border-foreground/25 pt-9">
          <p className="t-body mb-4">
            Much of the Versatile work is behind a login and cannot be shown publicly.
            Email me and I will walk you through it, screen recordings, the codebase,
            or a live ticket together.
          </p>
          <a
            href="mailto:ramsay.tayler@gmail.com"
            className="group inline-flex items-baseline gap-2 border-b border-foreground pb-1 text-base font-medium text-foreground focus-ring"
          >
            <span>ramsay.tayler@gmail.com</span>
            <span
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5"
            >
              &rarr;
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}

function GroupHead({
  kicker,
  title,
  lede,
  body,
}: {
  kicker: string
  title: string
  lede: string
  body?: string
}) {
  return (
    <div className="scroll-clip measure-wide mt-24 mb-16 sm:mt-32 sm:mb-20 border-t border-foreground/25 pt-8 first:mt-0">
      <div className="mb-5 text-base text-muted-foreground">{kicker}</div>
      <h3 className="font-display font-bold text-3xl sm:text-5xl leading-[0.98] tracking-[-0.04em] mb-4">
        {title}
      </h3>
      <p className="t-meta max-w-[34rem]">
        {lede}
      </p>
      {body && (
        <p className="t-body mt-4">
          {body}
        </p>
      )}
    </div>
  )
}

interface ProjectEntryProps {
  project: Project
  total: number
  noAnimation: boolean
}

function ProjectEntry({ project, total, noAnimation }: ProjectEntryProps) {
  // Two columns, not a stack. The identity rail on the left stays with you while
  // the evidence scrolls past it, so a long project reads as one thing rather
  // than as five unrelated blocks. That asymmetry is also what stops ten
  // projects in a row from reading as the same module repeated — which is the
  // template tell.
  //
  // The rail is `sticky`, never `pinned`: it scrolls normally inside its own
  // column, clips nothing, and hides nothing.
  return (
    <article className="border-t border-foreground/25 pt-8 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-x-16">
      {/* Identity rail */}
      <div className="lg:sticky lg:top-28 lg:self-start lg:pb-6">
        <div className="scroll-rise">
          <div className="label tabular mb-4 text-muted-foreground">
            {project.number} / {String(total).padStart(2, '0')}
          </div>
          <h3 className="font-display t-sub mb-3 leading-[1.05]">
            {project.title}
          </h3>
          <p className="t-meta mb-6 max-w-[22rem] lg:max-w-none">
            {project.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
            {project.tags.map((tag, idx) => (
              <React.Fragment key={tag}>
                {idx > 0 && <span aria-hidden="true" className="text-border">·</span>}
                <span>{tag}</span>
              </React.Fragment>
            ))}
          </div>

          <div className="mt-6 flex flex-col items-start gap-3">
            {project.internalHref && (
              <TransitionLink
                href={project.internalHref}
                className="group label border-b border-border pb-0.5 text-foreground hover:border-foreground transition-colors focus-ring"
              >
                Read the case study{' '}
                <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-0.5">
                  &rarr;
                </span>
              </TransitionLink>
            )}
            {project.externalUrl && (
              <a
                href={project.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group label border-b border-border pb-0.5 text-foreground hover:border-foreground transition-colors focus-ring"
              >
                {project.externalLabel ?? 'Open it'}{' '}
                <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-0.5">
                  &#8599;
                </span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Evidence column */}
      <div className="mt-10 space-y-12 lg:mt-0">
        {/* The lead number, given the presence of a headline rather than
            sitting in a metrics row like every other figure. */}
        <div className="scroll-clip">
          {/* Sized to the content. "+157%" carries a 7rem setting; a phrase like
              "5 days -> 2 hours" at that size wraps badly and shouts over the
              evidence it is supposed to introduce. */}
          <div
            className={cn(
              'font-display tabular font-bold leading-[0.92] tracking-[-0.035em]',
              project.heroStat.length <= 8
                ? 'text-[clamp(3.25rem,7vw,6rem)]'
                : project.heroStat.length <= 16
                  ? 'text-[clamp(2.25rem,4.4vw,3.5rem)]'
                  : 'text-[clamp(1.9rem,3.2vw,2.6rem)]',
            )}
          >
            {project.heroStat}
          </div>
          <p className="t-meta mt-4 max-w-[32rem]">
            {project.heroLabel}
          </p>
        </div>

        <p className="t-body measure scroll-rise">
          {project.body}
        </p>

        {/* Evidence */}
        {project.id === 'padlab' && <PadLabShowcase />}
        {project.id === 'breakpoint' && <BreakpointShowcase />}
        {project.id === 'mindpattern' && <MindPatternShowcase />}
        {project.id === 'rayni' && (
          <>
            <RayniSiteShowcase />
            <RayniWorkspaceEvidence />
            <RayniMockups />
          </>
        )}
        {project.id === 'doc-domain-agent' && (
          <>
            <DocDomainEvidence />
            <DocDomainMockups />
          </>
        )}
        {project.id === 'qualified' && <QualifiedEvidence />}
        {project.id === 'onboard-iq' && <OnboardIqEvidence />}

        {/* Supporting numbers */}
        {/* A compact inline run, not the same three-up module repeated under
            every project. Repetition of one module is the template tell. */}
        <dl className="scroll-rows measure border-t border-border pt-5">
          {project.metrics.map((metric) => (
            <div
              key={metric.label}
              className="flex flex-col gap-x-5 gap-y-1 py-2 sm:flex-row sm:items-baseline"
            >
              <dd className="font-display font-bold tabular w-44 shrink-0 text-lg leading-tight tracking-[-0.02em]">
                {metric.value}
              </dd>
              <dt className="text-base leading-snug text-muted-foreground">
                {metric.label}
              </dt>
            </div>
          ))}
        </dl>

      </div>
    </article>
  )
}
