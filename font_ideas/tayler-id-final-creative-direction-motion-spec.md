# Tayler.id Redesign — Final Creative Direction and Motion Specification

**Status:** Source of truth for design and implementation  
**Replaces:** Any previous all-horizontal, card-grid, generic “creative developer,” or template-portfolio direction

---

## 1. The assignment

Redesign Tayler.id as an authored, high-motion personal portfolio that presents Tayler Ramsay as one person working across product design, front-end engineering, and applied AI.

This is not a conventional portfolio with animation added after the layout is finished. Motion is part of the layout, hierarchy, and storytelling from the first frame.

The site must feel like a connected sequence of compositions:

- Vertical scrolling remains the user’s input.
- Some sections pin while a scene plays.
- Major transitions sweep upward from the bottom.
- Supporting content can move right-to-left or left-to-right when that direction serves the composition.
- Large serif italic words can grow until their colored letterforms become the background or mask for the next section.
- A 3D iPhone or iPad rotates into view with a real Tayler.id project UI on its screen.
- Magenta, cyan, and hot-green lines travel through the interface, trace meaningful shapes, and carry color from one section into the next.
- Particles form Tayler’s real logo as the visitor scrolls.
- Selected work is presented one project at a time, with the complete project summary readable within one viewport.

Awwwards is the quality bar for art direction, timing, and finish. It is not a template to copy.

---

## 2. The experience in one paragraph

The site begins on a mostly white canvas. Serif italic words arrive from below and from the side, settling into a direct statement about Tayler’s work. Fine magenta, cyan, and hot-green lines move through the composition, bringing particles with them until those particles form Tayler’s logo. A final word grows beyond the viewport; the color inside its letterforms becomes the next section’s background. An iPhone or iPad then rotates up from 3D space with a real product UI on its screen. The device settles long enough to understand the work, then the surrounding line traces a shape that becomes the next transition. The selected-work chapter presents one project per viewport, alternating bottom-up sweeps, lateral movement, typographic scale transitions, and line-built masks without turning the entire site into one horizontal track. The site eventually returns to white, tells Tayler’s progression from visual design to product systems to production code and AI, and ends with the three lines converging into the logo and the sentence: **The shortest path is email.**

---

## 3. Non-negotiable rules

1. **Do not make the entire homepage scroll right-to-left.** Horizontal movement is one tool, not the site’s single behavior.
2. **Do not build a normal vertical page with animated cards.** The composition itself must change through scroll.
3. **Do not use a project-card grid for featured work.** One project owns the viewport at a time.
4. **Do not make every section move in the same direction.** Direction must communicate hierarchy and transition intent.
5. **Do not use generic portfolio typography.** The display voice is a real, expressive serif italic.
6. **Do not use a generic 3D blob, chrome head, astronaut, or floating abstract object.** The signature 3D object is an iPhone or iPad showing Tayler’s real UI.
7. **Do not add random neon lines.** Every line must frame, divide, trace, connect, reveal, or transition something.
8. **Do not use particles as ambient wallpaper.** Their primary job is forming and releasing Tayler’s real logo.
9. **Do not write generic AI portfolio copy.** Use actual work, actual constraints, actual ownership, and verified outcomes.
10. **Do not invent metrics, client details, technologies, or responsibilities.** Source project facts from the current site and Tayler’s approved case studies.
11. **Do not hide basic navigation or content behind a visual trick.** The experience must still work with keyboard input, reduced motion, and on mobile.
12. **Do not add motion before the static composition is strong.** Each key frame must work as a poster before it moves.

---

## 4. Page architecture

The desktop homepage should contain these chapters:

1. **Hero / identity**
2. **Logo formation and transition into work**
3. **Signature 3D device scene**
4. **Selected work — one project at a time**
5. **Personal progression / about**
6. **Contact / final logo resolution**

Do not recreate the current home-page structure of separate Skills, Key Achievements, tools, services, and repeated metric blocks. Fold those facts into the work and personal story.

The case-study pages remain vertically readable editorial pages. They may contain sticky media or short pinned moments, but they must not require the same amount of choreography as the homepage.

---

# 5. Master motion grammar

The site uses four primary forms of movement. These are the complete vocabulary. New transition types should not be invented section by section.

## 5.1 Bottom-up sweep

**Use for:**

- Entering a new chapter
- Revealing a project title or visual
- Moving from a quiet composition into a more immersive one
- Returning from color to white

**Behavior:**

- A plane, mask, device, or typographic block begins below the viewport.
- It sweeps upward with weight.
- The leading edge can be straight, curved, or formed by an enlarged italic letter.
- The new section settles; it does not continue drifting while the visitor reads.

**Feeling:** cinematic, deliberate, physical.

## 5.2 Lateral movement

**Use for:**

- Project media entering or leaving
- Secondary content handing off to the next composition
- A line carrying the viewer’s eye across a UI
- One selected-work scene replacing another

