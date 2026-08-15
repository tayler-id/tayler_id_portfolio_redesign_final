# Answer key — Tayler.id Portfolio Redesign

Graded by a critic loop. Verdict grammar: [.claude/skills/wayfinder/ANSWER-KEY.md](.claude/skills/wayfinder/ANSWER-KEY.md).

## Settled

### Navigation and structure

1: Vertical scroll is the only primary navigation input; zero sections use a full-page horizontal track.
2: Every section transition carries one named element from the previous section into the next composition.
3: Each selected-work project is fully readable within one viewport at 1440×900 and at 1366×768.
4: Zero nested vertical scroll containers exist inside a pinned scene.
5: Every pinned scene contains a hold of at least 1 second of scroll travel where primary content is stable and decorative motion stops.
6: Consecutive selected-work projects use different entrance directions.
7: Each selected-work project scene runs 4 phases in order: entrance, construction, readable hold, transition.

### Typography

8: The display face is a serif italic chosen from a written audition of at least 3 families set in real hero copy.
9: Zero of these 8 appear as the display face: Instrument Serif, Playfair Display, Cormorant, Inter, Geist, Space Grotesk, Neue Montreal, a grotesk-plus-mono pairing.
10: Headline choreography animates at word or line level; zero headlines animate per-letter.

### Color and line

11: The base palette is white, warm white, black and neutrals; magenta, cyan and hot green are the only signal colors.
12: Each scene has exactly 1 dominant signal color.
13: Every colored line performs a named action — underline, frame, trace, mask, divide, or transition; zero lines are decorative only.
14: Zero lines cross body copy.

### Set pieces

15: The particle logo resolves from the real logo geometry; zero letterform or shape approximations are used.
16: The particle system runs in its own scene only and is absent from every other section.
17: The 3D device is an authored render whose frame position is driven by scroll rather than played at a fixed speed.
18: The device screen displays real project UI captured from shipped work.
19: The type-to-color transition ends with the letterform's fill color filling the viewport as the next section's background.

### Project launch

20: Opening a project preserves the project title's visual continuity across the route change.
21: Returning from a project restores the same project and the previous scroll position.

### Motion architecture

22: Exactly 1 motion architecture ships — GSAP with Lenis; 0 framer-motion imports remain in app/ and components/.
23: `gsap.ticker` drives Lenis and Lenis drives `ScrollTrigger.update`; there is exactly 1 requestAnimationFrame loop.
24: `html { scroll-behavior: smooth }` is absent from the stylesheet.

### Accessibility and responsive

25: Under `prefers-reduced-motion`, scroll smoothing is disabled entirely rather than shortened, and the particle sequence is replaced by a static logo reveal.
26: Mobile uses native vertical touch scrolling and produces 0 pixels of horizontal overflow at 390px wide.
27: Sound is off by default and the site is fully understandable with sound never enabled.

### Content

28: Every employer, metric, outcome, and testimonial on the site traces to existing site content; 0 facts are invented.

### Scope

29: Exactly 1 case-study route ships — `/work/versatile-apply` — rebuilt from scratch rather than restyled.
30: The Versatile Apply case study covers the brief's 12-part structure using only facts already present in the repo.
31: Every other project appears as a selected-work scene on the homepage and gets 0 dedicated routes.

### Selected work

32: All 10 projects appear in selected work; 0 are demoted to an index, grid, or overflow list.
33: Selected work runs as 3 chapters across 4 pinned scenes — Versatile (3), Consulting (2), Independent (3 then 2) — not 10 standalone pinned scenes.
34: Each chapter carries exactly 1 dominant signal color: Versatile magenta, Consulting hot green, Independent cyan.
35: Within a chapter, projects advance right-to-left; entry into a new chapter moves bottom-to-top.
36: Each of the 3 chapter boundaries is a type-to-color transition whose word names the chapter that follows.
37: Every one of the 10 projects holds readable for at least 1 second of scroll travel with its title, one problem sentence, one outcome, and one UI visual on screen.

### Hero

38: The hero headline reads "I design the system." / "Then I ship it." across 2 lines, set in the display serif italic.
39: The hero eyebrow reads "TAYLER RAMSAY" above "PRODUCT DESIGN · FRONT-END · APPLIED AI", set in the supporting sans, not the serif.
40: The 8 headline words do not share one entrance; at least 3 distinct entrance behaviors appear across the 2 lines.
41: The hero supporting copy reads verbatim: "I work on complex products where the workflow, interface, and production code have to agree. At Synchrony, that means financing software used at scale. Outside work, I build AI products and the systems behind them."
42: The Synchrony reference is sourced from `components/about-section.tsx`; 0 employer claims are invented.

### Typography

43: The audition tests exactly 3 candidates — Zodiak, Gambetta and Sentient variable italics — in the same compositions, all 3 free for commercial use and self-hostable.
44: The audition sets these 7 exact strings: "I design the system", "front end", "WORK", "Versatile Apply", "OnboardIQ", "Rayni", "MindPattern".
45: Each candidate is judged on a colored field in all 5 of magenta, cyan, hot green, black and white.
46: Hero display size is `clamp(72px, 10–16vw, 250px)` and display leading sits between 0.82 and 0.98.
47: Exactly 1 expressive display face ships; the supporting face is a quiet sans and uppercase letter-spacing is reserved for small labels.
48: The display face is not PP Editorial New, Instrument Serif, Playfair Display, Cormorant, or Times New Roman unless it first beats all 3 audition candidates in the real composition.

### Scroll and scene structure

