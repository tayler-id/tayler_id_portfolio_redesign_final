# Map — Tayler.id Portfolio Redesign (T-C-R-E-I Gauntlet)

## Destination

This is a rebuild, not a refactor. The old homepage is replaced, not improved.

A shipped, individually art-directed portfolio that passes Round 7 of the Gauntlet: no automatic rejection condition remains, every rubric category scores at least 4/5, and typography, motion coherence, selected work, and originality each score at least 4.5/5.

Reaching the destination requires the recorded evidence the brief demands. Pages existing and animations running is not the destination.

## Notes

**Domain:** interactive art direction, scroll-driven motion, Next.js 14 App Router.

**Source of truth:** `docs/Tayler.id Portfolio Redesign — T-C-R-E-I Gauntlet Prompt.md` (the brief) and `font_ideas/tayler-id-final-creative-direction-motion-spec.md` (1,411-line creative direction, predates the brief). Where they disagree, the brief wins.

**Skills every session consults:** `lenis` (scroll ownership), `gsap-scrolltrigger` (pin, scrub, snap), `gsap-core`, `gsap-timeline`, `gsap-react` (cleanup in Next.js), `grill`, `prototype`, `to-bar`.

**Standing preferences:**
- One scroll owner. `gsap.ticker` drives Lenis; Lenis drives `ScrollTrigger.update`.
- Do not proceed from brief to full build. The brief's Rounds 2 and 3 gate the work.
- Never invent a fact about the work. Every metric, employer, and outcome comes from existing site content.
- The scroll work committed on 2026-08-14 (`b8ec9f7`) is superseded. Do not build on it.

## Answers

See [ANSWERS.md](ANSWERS.md). 85 settled, 4 unknown.

## Not yet specified

- **Menu as a complete visual state.** The brief rules out four patterns (drawer, glass overlay, floating rectangle, staggered link list) but the positive direction depends on the typeface and the transition grammar, both undecided.
- **Contact / ending state.** No composition implied by the brief; depends on where the narrative lands.
- **Writing or posts section.** The brief says include it only if real writing exists. No inventory has been taken.
- **Per-project composition inside a chapter.** Each of the 10 needs its own composition, but the chapter's single dominant color and shared grammar bound how far that can go; the bound depends on the typeface, still undecided.
- **Loading and fallback states.** Shape depends on the device-render delivery decision.
- **Performance budget numbers.** Cannot set a frame or weight budget before the particle count and render resolution exist.

## Out of scope

Nothing ruled out yet.

## Current state

- Routes that exist: `/` and `/work/versatile-apply`. Every other route in the brief is unbuilt.
- Motion stack today: `framer-motion ^10.16.0`. No GSAP, no Lenis installed.
- Asset dirs present for: breakpoint, doc-domain, Goldlink, iq, mindpattern, onboardIQ, padlab, qualified, rayni, rayni_ai, versatile.
- `app/globals.css:729` sets `html { scroll-behavior: smooth }` — conflicts with the scroll owner rule.