**Behavior:**

- Media can enter from the right and settle leftward.
- Text can counter-move a shorter distance to create depth.
- The complete page is never one long horizontal rail.

**Feeling:** editorial, directional, controlled.

## 5.3 Type-to-color transition

**Use for:**

- Major chapter changes
- Moving into a project’s color world
- Creating the strongest memorable transitions

**Behavior:**

1. A serif italic word enters and becomes the dominant object.
2. The word grows while its position remains compositionally anchored.
3. The viewer moves close enough that the letters become abstract shapes.
4. The fill color inside the letter expands beyond the glyph boundary or becomes a mask.
5. That color becomes the next section’s background.
6. The next content emerges from inside or behind the expanded form.

The movement should feel like entering the typography, not like a rectangle fading over it.

## 5.4 Line-built transition

**Use for:**

- Framing devices and product screens
- Drawing process or data relationships
- Building the shape that wipes to the next scene
- Creating continuity between chapters

**Behavior:**

1. A colored line reaches a meaningful point.
2. It changes direction and traces a shape.
3. The shape completes or almost completes.
4. The line thickens, duplicates, or fills the shape.
5. The shape sweeps or expands into the next scene.
6. It collapses back into a line inside the new composition.

The recurring phrase is:

> **Trace → form → expand → sweep → release**

---

# 6. Motion hierarchy

Movement must have hierarchy. Not everything is allowed to compete.

## Primary motion

One major action controls a scene:

- The logo forms.
- The device rotates.
- The title expands.
- The project visual enters.
- The transition plane sweeps.

## Secondary motion

One or two supporting actions reinforce the primary action:

- Copy shifts 30–80 px.
- A colored line traces a frame.
- Metadata fades and settles.
- A UI layer moves at a different depth.

## Ambient motion

Ambient movement must nearly stop during reading holds.

Allowed examples:

- A 1–2 px device float after settling
- A restrained particle response around the pointer
- A slow line pulse at a node

Not allowed:

- Constant parallax on every element
- Continuous floating cards
- Unending particle drift
- Multiple looping gradients
- Text that never fully settles

---

# 7. Timing, easing, and scroll feel

## 7.1 Timing tokens

Use a small timing system rather than arbitrary values throughout the codebase.

```css
--motion-instant: 100ms;
--motion-hover: 180ms;
--motion-response: 280ms;
--motion-content: 720ms;
--motion-sweep: 1050ms;
--motion-route: 1100ms;
```

Recommended ranges:

- Hover acknowledgement: **140–220 ms**
- Line reaction or small state change: **220–360 ms**
- Word or content entrance: **600–950 ms**
- Autonomous section sweep after a trigger: **900–1,300 ms**
- Project launch / return transition: **950–1,200 ms**

## 7.2 Easing tokens

```css
--ease-enter: cubic-bezier(0.16, 1, 0.3, 1);
--ease-exit: cubic-bezier(0.7, 0, 0.84, 0);
--ease-continuity: cubic-bezier(0.76, 0, 0.24, 1);
--ease-settle: cubic-bezier(0.22, 1, 0.36, 1);
--ease-response: cubic-bezier(0.2, 0.8, 0.2, 1);
```

Usage:

- **Enter:** words, media, menu routes
- **Exit:** content deliberately leaving a scene
- **Continuity:** shared-element and full-screen morphs
- **Settle:** device landings and large type landings
- **Response:** hover and pointer feedback

Do not apply one easing curve to every animation. Do not use linear movement for object entrances. Linear is acceptable for scroll-progress mapping and some line drawing, not for the final settling of an object.

## 7.3 Scroll smoothing

The page must feel weighted, not delayed.

- Keep native vertical input.
- Use restrained smoothing only on desktop.
- Do not smooth touch scrolling on mobile.
- The screen must respond immediately when the wheel or trackpad changes direction.
- Reverse scrolling must reverse pinned scenes cleanly.
- Avoid the “rubber band behind the cursor” feeling common to excessive Lenis settings.

Starting range if Lenis is used:

- `lerp`: **0.075–0.10**
- `wheelMultiplier`: **0.85–0.95**
- `syncTouch`: **false**

Use one scroll engine. Do not combine multiple libraries that each try to control scroll position.

## 7.4 Pinned-scene structure

Every pinned scene has three or four stages:

```text
0–18%    Enter / approach
18–40%   Build / reveal
40–72%   Hold / read
72–100%  Release / transition
```

The hold is mandatory. Once the information is assembled, most motion stops so the visitor can understand it.

A single scene should normally consume **140–240 vh** of scroll distance. Do not make a visitor scroll through 500 vh to reveal one sentence.

---

# 8. Scene-by-scene homepage storyboard

## Scene 0 — Entry

### Goal

Begin immediately. No elaborate loader or “enter experience” gate.

### First frame

- White or very light neutral background
- Tayler.id wordmark or compact navigation
- A small line of factual context
- Large negative space
- No gradient orb
- No generic 3D object