49: Every pinned scene splits 0–18% enter, 18–40% build, 40–72% hold, 72–100% release.
50: A single pinned scene consumes between 140vh and 240vh of scroll distance.
51: A selected-work chapter is 1 scene with its projects advancing inside it, not 1 scene per project.
52: Lenis runs on desktop pointer input only with `lerp` 0.075–0.10, `wheelMultiplier` 0.85–0.95, and `syncTouch: false`.
53: Reversing scroll direction reverses every pinned scene cleanly, including the particle formation.

### Set-piece production

54: The particle logo renders in Canvas 2D, WebGL, or Three.js; exactly 0 DOM particles exist.
55: Visible particle points stay within 700–1,400 on desktop, 400–800 on tablet, and 0 or 200–350 on mobile.
56: The device sequence is produced by the generate pipeline — a still from Higgsfield, animated to a 5-second Seedance clip, extracted with ffmpeg; 0 Blender or Cinema 4D work is required.
57: The clip is prompted as one continuous constant-rate camera move that starts near edge-on and settles front-readable, with 0 cuts and 0 baked easing.
58: The device sequence ships as an image sequence drawn to Canvas; video is the fallback, not the primary.
59: The hero renders before the full device sequence downloads; 0 hero paints are blocked on 3D assets.
60: The screen runs at most 1 short UI sequence, and never while scroll is driving device rotation.

### Motion stack

61: Project launch uses GSAP Flip for the shared-element morph.
62: Each scene exposes exactly 6 controls: `enter`, `build`, `hold`, `release`, `destroy`, `reducedMotion`.
63: Content data is stored separately from motion timelines.

### Amendments

64: No pinned scene carries more than 3 projects.
65: The Independent chapter spans 2 pinned scenes joined by a line-built transition, not a type-to-color transition, so it still reads as 1 chapter.
66: The extracted sequence is 90–150 frames of identical dimensions, WebP quality 80, at most 1440px wide, totalling under 6MB.

67: The device shows Versatile Apply on an iPhone, sourced from `public/assets/versatile/apply/retail-mobile/`.
68: The on-screen sequence runs welcome to step to decision, exactly 3 states, from real captures.
69: The 3 chapter transition words are WORK into magenta, EVIDENCE into hot green, BUILD into cyan.
70: Sustained frame rate holds at or above 55fps on a 2019 MacBook Air at 1440x900 with the full sequence running.
71: Frame rate holds at or above 30fps on an iPhone 12 and interaction-to-next-paint stays under 200ms during every pinned scene.
72: The case study introduces 0 new transition types and 0 new colors; it inherits the grammar and takes magenta as its dominant color.
73: The case study may differ from the homepage in layout and pacing only.

74: The supporting sans is Guggenheim Sans, open-sourced by the Guggenheim Foundation, already in `public/fonts/`.
75: Every shipped face is self-hosted from `public/fonts/`; 0 requests go to a font CDN.
76: Each display face ships as 1 variable italic file at or under 104KB.
77: The audition reference is `references/type/serif-italic-audition.html`, a self-contained file that opens with 0 servers running.

## Unknown

U1: Which of Zodiak, Gambetta or Sentient carries the display voice — the audition is built and rendering at `references/type/serif-italic-audition.html`, awaiting Tayler's judgement.
U14: ~~Which audition candidate has a usable licence today?~~ → settled as 43, 74, 75; all 4 faces are free for commercial use, licence retained at `public/fonts/licenses/`
U2: ~~What is the hero statement, verbatim, drawn from existing site copy?~~ → settled as 38, 39
U13: Do the 3 hero figures (20 years of craft / 12 shipping JS-TS / 3 orchestrating agents) survive into the new hero, and does the "Open to 2026 work" availability line?
U3: ~~Which 2 words carry the remaining chapter boundaries?~~ → settled as 69
U4: ~~Which projects make up selected work, and in what order?~~ → settled as 32, 33
U5: ~~How many selected-work projects ship in this effort?~~ → settled as 32, 33
U12: ~~What is the maximum scroll distance selected work may consume...~~ → settled as 50, 51
U6: DEFERRED by Tayler — no vector logo exists — `public/assets/images/logo.png` is a WebP used as a CSS mask on `.logo-mark`. Who produces the SVG the particle system samples, and how?
U7: ~~What tool authors the 3D device render, and who operates it?~~ → tool settled as 56 (Blender / C4D); who operates it is unanswered by both documents and stays open as U15
U8: ~~Versatile Apply on iPhone or OnboardIQ on iPad?~~ → settled as 67, 68; OnboardIQ has 0 mobile captures, Versatile has 7
U9: ~~What is the performance floor?~~ → settled as 70, 71; numbers chosen by Claude, not by either document
U15: ~~Who authors the Blender/C4D device render, and does that person or budget exist?~~ → moot; settled as 56, the pipeline replaces the 3D tool
U17: ~~Does the brief get amended on video-vs-sequence?~~ → yes; brief amended 2026-08-14 to match 58 and 66
U16: ~~Can 5 projects each hold readable inside one Independent chapter's 40–72% hold window?~~ → settled as 64, 65
U10: ~~Are case-study routes in scope for this effort, or does it end at the homepage plus one project route?~~ → settled as 29, 30, 31
U11: ~~How much art direction may the case study carry?~~ → settled as 72, 73

## References

1–28: `docs/Tayler.id Portfolio Redesign — T-C-R-E-I Gauntlet Prompt.md`
22–24: `.claude/skills/lenis/SKILL.md` — ONE SCROLL OWNER / ONE MOTION CLOCK