### Initial copy

Use the existing work as the source. The preferred primary statement is:

> **I design the system, then write the front end that ships it.**

Supporting line:

> Tayler Ramsay — product design, front-end engineering, and applied AI.

Optional factual line:

> Synchrony / $16B+ annual financing / 6M applications / 35+ lenders

Do not turn those numbers into three floating metric cards.

---

## Scene 1 — Hero words arrive

### Pin length

Approximately **240–280 vh** on desktop.

### Choreography

1. The small identity line appears with minimal movement.
2. The first headline words rise from below through clipping masks.
3. A later word enters from the right and settles into the sentence.
4. Words use different start positions but share the same typographic grid.
5. Selected words overshoot by only 1–2% and settle; do not use bouncy spring animation.
6. The headline becomes fully readable and holds.

### Word behavior

- Animate words, not individual letters.
- Starting vertical offset: **105–125%** of the line box.
- Starting horizontal offset for lateral words: **8–20 vw**.
- Initial skew: no more than **4–7 degrees**.
- Final state: crisp, static, and optically aligned.
- Stagger: **45–90 ms** depending on word length.

### Layout

- Headline occupies most of the viewport but does not begin as an oversized wall of text.
- Use deliberate asymmetry.
- The final line can cross a grid column or overlap a line path, but the colored line must never reduce readability.

---

## Scene 2 — Particles form the logo

### Goal

Turn the site identity into an event without making it a separate intro animation.

### Choreography

1. Magenta, cyan, and hot-green lines enter from separate edges.
2. Small particles travel near or along those paths.
3. The paths bend toward the final logo position.
4. Particles leave the paths and resolve into points sampled from Tayler’s real SVG logo.
5. The logo becomes completely readable.
6. Hold for long enough to recognize it.
7. Pointer movement can displace nearby particles slightly.
8. Displaced particles return quickly to their assigned logo points.
9. A line releases from the completed logo and starts the next transition.

### Rules

- Use the real logo as the target geometry.
- Do not recreate the logo with plain text.
- Do not use thousands of DOM elements.
- Build the particles in Canvas 2D, WebGL, or Three.js.
- The logo formation must work in reverse when scrolling upward.
- On reduced motion, show the completed static logo immediately.

### Suggested particle budget

- Desktop: **700–1,400 visible points**, tuned by device performance
- Tablet: **400–800 points**
- Mobile: static logo or **200–350 points maximum**

---

## Scene 3 — Type becomes the next background

### Goal

Create the first major transition with typography rather than a generic wipe.

### Preferred transition word

Use a word connected to the next chapter, such as:

> **WORK**

Alternative words can be tested, but they must be real section language—not an invented campaign slogan.

### Choreography

1. `WORK` rises from below in the selected serif italic.
2. The word crosses behind or in front of the completed logo.
3. The word becomes magenta.
4. Its scale increases from approximately `1` to `10–18`, based on viewport and letter geometry.
5. The transform origin is chosen around a strong counter or curve, not the exact center by default.
6. The camera appears to move into the colored letterform.
7. Magenta fills the viewport.
8. The next scene’s device emerges from below while the final edge of the letter disappears.

The transition should not reveal a rectangular magenta panel before the viewer understands that the color came from the type.

---

## Scene 4 — Signature 3D device / first project

### Recommended first project

**Versatile Apply** on an iPhone, or **OnboardIQ** on an iPad.

The project choice should be based on which UI reads best inside the selected device. Do not place a desktop dashboard on a phone merely because the phone animation looks fashionable.

### Composition

- Full-screen project-color background
- Large project title in serif italic
- One concise factual sentence
- One outcome line
- One 3D device with real UI
- One clear case-study action

### Device choreography

1. The device begins below the viewport and slightly behind the content plane.
2. It is nearly edge-on: approximately **70–86° Y rotation**.
3. It rises while rotating toward the viewer.
4. It passes through a three-quarter view and settles around **−8° to −16° Y**, with a restrained X tilt.
5. A line catches the device edge and traces the screen or frame.
6. The UI becomes fully readable.
7. The device holds.
8. During release, the line completes a larger shape and carries the next scene into view.

### Physical qualities

- Realistic but not hyper-luxury Apple-ad rendering
- Controlled studio light
- No chrome explosion
- No levitating accessories
- No unnecessary depth-of-field blur over the UI
- The UI remains the subject; the device is the frame

### UI behavior

The screen may show one short interface sequence:

- form progression
- lender decision result
- workflow state change
- split-screen verification

Do not play a long autonomous demo while the scroll is also controlling device rotation. One dominant action at a time.

---

# 9. Selected-work chapter

Featured work is not a grid and not a long horizontal strip. Each project gets one full-screen composition controlled by vertical scroll.

Recommended featured sequence:

1. Versatile Apply
2. OnboardIQ
3. Rayni
4. Qualified
5. MindPattern

The first device scene can also serve as the first project scene.

## 9.1 Required content in every project viewport

- Project number
- Project name
- One direct sentence explaining the problem or change
- One verified outcome or scale marker
- One dominant visual
- One action to open the case study

Everything must fit in a single viewport at **1366 × 768** and **1440 × 900** without an internal scrollbar.

## 9.2 Content hierarchy

Example:

```text
01 / VERSATILE APPLY

One application across 35+ lenders.
A decision in about three minutes.

6M applications a year

OPEN CASE STUDY
```

The project title can be enormous. The explanatory sentence and result must remain easy to find.

## 9.3 Project-specific line behavior

### Versatile Apply — magenta

Line function:

- Begin as one application path.
- Branch briefly to suggest the lender waterfall.
- Return to one resolved outcome.
- Frame the iPhone or primary application screen.

Copy direction:

> One application has to survive 35+ lender rules without feeling like 35 applications.

Outcome direction:

> 6M applications a year / decision in about 3 minutes

### OnboardIQ — cyan

Line function:

- Build a stepped workflow.
- Mark handoffs or states.
- Resolve into the frame around the main product screen.

Copy direction:

> Five days of meetings became a configurable workflow that runs in about two hours.

Outcome direction:

> 5 days → 2 hours / 500 locations in one session

### Rayni — hot green

Line function:

- Become the divider between an AI answer and source-document verification.
- Travel from a citation in the response to the exact source area.

Copy direction:

> The AI answer was not the hard part. Proving it against the source document was the product.

Outcome direction:

> 60% faster verification / source-linked evidence

### Qualified — magenta + cyan

Line function:

- Cyan outlines the browser side panel.
- Magenta marks financing choices or the lender path.
- The two lines meet at the interactive financing result.

Copy direction:

> Financing appears while the customer is still shopping, not after checkout.

Outcome direction:

> Five-lender waterfall / interactive UI inside the conversation

### MindPattern — hot green on near-black

Line function:

- Move through a small number of real pipeline stages.
- Fan out to suggest parallel agents.
- Return into one synthesized output.

Copy direction:

> Thirteen research agents run every morning before I do.

Outcome direction:

> 8 sources / 13 agents / one daily research pipeline

Do not turn the scene into a generic neural-network diagram.

## 9.4 Variation across project scenes

The project chapter must use the same visual system without repeating the same entrance five times.

Suggested sequence:

- **Project 1:** 3D device rises and rotates from below.
- **Project 2:** cyan UI plane enters from the right; title rises from below.
- **Project 3:** hot-green line creates a vertical split; the two sides reveal upward at slightly different speeds.
- **Project 4:** project title moves laterally while the browser-side-panel visual rises from below.
- **Project 5:** large italic project name grows; a black field appears inside the letters, creating the MindPattern scene.

The visitor should recognize one motion language, not five unrelated demos.

---

# 10. Project-scene layout system

Use a 12-column editorial grid.

## Desktop baseline

- Outer margin: **32–64 px**, responsive
- Header safe area: **72–96 px**
- Project title: **clamp(64px, 10–15vw, 230px)** depending on word length
- Supporting sentence: **22–34 px**
- Outcome or metric: **15–20 px**
- Body line length: **42–64 characters**
- Visual area: typically **50–68 vw**

## Composition patterns

Allow only a few planned structures:

1. Text left / device right
2. Device left / text lower right
3. Full-width visual with title crossing foreground
4. Split-screen visual with compact text rail
5. Central device with title wrapping around the negative space

Do not default to a rounded card floating on a colored background.

## Reading hold

During the hold stage:

- Headline is static.
- Supporting sentence is static.
- Outcome is static.
- CTA is visible.
- Device or UI movement is nearly zero.
- Line glow is reduced.

The visitor must never have to chase moving copy.

---

# 11. Opening a project

Opening a project should feel like launching the current composition, not navigating to an unrelated route.

## 11.1 Launch sequence

1. The selected project scene is already settled.
2. Hover or focus causes a restrained line response around the actionable frame.
3. On activation, scrolling is temporarily locked.
4. The line completes the frame around the device or UI visual.
5. The media frame expands toward the viewport edges.
6. The title remains visible and moves to its case-study hero position.
7. The project background color persists through the route change.
8. The destination content resolves beneath the shared elements.
9. Scroll unlocks after the transition is visually complete.

Target duration: **950–1,200 ms**.

## 11.2 Return sequence

Returning must restore:

- The exact project scene
- The exact homepage scroll position
- The project color
- The media frame dimensions
- The title’s original position

The transition contracts back into the same viewport instead of dropping the user at the top of the homepage.

## 11.3 Technical method

Preferred progressive stack:

- Native View Transition API where supported
- Shared names for the project media, title, and color surface
- GSAP Flip or a fixed overlay clone as the fallback
- Explicit history and scroll-position restoration

There must be no white flash, unstyled destination frame, or delayed transition waiting for the complete case study to load.

---

# 12. 3D device production specification

## 12.1 Preferred deliverable

Create one signature device animation in Blender, Cinema 4D, or an equivalent 3D tool.

- Use a licensed or original iPhone/iPad model.
- Apply real project UI as a screen texture.
- Render with a transparent background if the device needs to sit over live color fields.
- Create a clean camera move and device rotation designed specifically for scroll scrubbing.
- Do not use a generic marketplace animation without adjusting the camera, light, materials, and timing.

## 12.2 Frame design

Suggested animation length:

- **180–240 source frames** at 30 fps for the full desktop sequence
- Total visual action: approximately **6–8 seconds** when played linearly
- Scroll controls the frame position rather than playing it at a fixed speed

Include these frames:

1. Off-screen / nearly edge-on
2. Rising into view
3. Three-quarter reveal
4. Front-readable landing
5. Short UI state change or screen emphasis
6. Release pose that supports the next transition

## 12.3 Browser delivery

Preferred for precise forward and reverse scrubbing:

1. Optimized image sequence rendered to Canvas
2. Live WebGL device only if the interaction requires dynamic camera or texture changes
3. Scrub-ready video as a fallback or for lower-powered devices

A normal long-GOP MP4 should not be the only implementation if it produces delayed reverse seeking. If video is used, encode frequent keyframes, use a poster frame, test rapid direction changes, and coordinate visual work with `requestVideoFrameCallback()` where available.

## 12.4 Asset loading

- Show a high-quality poster immediately.
- Load only the first required frame group initially.
- Begin loading later frames as the visitor approaches the device section.
- Lazy-load the full 3D or frame-sequence code.
- Use a shorter, lower-resolution sequence on mobile.
- Never block the hero’s first paint on the complete 3D asset.

---

# 13. The colored-line system

## 13.1 Color roles

- **Magenta:** product decisions, financing flow, human interaction
- **Cyan:** systems, structure, implementation, workflows
- **Hot green:** AI, agents, automation, evidence, live computation

The colors should not be sprinkled evenly. A section should normally have one leading color and, at most, one supporting color.

## 13.2 Visual construction

Each line consists of:

- A crisp **1–1.5 px** core stroke
- An optional low-opacity, softly blurred duplicate
- A restrained pulse at nodes or collisions
- No constant heavy bloom

The Tron influence should appear as precise luminous routing—not a literal sci-fi interface.

## 13.3 Permitted shapes

Lines may create:

- A device frame
- A browser side panel
- A split-screen divider
- A workflow step
- A bracket around a result
- A crop mark
- An underline
- A path between an answer and source evidence
- A transition plane
- A simplified pipeline

## 13.4 Prohibited behavior

Do not:

- Route lines through body text
- Cover interactive controls
- Generate random circuit-board patterns
- Add fake technical labels
- Keep all three lines moving at all times
- Use the same rectangular frame in every section

---

# 14. Typography

Typography is the main visual material. It must not be selected from a generic AI-generated design recipe.

## 14.1 Primary display voice

The primary display face is a high-character serif italic. It is used for:

- Hero statements
- Section-transition words
- Project names
- Major personal-story statements
- Menu route names

Do not use a neutral sans as the hero voice with one decorative italic word added afterward.

## 14.2 Required type audition

Before choosing the final font, create the same three full-viewport compositions in each candidate:

1. **Romie Medium Italic**
2. **Ogg Medium Italic**
3. **IvyPresto Display Thin or Regular Italic**

Test the exact words:

- `I design the system`
- `front end`
- `WORK`
- `Versatile Apply`
- `OnboardIQ`
- `Rayni`
- `MindPattern`

Judge each font by:

- Letterform character at very large scale
- Quality of counters when used as masks
- Readability while moving
- Behavior on magenta, cyan, green, black, and white
- Italic rhythm across multiple lines
- Available web licensing
- Performance and file size

Do not choose the font by popularity or name alone.

## 14.3 Fonts not to default to

Do not automatically use:

- Instrument Serif
- PP Editorial New
- Playfair Display
- Cormorant
- Times New Roman as a fake art-direction shortcut
- A standard Framer/Webflow serif template

Those are not banned forever, but they cannot be selected without proving that they outperform the audition candidates in the actual composition.

## 14.4 Supporting type

Keep the supporting face quiet.

- Start with a plain, highly legible sans or the current site’s neutral sans.
- Do not introduce another expressive display typeface.
- Do not use monospaced typography everywhere to signal “technology.”
- Reserve uppercase and letter spacing for small labels only.

## 14.5 Typographic proportions

Suggested desktop ranges:

- Hero display: **clamp(72px, 10–16vw, 250px)**
- Transition word: may exceed **20vw** during scale animation
- Project title: **clamp(64px, 9–14vw, 220px)**
- Supporting statement: **22–34 px**
- Body: **17–21 px**
- Label: **12–14 px**

Display leading can be tight: approximately **0.82–0.98** depending on the chosen face. Kerning and line breaks require manual art direction at each major breakpoint.

---

# 15. Color system

The base environment is white or a very light neutral with near-black type.

Provisional working values:

```css
--paper: #F7F7F3;
--ink: #090909;
--magenta: #FF2DAA;
--cyan: #00D5F5;
--hot-green: #B8FF00;
```

These values are starting points, not final tokens. Adjust them after testing the chosen font, project imagery, contrast, and device render.

## Rules

- Use near-black text on bright magenta, cyan, and hot green when contrast permits.
- Do not use white type on hot green.
- Do not rely on glow to distinguish a line from its background.
- Do not build the site from multicolor gradients.
- Do not apply all three accent colors to every project.
- Let large areas remain white or black so the colors retain impact.

---

# 16. Personal story / about chapter

This chapter should not become a résumé timeline made of cards.

## Core story

Use a short progression:

> I started in visual design. Product work pulled me into systems: workflows, states, behavior, and the decisions behind the interface. I learned to build because I wanted to stay responsible for the work after handoff. Now I work across research, product design, front-end engineering, and applied AI.

This is draft language. Preserve the facts and directness; edit it with Tayler rather than padding it with adjectives.

## Choreography

1. A large serif italic statement rises from below.
2. A cyan line traces a simple progression rather than a literal timeline.
3. Short factual moments enter from alternating directions.
4. A project screen, code surface, or personal image can appear at key points.
5. The final statement grows and returns the background from color to white or black.

Possible factual anchors:

- Visual design
- Product systems
- Production front end
- AI products and agent workflows

Do not list every job title or tool on the homepage.

---

# 17. Menu and navigation

The menu can borrow the confidence of the reference sites without becoming a separate visual spectacle.

## Open behavior

- Full-screen overlay or full-screen color field
- Route names in the selected serif italic
- Routes rise from below in sequence
- The active colored line traces the selected route or underlines it
- Small factual contact information remains in the supporting sans
- Open duration: **520–720 ms**

## Close behavior

- Routes release upward or laterally
- Overlay collapses into the menu trigger or line
- Close duration: **340–480 ms**

## Required navigation

- Home
- Work
- About
- Contact
- Resume

Writing or experiments can live on a separate route later. Do not force a writing index onto the homepage.

## Accessibility

- Focus is trapped while open.
- Escape closes the menu.
- Focus returns to the trigger.
- Route links remain normal links.
- The menu works without pointer hover.

---

# 18. Case-study pages

Case studies are where the work becomes clear. They should be visually connected to the homepage but calmer and easier to read.

## 18.1 Opening hero

- Preserve the project’s color field
- Carry over the title and primary media from the homepage
- State the project’s one-sentence thesis
- Show the strongest verified result early
- Include role, team, and timeframe without a wall of pills

## 18.2 Editorial structure

Use this order where applicable:

1. What changed
2. Context
3. The problem
4. Why it mattered
5. Tayler’s role and ownership
6. Constraints
7. The system or workflow
8. Key design decisions
9. Visual language and components
10. Implementation or technical architecture
11. Result
12. What Tayler would change or continue

Use the BAM GottaFriend reference for disciplined separation of problem, trigger, result, role, stack, constraints, materials, and motion. Do not copy its visual design.

## 18.3 Media behavior

- Use wide media when the UI needs detail.
- Use sticky media only when the accompanying explanation changes what the viewer should inspect.
- Keep motion short and local.
- Do not make the reader scrub through every paragraph.
- Videos must have controls and captions where speech or sound matters.

---

# 19. Copy rules

The writing must sound like Tayler—not like an AI-generated design portfolio.

## Use

- Specific products
- Actual scale
- Actual constraints
- Clear ownership
- Concrete outcomes
- Direct first-person language
- Honest limitations
- Short sentences on the homepage

## Avoid

- passionate
- innovative
- seamless
- meaningful experiences
- elevate
- leverage
- cutting-edge
- robust
- empower
- user-centric
- craft delightful experiences
- at the intersection of
- where design meets technology
- transforming ideas into reality
- shaping the future
- future-proof
- pixel-perfect
- creative technologist unless it is an intentional title

## Examples

Do not write:

> I leverage cutting-edge AI to create seamless, user-centric experiences.

Write:

> I build AI products where the answer needs evidence and the interface has to show it.

Do not write:

> I am passionate about bridging design and development.

Write:

> I learned to build because I wanted to stay responsible after the handoff.

Do not write:

> An innovative workflow that empowers teams.

Write:

> Five days of meetings became a two-hour workflow.

## Homepage copy limits

- Hero supporting copy: **25–45 words**
- Project summary: **12–28 words**
- Outcome line: **one line whenever possible**
- About chapter: **three to five short statements**
- No paragraph on the homepage should resemble a case-study introduction

---

# 20. Responsive behavior

The mobile site must preserve the art direction without imitating the desktop mechanics at any cost.

## Desktop

- Full pinned scenes
- Complete particle logo formation
- Full 3D device frame sequence or live render
- Mixed-axis transitions
- One project per viewport

## Tablet

- Shorter pin distances
- Lower particle count
- Slightly smaller type scale
- Keep device rotation but simplify depth and lighting effects
- Avoid content touching browser UI or unsafe viewport areas

## Mobile

- Native vertical flow
- No fake sideways scrolling track
- Short bottom-up reveals
- One or two restrained lateral handoffs
- Large type-to-color transition retained
- Static or shortened device sequence
- Project content can occupy slightly more than one viewport only when necessary for legibility
- No hover-dependent actions
- Use `svh`/`dvh` carefully and test iOS browser bars

## Breakpoint principle

Do not simply scale down the desktop timeline. Recompose each key frame for mobile.

---

# 21. Reduced motion and accessibility

Reduced motion is a designed version of the site, not the same animation with shorter durations.

When `prefers-reduced-motion: reduce` is active:

- Disable smooth-scroll interpolation.
- Remove long pinned scrub sequences.
- Show the complete logo instead of particle assembly.
- Replace device rotation with a strong poster image or short opacity transition.
- Replace large scale travel with fades or small directional movement.
- Remove ambient particle and line motion.
- Keep clear focus, active, and route-state feedback.
- Preserve the exact same content and navigation.

Additional requirements:

- All project scenes must be reachable by keyboard.
- Visible focus states use the project color without relying only on glow.
- The menu is fully keyboard operable.
- Text remains selectable.
- Do not render important copy only inside Canvas or video.
- Color is never the sole carrier of project meaning.
- Verify contrast in every full-color section.

---

# 22. Performance requirements

A visually ambitious portfolio is unsuccessful if it stutters.

## Rendering

- Prefer `transform` and `opacity` for moving DOM elements.
- Use clipping and masks selectively and test paint cost.
- Avoid animating width, height, top, left, or large blur radii every frame.
- Keep DOM particle counts at zero; particles belong in Canvas/WebGL.
- Batch measurements and DOM writes.
- Refresh scroll calculations only when necessary.

## Loading

- The hero must render before the complete 3D sequence downloads.
- Lazy-load Three.js or frame-sequence logic.
- Preload the poster and first useful device frames.
- Load later project video only near its scene.
- Provide responsive image sizes for UI media.
- Do not autoplay sound.

## Targets

- Smooth motion on current desktop Safari, Chrome, and Firefox
- Graceful reduction on older devices
- No visible layout shifts when fonts or media load
- No blank frames during project route transitions
- No large input delay caused by scroll handlers
- No long main-thread tasks during pinned scenes

Performance must be tested with DevTools while the full animation is running—not only on a static page.

---

# 23. Technical architecture

Use the smallest coherent animation stack.

## Recommended

- **GSAP ScrollTrigger:** pinned scenes, scrubbed timelines, trigger coordination
- **GSAP Flip:** shared-element project launches and layout-state morphs
- **GSAP SplitText or semantic word wrappers:** word-level entrances
- **SVG + MotionPath/DrawSVG where appropriate:** authored colored-line paths
- **Lenis:** optional, restrained desktop smoothing only
- **Canvas/WebGL/Three.js:** logo particles and, only if necessary, live 3D device
- **Native View Transition API:** progressive enhancement for route continuity

## Avoid

- Running GSAP, Framer Motion, Lenis, locomotive-scroll, and another scroll library together
- Creating the master scroll choreography in CSS alone
- Building the particle logo from hundreds of React components
- Adding R3F when a pre-rendered device sequence provides the same result more reliably
- Hiding route changes behind arbitrary timeouts

## Timeline organization

Create one controller per scene and one master route-transition controller. Each scene exposes:

- `enter`
- `build`
- `hold`
- `release`
- `destroy`
- `reducedMotion`

Keep content data separate from motion timelines.

---

# 24. Production order

Do not ask an agent to build the entire site in one pass.

## Phase 1 — Content and asset audit

Collect:

- Current Tayler.id content
- Verified metrics
- Project screenshots and videos
- Real logo SVG
- Existing brand assets
- Resume and approved role descriptions
- Source files for the UI shown on the 3D device

Output:

- Final homepage content inventory
- Project order
- Missing-asset list
- No visual redesign yet

## Phase 2 — Typography audition

Create three static desktop hero compositions and one project scene in Romie, Ogg, and IvyPresto italic.

Output:

- Side-by-side screenshots
- Actual words, not lorem ipsum
- Chosen face with reason tied to letter geometry and motion
- Web-license confirmation

## Phase 3 — Static key frames

Design these frames before animation:

1. Hero start
2. Hero fully assembled
3. Particle logo complete
4. Type-to-color midpoint
5. 3D device landing
6. One selected-work scene
7. About chapter
8. Contact ending

Output:

- Desktop and mobile key frames
- Grid and type tokens
- Color decisions

## Phase 4 — Motion animatic

Build a low-fidelity timing animatic in After Effects, Figma, Rive, or a simple browser prototype.

Prove:

- Mixed-axis motion feels coherent
- Hero words settle correctly
- Type-to-color transition works
- Device rotation has a clear hold
- One project-to-project handoff works

Do not build all sections yet.

## Phase 5 — Technical spike

Implement only:

1. Hero pin
2. Particle logo
3. Type-to-color transition
4. 3D device sequence
5. One project scene

Test desktop, mobile, reverse scroll, reduced motion, and performance.

## Phase 6 — Selected work

Extend the proven system to the remaining projects. Every project must reuse the grammar while having a distinct composition.

## Phase 7 — Project route transition

Build launch and return for one case study. Verify exact scroll restoration before applying it to every project.

## Phase 8 — Case studies

Build one complete case study, validate the editorial system, then create reusable sections for the rest.

## Phase 9 — QA and polish

Test:

- Mac trackpad
- Mouse wheel
- Rapid direction changes
- Keyboard
- Safari desktop and iPhone
- Chrome desktop and Android
- Reduced motion
- Slow network
- Font-loading failure
- Route-transition failure
- Back/forward navigation

---

# 25. Acceptance criteria

The redesign is not finished until all of the following are true:

## Art direction

- The serif italic is the dominant visual voice.
- The site does not look like a standard AI-generated portfolio template.
- Magenta, cyan, and hot green have clear roles.
- The 3D device shows real work and is not decorative filler.
- Each key frame works as a still composition.

## Motion

- Vertical scrolling controls a mixed-axis system.
- The homepage is not one all-horizontal track.
- At least one major transition sweeps bottom-to-top.
- At least one major transition uses type growing into the next background.
- Lateral motion is used where it improves the composition.
- Lines create meaningful shapes.
- The particle logo forms, holds, and reverses cleanly.
- Each selected-work scene includes a clear reading hold.

## Content

- One project is visible at a time.
- Every project summary fits within a desktop viewport.
- All metrics are verified.
- Copy states what Tayler changed, built, led, or shipped.
- No generic AI phrases remain.
- The homepage does not contain a skills-card wall or a fake editorial-status index.

## Interaction

- Opening a project morphs from the active project scene.
- Returning restores the exact scene and scroll position.
- Menu, projects, and contact are keyboard accessible.
- Reduced-motion mode is complete and readable.

## Performance

- No visible stutter during the main device rotation on target hardware.
- No white flashes or blank route-transition frames.
- No major layout shift after fonts load.
- Offscreen 3D and video assets are lazy-loaded.
- The site remains usable when the advanced motion layer fails.

---

# 26. Reference assignment

Use each reference for one narrow purpose. Do not combine every visible feature from every site.

- **danielamuntyan.com** — composition, restraint, portfolio confidence
- **moritzpetersen.com** — polished work presentation and clarity
- **mats.zip/product-design** — product-design staging and dimensional presentation
- **okc.media/en/** — type layout, graphic movement, scroll composition
- **brikken.co** — typographic confidence and large-scale layout rhythm
- **areebali.com** — a project opening as an event rather than a normal card click
- **s0animation.com/design/pcos-management-app** — animation timing and patient holds
- **emilianmisera.com** — personal progression told as a sequence rather than a biography block
- **justus-john.com** — transitions that transform the current composition into the next one
- **khasiyev.com** — headline scale and confident opening composition
- **bamlab.ch/en/projects/gottafriend/** — disciplined case-study structure and materials presentation
- **surendarselvaraj.com** — logo interaction and identity as an active interface element
- **sebastian-wittig.design/showreel** — showreel and optional sound treatment
- **mauriciojuba.com** — editorial energy only; do not copy the status-heavy article metadata onto the homepage
- **galekto.com** — project-hover response
- **andreigorskikh.digital** — authored 3D presence
- **nithinmwarrier.com** — route and menu transition references
- **majd-portfolio.framer.website** — project-specific color ownership, not its template structure or copy
- **gusta.studio** — menu scale, visual confidence, and playful full-screen composition

---

# 27. Final instruction to the design/build agent

Treat this document as the source of truth.

Do not start by redesigning every page. Start by proving the motion and art direction in a narrow vertical slice:

1. One final hero composition in the selected serif italic
2. Word entrances from below and the side
3. Particles forming the real Tayler logo
4. A giant word becoming the next section’s color field
5. An iPhone or iPad rotating into view with real UI
6. One full-screen selected-work scene with a reading hold
7. One project-launch morph and exact return behavior
8. Desktop, mobile, and reduced-motion versions

Present these as working prototypes and screen recordings before extending the system.

The goal is not “more animation.” The goal is continuity: each word, line, color field, device, and project should create the conditions for what comes next.
